import { useMemo, useState } from 'react'
import { ArrowLeft, BellRing, Clock3, Flame, MapPin, Mountain, Users, Waves, X, ShieldAlert } from 'lucide-react'
import type { Alert, Region, RiskAssessment } from '../lib/supabase'
import type { LocalRegistration } from './RegistrationModal'

type Props = {
  alerts: Alert[]
  regions: Region[]
  risks: Record<string, RiskAssessment>
  registrations: LocalRegistration[]
  onClose: () => void
  onViewMap: (regionId: string) => void
}

const hazardMeta: Record<string, { label: string; icon: typeof Waves }> = {
  flood: { label: 'Flood', icon: Waves },
  fire: { label: 'Fire', icon: Flame },
  landslide: { label: 'Landslide', icon: Mountain },
}

const severityStyles: Record<string, string> = {
  severe: 'border-red-500/40 bg-red-500/10 text-red-300',
  high: 'border-orange-500/40 bg-orange-500/10 text-orange-300',
  moderate: 'border-yellow-500/40 bg-yellow-500/10 text-yellow-300',
  low: 'border-green-500/30 bg-green-500/10 text-green-300',
}

function formatTime(value: string) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return 'Recently'
  return date.toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })
}

export default function AlertCenter({ alerts, regions, risks, registrations, onClose, onViewMap }: Props) {
  const [filter, setFilter] = useState<'all' | 'flood' | 'fire' | 'landslide'>('all')
  const [tab, setTab] = useState<'active' | 'history'>('active')

  const enriched = useMemo(() => alerts.map((alert) => {
    const region = regions.find((r) => r.id === alert.region_id)
    const risk = risks[alert.region_id]
    const affected = registrations.filter((r) => r.regionId === alert.region_id)
    const hazard = hazardMeta[alert.hazard_type] ?? hazardMeta.flood
    return { alert, region, risk, affected, hazard }
  }), [alerts, regions, risks, registrations])

  const filtered = enriched.filter((item) => {
    const hazardMatch = filter === 'all' || item.alert.hazard_type === filter
    const activeMatch = tab === 'history' || item.alert.status === 'sent'
    return hazardMatch && activeMatch
  })

  return (
    <div className="fixed inset-0 z-[2300] flex items-center justify-center bg-black/70 px-4 backdrop-blur-sm">
      <div className="flex max-h-[90vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-ink-700 bg-ink-900 shadow-2xl">
        <div className="flex items-center justify-between border-b border-ink-700 px-5 py-4">
          <div className="flex items-center gap-3">
            <button onClick={onClose} className="inline-flex items-center gap-1.5 rounded-lg border border-ink-700 bg-ink-850 px-3 py-2 text-xs font-medium text-ink-300 hover:bg-ink-800 hover:text-white">
              <ArrowLeft className="h-3.5 w-3.5" /> Back
            </button>
            <div>
              <h2 className="flex items-center gap-2 text-lg font-semibold text-ink-100"><BellRing className="h-5 w-5 text-red-400" /> Alert Center</h2>
              <p className="text-xs text-ink-400">Location-based disaster alerts for monitored regions</p>
            </div>
          </div>
          <button onClick={onClose} className="rounded-lg p-2 text-ink-400 hover:bg-ink-800 hover:text-white"><X className="h-5 w-5" /></button>
        </div>

        <div className="border-b border-ink-700 px-5 py-3">
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-red-500/20 bg-red-500/5 p-3"><div className="text-[11px] uppercase text-ink-500">Active Alerts</div><div className="mt-1 text-2xl font-semibold text-red-300">{enriched.length}</div></div>
            <div className="rounded-xl border border-sky-500/20 bg-sky-500/5 p-3"><div className="text-[11px] uppercase text-ink-500">Monitored Users</div><div className="mt-1 text-2xl font-semibold text-sky-300">{registrations.length}</div></div>
            <div className="rounded-xl border border-orange-500/20 bg-orange-500/5 p-3"><div className="text-[11px] uppercase text-ink-500">High-Risk Regions</div><div className="mt-1 text-2xl font-semibold text-orange-300">{Object.values(risks).filter(r => r.risk_level === 'high' || r.risk_level === 'severe').length}</div></div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 border-b border-ink-700 px-5 py-3">
          <div className="flex rounded-lg border border-ink-700 bg-ink-850 p-1">
            <button onClick={() => setTab('active')} className={`rounded-md px-3 py-1.5 text-xs ${tab === 'active' ? 'bg-sky-500 text-white' : 'text-ink-400 hover:text-white'}`}>Active</button>
            <button onClick={() => setTab('history')} className={`rounded-md px-3 py-1.5 text-xs ${tab === 'history' ? 'bg-sky-500 text-white' : 'text-ink-400 hover:text-white'}`}>History</button>
          </div>
          {(['all', 'flood', 'fire', 'landslide'] as const).map((item) => (
            <button key={item} onClick={() => setFilter(item)} className={`rounded-lg border px-3 py-1.5 text-xs capitalize ${filter === item ? 'border-sky-500/50 bg-sky-500/10 text-sky-300' : 'border-ink-700 text-ink-400 hover:text-white'}`}>{item === 'all' ? 'All' : hazardMeta[item].label}</button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          {filtered.length === 0 ? (
            <div className="rounded-xl border border-dashed border-ink-700 p-12 text-center">
              <ShieldAlert className="mx-auto mb-3 h-9 w-9 text-ink-500" />
              <p className="text-sm text-ink-300">No alerts in this view.</p>
              <p className="mt-1 text-xs text-ink-500">Alerts generated for monitored regions will appear here.</p>
            </div>
          ) : (
            <div className="grid gap-4 lg:grid-cols-2">
              {filtered.map(({ alert, region, risk, affected, hazard }) => {
                const Icon = hazard.icon
                const score = risk?.risk_score ?? (alert.severity === 'severe' ? 94 : alert.severity === 'high' ? 78 : 52)
                return (
                  <article key={alert.id} className={`rounded-xl border p-4 ${severityStyles[alert.severity] ?? 'border-ink-700 bg-ink-850 text-ink-300'}`}>
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="rounded-lg bg-black/15 p-2"><Icon className="h-5 w-5" /></div>
                        <div><div className="text-sm font-semibold uppercase">{alert.severity} {hazard.label} Alert</div><div className="mt-0.5 flex items-center gap-1 text-xs opacity-80"><MapPin className="h-3 w-3" />{region?.name ?? 'Unknown region'}{region ? ` — ${region.district}` : ''}</div></div>
                      </div>
                      <span className="rounded-full bg-black/10 px-2 py-1 text-[10px] font-semibold uppercase">{alert.status}</span>
                    </div>
                    <p className="mt-4 text-sm leading-6 text-ink-200">{alert.message}</p>
                    <div className="mt-4 grid grid-cols-3 gap-2">
                      <div className="rounded-lg bg-black/10 p-2"><div className="text-[10px] uppercase opacity-60">Risk</div><div className="mt-1 text-sm font-semibold">{score}%</div></div>
                      <div className="rounded-lg bg-black/10 p-2"><div className="text-[10px] uppercase opacity-60">Users</div><div className="mt-1 flex items-center gap-1 text-sm font-semibold"><Users className="h-3.5 w-3.5" />{Math.max(affected.length, alert.recipients_count)}</div></div>
                      <div className="rounded-lg bg-black/10 p-2"><div className="text-[10px] uppercase opacity-60">Time</div><div className="mt-1 flex items-center gap-1 text-[11px] font-medium"><Clock3 className="h-3.5 w-3.5" />{formatTime(alert.dispatched_at)}</div></div>
                    </div>
                    <div className="mt-4 flex gap-2">
                      <button onClick={() => region && onViewMap(region.id)} className="flex-1 rounded-lg bg-white/10 px-3 py-2 text-xs font-medium hover:bg-white/15 disabled:opacity-40" disabled={!region}><MapPin className="mr-1 inline h-3.5 w-3.5" /> View on Map</button>
                      <button onClick={() => window.alert(`SkyWatch Alert\n\n${hazard.label} — ${alert.severity.toUpperCase()}\nLocation: ${region?.name ?? 'Unknown'}\nRisk: ${score}%\nAffected registered users: ${Math.max(affected.length, alert.recipients_count)}\n\n${alert.message}`)} className="rounded-lg border border-white/10 px-3 py-2 text-xs font-medium hover:bg-white/10">View Details</button>
                    </div>
                  </article>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
