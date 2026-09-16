import { useMemo, useState } from 'react'
import { ArrowLeft, BarChart3, Flame, Mountain, Waves, TrendingUp, CalendarDays } from 'lucide-react'
import type { Region, RiskAssessment } from '../lib/supabase'

type Disaster = 'flood' | 'fire' | 'landslide'

const labels: Record<Disaster, string> = {
  flood: 'Flood',
  fire: 'Fire',
  landslide: 'Landslide',
}

const years = [2026, 2025, 2024, 2023, 2022]

const demo = {
  flood: [
    { events: 4, severity: 'Severe', score: 91 },
    { events: 3, severity: 'High', score: 74 },
    { events: 2, severity: 'Moderate', score: 58 },
    { events: 3, severity: 'High', score: 69 },
    { events: 1, severity: 'Low', score: 35 },
  ],
  fire: [
    { events: 2, severity: 'Moderate', score: 48 },
    { events: 4, severity: 'High', score: 71 },
    { events: 3, severity: 'High', score: 66 },
    { events: 2, severity: 'Moderate', score: 52 },
    { events: 1, severity: 'Low', score: 31 },
  ],
  landslide: [
    { events: 5, severity: 'Severe', score: 88 },
    { events: 4, severity: 'High', score: 76 },
    { events: 2, severity: 'Moderate', score: 54 },
    { events: 3, severity: 'High', score: 68 },
    { events: 2, severity: 'Moderate', score: 49 },
  ],
} satisfies Record<Disaster, { events: number; severity: string; score: number }[]>

function Icon({ type }: { type: Disaster }) {
  if (type === 'flood') return <Waves className="h-4 w-4" />
  if (type === 'fire') return <Flame className="h-4 w-4" />
  return <Mountain className="h-4 w-4" />
}

function severityClass(severity: string) {
  if (severity === 'Severe') return 'bg-red-500/15 text-red-300 border-red-500/30'
  if (severity === 'High') return 'bg-orange-500/15 text-orange-300 border-orange-500/30'
  if (severity === 'Moderate') return 'bg-yellow-500/15 text-yellow-300 border-yellow-500/30'
  return 'bg-green-500/15 text-green-300 border-green-500/30'
}

