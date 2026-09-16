import { useEffect, useState, useCallback } from 'react'
import { Satellite, Plus, Bell, Users, Activity, Radio, Menu, X, UserPlus, Eye } from 'lucide-react'
import { supabase } from './lib/supabase'
import type { Region, RiskAssessment, HazardDetection, Alert, Subscriber } from './lib/supabase'
import RiskMap from './components/RiskMap'
import AlertFeed from './components/AlertFeed'
import RegionDetail from './components/RegionDetail'
import AddRegionModal from './components/AddRegionModal'
import SubscribeModal from './components/SubscribeModal'
import RegistrationModal, { type LocalRegistration } from './components/RegistrationModal'
import MonitoringPanel from './components/MonitoringPanel'
import AlertCenter from './components/AlertCenter'
import HistoricalData from './components/HistoricalData'

export default function App() {
  const [regions, setRegions] = useState<Region[]>([])
  const [risks, setRisks] = useState<Record<string, RiskAssessment>>({})
  const [allHazards, setAllHazards] = useState<HazardDetection[]>([])
  const [alerts, setAlerts] = useState<Alert[]>([])
  const [subscribers, setSubscribers] = useState<Subscriber[]>([])
  const [selectedRegionId, setSelectedRegionId] = useState<string | null>(null)
  const [showAddRegion, setShowAddRegion] = useState(false)
  const [showSubscribe, setShowSubscribe] = useState(false)
  const [showRegistration, setShowRegistration] = useState(false)
  const [showMonitoring, setShowMonitoring] = useState(false)
  const [showAlertCenter, setShowAlertCenter] = useState(false)
  const [showHistorical, setShowHistorical] = useState(false)
  const [registrations, setRegistrations] = useState<LocalRegistration[]>(() => {
    try { return JSON.parse(localStorage.getItem('skywatch_registrations') || '[]') } catch { return [] }
  })
  const [dispatching, setDispatching] = useState(false)
  const [sidePanel, setSidePanel] = useState<'detail' | 'alerts'>('detail')
  const [showMobileMenu, setShowMobileMenu] = useState(false)

  const loadAll = useCallback(async () => {
    const [{ data: reg }, { data: rsk }, { data: haz }, { data: al }, { data: sub }] = await Promise.all([
      supabase.from('regions').select('*').order('created_at'),
      supabase.from('risk_assessments').select('*').order('updated_at', { ascending: false }),
      supabase.from('hazard_detections').select('*').order('detected_at', { ascending: false }),
      supabase.from('alerts').select('*').order('dispatched_at', { ascending: false }),
      supabase.from('subscribers').select('*').order('created_at')
    ])
    if (reg) setRegions(reg as Region[])
    if (rsk) {
      const map: Record<string, RiskAssessment> = {}
      for (const r of rsk as RiskAssessment[]) {
        if (!map[r.region_id]) map[r.region_id] = r
      }
      setRisks(map)
    }
    if (haz) setAllHazards(haz as HazardDetection[])
    if (al) setAlerts((al as Alert[]).slice(0, 50))
    if (sub) setSubscribers(sub as Subscriber[])
  }, [])

  useEffect(() => { loadAll() }, [loadAll])

  useEffect(() => {
    localStorage.setItem('skywatch_registrations', JSON.stringify(registrations))
  }, [registrations])

  function handleRegistered(registration: LocalRegistration) {
    setRegistrations((prev) => [registration, ...prev])
    setShowRegistration(false)
    setShowMonitoring(true)
  }

  function handleDemoAlert(registration: LocalRegistration) {
    const region = regions.find((r) => r.id === registration.regionId)
    const risk = risks[registration.regionId]
    const hazard = registration.hazards[0] || 'flood'
    const label = hazard === 'flood' ? 'FLOOD' : hazard === 'fire' ? 'FIRE' : 'LANDSLIDE'
    window.alert(`SKYWATCH ALERT\n\nSEVERE ${label} RISK\n\nLocation: ${region?.name ?? 'Selected region'}\nRisk: ${risk?.risk_score ?? 94}%\n\nDemo notification generated for ${registration.name}.\nPhone: ${registration.phone}`)
  }

  const selectedRegion = regions.find((r) => r.id === selectedRegionId) ?? null
  const selectedRisk = selectedRegionId ? risks[selectedRegionId] ?? null : null
  const selectedHazards = allHazards.filter((h) => h.region_id === selectedRegionId)
  const selectedAlerts = alerts.filter((a) => a.region_id === selectedRegionId)
  const selectedSubscribers = subscribers.filter((s) => s.region_id === selectedRegionId)

  const regionName = useCallback(
    (id: string) => regions.find((r) => r.id === id)?.name ?? 'Unknown',
    [regions]
  )

  async function handleDispatchAlert() {
    if (!selectedRegion || !selectedRisk) return
    setDispatching(true)
    const message = `${selectedRisk.risk_level.toUpperCase()} risk alert for ${selectedRegion.name}, ${selectedRegion.district}. ${selectedRisk.risk_level === 'severe' ? 'Immediate evacuation advised.' : 'Stay alert and monitor updates.'} — SkyWatch`
    const { data, error } = await supabase.from('alerts').insert({
      region_id: selectedRegion.id,
      hazard_type: selectedHazards[0]?.hazard_type ?? 'flood',
      severity: selectedRisk.risk_level as Alert['severity'],
      message,
      channels: ['sms', 'dashboard'],
      recipients_count: selectedSubscribers.length,
      status: 'sent'
    }).select().single()
    setDispatching(false)
    if (error) {
      alert('Failed to dispatch alert: ' + error.message)
      return
    }
    if (data) {
      setAlerts((prev) => [data as Alert, ...prev])
      setShowMobileMenu(false)
    }
  }

  const highRiskCount = Object.values(risks).filter((r) => r.risk_level === 'high' || r.risk_level === 'severe').length

  return (
    <div className="flex h-screen flex-col bg-ink-950">
      {/* Header */}
      <header className="flex items-center justify-between border-b border-ink-700 bg-ink-900 px-4 py-3 lg:px-6">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-sky-500/15">
            <Satellite className="w-5 h-5 text-sky-400" />
          </div>
          <div>
            <h1 className="text-base font-semibold text-ink-100 lg:text-lg">SkyWatch</h1>
            <p className="hidden text-xs text-ink-400 lg:block">AI-Powered Satellite Imagery Analysis for Disaster Prediction & Response</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button onClick={() => setShowAlertCenter(true)} className="hidden items-center gap-2 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-300 transition hover:bg-red-500/20 md:flex"><Bell className="w-4 h-4" /><span>Alerts</span></button>
          <button onClick={() => setShowHistorical(true)} className="hidden items-center gap-2 rounded-lg border border-ink-700 bg-ink-850 px-3 py-2 text-sm text-ink-200 transition hover:border-sky-500/40 hover:text-sky-300 md:flex"><Activity className="w-4 h-4" /><span>Historical</span></button>
          <button onClick={() => setShowMonitoring(true)} className="hidden items-center gap-2 rounded-lg border border-ink-700 bg-ink-850 px-3 py-2 text-sm text-ink-200 transition hover:border-ink-600 md:flex"><Eye className="w-4 h-4" /><span>My Monitoring</span></button>
          <button onClick={() => setShowRegistration(true)} className="flex items-center gap-2 rounded-lg border border-sky-500/40 bg-sky-500/10 px-3 py-2 text-sm text-sky-300 transition hover:bg-sky-500/20"><UserPlus className="w-4 h-4" /><span className="hidden sm:inline">Register</span></button>
          <button
            onClick={() => setShowSubscribe(true)}
            className="flex items-center gap-2 rounded-lg border border-ink-700 bg-ink-850 px-3 py-2 text-sm text-ink-200 transition hover:border-ink-600"
          >
            <Users className="w-4 h-4" />
            <span className="hidden sm:inline">Subscribe</span>
          </button>
          <button
            onClick={() => setShowAddRegion(true)}
            className="flex items-center gap-2 rounded-lg bg-sky-500 px-3 py-2 text-sm font-medium text-white transition hover:bg-sky-600"
          >
            <Plus className="w-4 h-4" />
            <span className="hidden sm:inline">Add Region</span>
          </button>
          <button
            onClick={() => setShowMobileMenu(!showMobileMenu)}
            className="rounded-lg border border-ink-700 p-2 text-ink-300 lg:hidden"
          >
            {showMobileMenu ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </header>

      {/* Stats bar */}
      <div className="flex items-center gap-4 border-b border-ink-700 bg-ink-900 px-4 py-2.5 lg:px-6 overflow-x-auto">
        <Stat icon={<Radio className="w-3.5 h-3.5" />} label="Regions" value={regions.length} />
        <Stat icon={<Activity className="w-3.5 h-3.5" />} label="High Risk" value={highRiskCount} color="#f97316" />
        <Stat icon={<Bell className="w-3.5 h-3.5" />} label="Alerts Sent" value={alerts.length} color="#ef4444" />
        <Stat icon={<Users className="w-3.5 h-3.5" />} label="Subscribers" value={subscribers.length} color="#22c55e" />
        <div className="ml-auto hidden items-center gap-2 text-xs text-ink-400 md:flex">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-green-400 opacity-75"></span>
            <span className="relative inline-flex h-2 w-2 rounded-full bg-green-500"></span>
          </span>
          Pipeline Active
        </div>
      </div>

      {/* Main grid */}
      <div className="flex flex-1 overflow-hidden">
        {/* Map */}
        <div className="relative flex-1">
          <RiskMap
            regions={regions}
            risks={risks}
            hazards={allHazards}
            selectedRegionId={selectedRegionId}
            onSelectRegion={(id) => { setSelectedRegionId(id); setSidePanel('detail'); setShowMobileMenu(false) }}
          />
        </div>

        {/* Right sidebar — desktop */}
        <div className="hidden w-[380px] shrink-0 flex-col border-l border-ink-700 bg-ink-900 lg:flex">
          <div className="flex border-b border-ink-700">
            <button
              onClick={() => setSidePanel('detail')}
              className={`flex-1 px-4 py-2.5 text-sm font-medium transition ${
                sidePanel === 'detail' ? 'border-b-2 border-sky-500 text-sky-400' : 'text-ink-400 hover:text-ink-200'
              }`}
            >
              Region Detail
            </button>
            <button
              onClick={() => setSidePanel('alerts')}
              className={`flex-1 px-4 py-2.5 text-sm font-medium transition ${
                sidePanel === 'alerts' ? 'border-b-2 border-sky-500 text-sky-400' : 'text-ink-400 hover:text-ink-200'
              }`}
            >
              Alert Feed
            </button>
          </div>

          <div className="flex-1 overflow-hidden">
            {sidePanel === 'detail' ? (
              <RegionDetail
                region={selectedRegion}
                risk={selectedRisk}
                hazards={selectedHazards}
                alertCount={selectedAlerts.length}
                subscriberCount={selectedSubscribers.length}
                onDispatchAlert={handleDispatchAlert}
                dispatching={dispatching}
              />
            ) : (
              <AlertFeed alerts={alerts} regionName={regionName} />
            )}
          </div>
        </div>

        {/* Mobile drawer */}
        {showMobileMenu && (
          <div className="fixed inset-0 top-[112px] z-[1500] lg:hidden">
            <div className="absolute inset-0 bg-black/40" onClick={() => setShowMobileMenu(false)} />
            <div className="absolute right-0 top-0 h-full w-[85%] max-w-sm border-l border-ink-700 bg-ink-900">
              <div className="flex border-b border-ink-700">
                <button
                  onClick={() => setSidePanel('detail')}
                  className={`flex-1 px-4 py-2.5 text-sm font-medium ${sidePanel === 'detail' ? 'border-b-2 border-sky-500 text-sky-400' : 'text-ink-400'}`}
                >
                  Region Detail
                </button>
                <button
                  onClick={() => setSidePanel('alerts')}
                  className={`flex-1 px-4 py-2.5 text-sm font-medium ${sidePanel === 'alerts' ? 'border-b-2 border-sky-500 text-sky-400' : 'text-ink-400'}`}
                >
                  Alert Feed
                </button>
              </div>
              <div className="h-[calc(100%-3rem)] overflow-hidden">
                {sidePanel === 'detail' ? (
                  <RegionDetail
                    region={selectedRegion}
                    risk={selectedRisk}
                    hazards={selectedHazards}
                    alertCount={selectedAlerts.length}
                    subscriberCount={selectedSubscribers.length}
                    onDispatchAlert={handleDispatchAlert}
                    dispatching={dispatching}
                  />
                ) : (
                  <AlertFeed alerts={alerts} regionName={regionName} />
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Modals */}
      {showAddRegion && (
        <AddRegionModal
          onClose={() => setShowAddRegion(false)}
          onCreated={(r) => { setRegions((prev) => [...prev, r]); setSelectedRegionId(r.id) }}
        />
      )}
      {showRegistration && (
        <RegistrationModal regions={regions} onClose={() => setShowRegistration(false)} onRegistered={handleRegistered} />
      )}
      {showMonitoring && (
        <MonitoringPanel registrations={registrations} regions={regions} risks={risks} onDemoAlert={handleDemoAlert} onRemove={(id) => setRegistrations(prev => prev.filter(r => r.id !== id))} onBack={() => setShowMonitoring(false)} />
      )}
      {showAlertCenter && (
        <AlertCenter
          alerts={alerts}
          regions={regions}
          risks={risks}
          registrations={registrations}
          onClose={() => setShowAlertCenter(false)}
          onViewMap={(regionId) => { setSelectedRegionId(regionId); setSidePanel('detail'); setShowAlertCenter(false) }}
        />
      )}
      {showHistorical && (
        <HistoricalData
          regions={regions}
          risks={risks}
          initialRegionId={selectedRegionId}
          onClose={() => setShowHistorical(false)}
        />
      )}
      {showSubscribe && (
        <SubscribeModal
          regions={regions}
          onClose={() => setShowSubscribe(false)}
          onSubscribed={loadAll}
        />
      )}
    </div>
  )
}

function Stat({ icon, label, value, color = '#8a9abf' }: { icon: React.ReactNode; label: string; value: number; color?: string }) {
  return (
    <div className="flex items-center gap-2 whitespace-nowrap">
      <span style={{ color }}>{icon}</span>
      <span className="text-sm font-semibold text-ink-100">{value}</span>
      <span className="text-xs text-ink-400">{label}</span>
    </div>
  )
}
