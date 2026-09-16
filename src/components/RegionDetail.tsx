import { Satellite, Waves, Mountain, Flame, CloudRain, TrendingUp } from 'lucide-react'
import type { Region, RiskAssessment, HazardDetection } from '../lib/supabase'
import { riskLevelColors } from '../lib/utils'

type Props = {
  region: Region | null
  risk: RiskAssessment | null
  hazards: HazardDetection[]
  alertCount: number
  subscriberCount: number
  onDispatchAlert: () => void
  dispatching: boolean
}

export default function RegionDetail({
  region, risk, hazards, alertCount, subscriberCount, onDispatchAlert, dispatching
}: Props) {
  if (!region) {
    return (
      <div className="flex h-full items-center justify-center p-6 text-center text-sm text-ink-400">
        Select a region on the map to view its risk assessment and hazard detections.
      </div>
    )
  }

  const hazardCounts = {
    flood: hazards.filter((h) => h.hazard_type === 'flood').length,
    landslide: hazards.filter((h) => h.hazard_type === 'landslide').length,
    fire: hazards.filter((h) => h.hazard_type === 'fire').length
  }

  const color = risk ? riskLevelColors[risk.risk_level] : '#5a6a92'

  return (
    <div className="flex h-full flex-col overflow-y-auto">
      <div className="border-b border-ink-700 p-4">
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-lg font-semibold text-ink-100">{region.name}</h2>
            <p className="text-sm text-ink-400">{region.district}, {region.state}</p>
          </div>
          <div className="text-right">
            <div className="text-3xl font-bold" style={{ color }}>
              {risk ? risk.risk_score : '--'}
            </div>
            <div className="text-xs uppercase tracking-wide" style={{ color }}>
              {risk ? risk.risk_level : 'No data'}
            </div>
          </div>
        </div>
        <div className="mt-2 flex gap-2">
          {region.hazard_types.map((h) => (
            <span
              key={h}
              className="rounded-full border border-ink-700 bg-ink-850 px-2 py-0.5 text-xs capitalize text-ink-300"
            >
              {h}
            </span>
          ))}
        </div>
      </div>

      {risk && (
        <div className="border-b border-ink-700 p-4">
          <h3 className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-ink-300">
            <TrendingUp className="w-3.5 h-3.5" /> Risk Factors
          </h3>
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-lg bg-ink-850 p-3">
              <div className="flex items-center gap-2 text-xs text-ink-400">
                <CloudRain className="w-3.5 h-3.5" /> Rainfall (24h)
              </div>
              <div className="mt-1 text-lg font-semibold text-ink-100">
                {risk.rainfall_mm?.toFixed(1)} <span className="text-xs font-normal text-ink-400">mm</span>
              </div>
            </div>
            <div className="rounded-lg bg-ink-850 p-3">
              <div className="flex items-center gap-2 text-xs text-ink-400">
                <Mountain className="w-3.5 h-3.5" /> Slope Angle
              </div>
              <div className="mt-1 text-lg font-semibold text-ink-100">
                {risk.slope_angle_deg?.toFixed(1)}<span className="text-xs font-normal text-ink-400">°</span>
              </div>
            </div>
          </div>
          <div className="mt-3">
            <div className="h-2 w-full overflow-hidden rounded-full bg-ink-800">
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{ width: `${risk.risk_score}%`, background: color }}
              />
            </div>
          </div>
        </div>
      )}

      <div className="border-b border-ink-700 p-4">
        <h3 className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-ink-300">
          <Satellite className="w-3.5 h-3.5" /> AI Hazard Detections
        </h3>
        <div className="grid grid-cols-3 gap-2">
          <div className="rounded-lg bg-ink-850 p-3 text-center">
            <Waves className="mx-auto w-5 h-5 text-sky-400" />
            <div className="mt-1 text-xl font-bold text-ink-100">{hazardCounts.flood}</div>
            <div className="text-[10px] uppercase text-ink-400">Flood</div>
          </div>
          <div className="rounded-lg bg-ink-850 p-3 text-center">
            <Mountain className="mx-auto w-5 h-5 text-orange-400" />
            <div className="mt-1 text-xl font-bold text-ink-100">{hazardCounts.landslide}</div>
            <div className="text-[10px] uppercase text-ink-400">Landslide</div>
          </div>
          <div className="rounded-lg bg-ink-850 p-3 text-center">
            <Flame className="mx-auto w-5 h-5 text-red-400" />
            <div className="mt-1 text-xl font-bold text-ink-100">{hazardCounts.fire}</div>
            <div className="text-[10px] uppercase text-ink-400">Fire</div>
          </div>
        </div>
      </div>

      <div className="flex-1 p-4">
        <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-ink-300">Recent Detections</h3>
        <div className="space-y-2">
          {hazards.length === 0 && (
            <div className="text-sm text-ink-400">No hazards detected in recent imagery.</div>
          )}
          {hazards.slice(0, 5).map((h) => (
            <div key={h.id} className="rounded-lg border border-ink-700 bg-ink-850 p-2.5">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium capitalize text-ink-100">{h.hazard_type}</span>
                <span
                  className="rounded px-1.5 py-0.5 text-[10px] uppercase"
                  style={{
                    background: `${riskLevelColors[h.severity as keyof typeof riskLevelColors] ?? '#5a6a92'}22`,
                    color: riskLevelColors[h.severity as keyof typeof riskLevelColors] ?? '#5a6a92'
                  }}
                >
                  {h.severity}
                </span>
              </div>
              <div className="mt-1 flex items-center justify-between text-[11px] text-ink-400">
                <span>Confidence: {(h.confidence * 100).toFixed(0)}%</span>
                {h.affected_area_sqkm != null && <span>{h.affected_area_sqkm.toFixed(1)} km²</span>}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="border-t border-ink-700 p-4">
        <div className="mb-2 flex items-center justify-between text-xs text-ink-400">
          <span>{subscriberCount} subscribers in this region</span>
          <span>{alertCount} alerts sent</span>
        </div>
        <button
          onClick={onDispatchAlert}
          disabled={dispatching || !risk || risk.risk_level === 'low'}
          className="w-full rounded-lg bg-red-500/90 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-500 disabled:cursor-not-allowed disabled:opacity-40"
        >
          {dispatching ? 'Dispatching...' : 'Dispatch Emergency Alert'}
        </button>
        {risk && risk.risk_level === 'low' && (
          <p className="mt-1.5 text-center text-[11px] text-ink-500">
            Alerts can be dispatched when risk is moderate or higher
          </p>
        )}
      </div>
    </div>
  )
}