export default function HistoricalData({
  regions,
  risks,
  initialRegionId,
  onClose,
}: {
  regions: Region[]
  risks: Record<string, RiskAssessment>
  initialRegionId: string | null
  onClose: () => void
}) {
  const [regionId, setRegionId] = useState(initialRegionId ?? regions[0]?.id ?? '')
  const [disaster, setDisaster] = useState<Disaster>('flood')

  const region = regions.find(r => r.id === regionId)
  const currentRisk = regionId ? risks[regionId] : undefined
  const rows = demo[disaster]
  const average = Math.round(rows.reduce((sum, row) => sum + row.score, 0) / rows.length)
  const totalEvents = rows.reduce((sum, row) => sum + row.events, 0)
  const current = currentRisk?.risk_score ?? rows[0].score
  const trend = current >= average ? 'Increasing' : 'Decreasing'

  const peak = useMemo(() => Math.max(...rows.map(r => r.score)), [rows])

  return (
    <div className="fixed inset-0 z-[2000] flex items-center justify-center bg-black/70 p-4">
      <div className="flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-ink-700 bg-ink-900 shadow-2xl">
        <div className="flex items-center justify-between border-b border-ink-700 px-5 py-4">
          <div>
            <div className="flex items-center gap-2 text-sky-400">
              <BarChart3 className="h-5 w-5" />
              <span className="text-sm font-semibold uppercase tracking-wider">Historical Analysis</span>
            </div>
            <h2 className="mt-1 text-xl font-semibold text-ink-100">Past → Current Risk</h2>
          </div>
          <button onClick={onClose} className="flex items-center gap-2 rounded-lg border border-ink-700 px-3 py-2 text-sm text-ink-300 hover:bg-ink-800">
            <ArrowLeft className="h-4 w-4" /> Back
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          <div className="grid gap-4 md:grid-cols-[1fr_2fr]">
            <div className="rounded-xl border border-ink-700 bg-ink-950/50 p-4">
              <label className="mb-2 block text-xs font-medium uppercase tracking-wide text-ink-400">Location</label>
              <select value={regionId} onChange={e => setRegionId(e.target.value)} className="w-full rounded-lg border border-ink-700 bg-ink-900 px-3 py-2.5 text-sm text-ink-100 outline-none focus:border-sky-500">
                {regions.length === 0 && <option value="">No locations available</option>}
                {regions.map(r => <option key={r.id} value={r.id}>{r.name}{r.district ? `, ${r.district}` : ''}</option>)}
              </select>
              <div className="mt-4 rounded-lg border border-ink-700 bg-ink-900 p-3">
                <div className="text-xs text-ink-400">Selected region</div>
                <div className="mt-1 font-medium text-ink-100">{region?.name ?? 'No region selected'}</div>
                <div className="text-xs text-ink-500">{region?.district ?? ''}</div>
              </div>
            </div>

            <div>
              <div className="grid grid-cols-3 gap-2">
                {(['flood', 'fire', 'landslide'] as Disaster[]).map(type => (
                  <button key={type} onClick={() => setDisaster(type)}
                    className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-3 text-sm font-medium transition ${disaster === type ? 'border-sky-500/50 bg-sky-500/15 text-sky-300' : 'border-ink-700 bg-ink-950/50 text-ink-400 hover:bg-ink-800'}`}>
                    <Icon type={type} /> {labels[type]}
                  </button>
                ))}
              </div>

              <div className="mt-4 grid grid-cols-3 gap-3">
                <Metric title="Historical Events" value={String(totalEvents)} />
                <Metric title="Historical Average" value={`${average}%`} />
                <Metric title="Current Risk" value={`${current}%`} />
              </div>
            </div>
          </div>

          <div className="mt-5 rounded-xl border border-ink-700 bg-ink-950/40 p-4">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h3 className="font-semibold text-ink-100">{labels[disaster]} History</h3>
                <p className="text-xs text-ink-500">Demo historical data for frontend presentation</p>
              </div>
              <div className="flex items-center gap-2 text-xs text-ink-400">
                <TrendingUp className="h-4 w-4" /> Trend: <span className={trend === 'Increasing' ? 'text-red-300' : 'text-green-300'}>{trend}</span>
              </div>
            </div>

            <div className="space-y-3">
              {rows.map((row, index) => (
                <div key={years[index]} className="grid items-center gap-3 rounded-lg border border-ink-800 bg-ink-900/70 p-3 md:grid-cols-[70px_1fr_110px_90px]">
                  <div className="flex items-center gap-2 text-sm font-semibold text-ink-100"><CalendarDays className="h-4 w-4 text-ink-500" />{years[index]}</div>
                  <div>
                    <div className="mb-1 flex justify-between text-xs">
                      <span className="text-ink-400">{row.events} event{row.events !== 1 ? 's' : ''}</span>
                      <span className="text-ink-300">{row.score}% risk</span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-ink-800">
                      <div className="h-full rounded-full bg-sky-500" style={{ width: `${row.score}%` }} />
                    </div>
                  </div>
                  <span className={`rounded-full border px-2.5 py-1 text-center text-xs font-medium ${severityClass(row.severity)}`}>{row.severity}</span>
                  <span className="text-right text-xs text-ink-500">Risk {row.score}%</span>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-5 grid gap-4 md:grid-cols-2">
            <div className="rounded-xl border border-ink-700 bg-ink-950/40 p-4">
              <div className="text-xs uppercase tracking-wide text-ink-500">Peak historical risk</div>
              <div className="mt-1 text-2xl font-semibold text-red-300">{peak}%</div>
              <p className="mt-1 text-xs text-ink-500">Highest demo risk recorded for {labels[disaster].toLowerCase()}.</p>
            </div>
            <div className="rounded-xl border border-sky-500/20 bg-sky-500/5 p-4">
              <div className="text-xs uppercase tracking-wide text-sky-400">Current vs historical</div>
              <div className="mt-1 text-2xl font-semibold text-ink-100">{current}% <span className="text-sm text-ink-500">current</span></div>
              <p className="mt-1 text-xs text-ink-400">The current risk is {Math.abs(current - average)} points {current >= average ? 'above' : 'below'} the historical average.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function Metric({ title, value }: { title: string; value: string }) {
  return <div className="rounded-xl border border-ink-700 bg-ink-950/50 p-3"><div className="text-xs text-ink-500">{title}</div><div className="mt-1 text-lg font-semibold text-ink-100">{value}</div></div>
}
