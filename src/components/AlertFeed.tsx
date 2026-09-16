import { Flame, Mountain, Waves, AlertTriangle, Clock } from 'lucide-react'
import type { Alert } from '../lib/supabase'
import { severityColors, timeAgo } from '../lib/utils'

type Props = {
  alerts: Alert[]
  regionName: (id: string) => string
}

function hazardIcon(type: string) {
  if (type === 'flood') return <Waves className="w-4 h-4" />
  if (type === 'landslide') return <Mountain className="w-4 h-4" />
  if (type === 'fire') return <Flame className="w-4 h-4" />
  return <AlertTriangle className="w-4 h-4" />
}

export default function AlertFeed({ alerts, regionName }: Props) {
  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between border-b border-ink-700 px-4 py-3">
        <h2 className="text-sm font-semibold text-ink-100">Alert Feed</h2>
        <span className="rounded-full bg-ink-700 px-2 py-0.5 text-xs text-ink-300">{alerts.length} active</span>
      </div>
      <div className="flex-1 overflow-y-auto p-3 space-y-2">
        {alerts.length === 0 && (
          <div className="flex h-32 items-center justify-center text-sm text-ink-400">No alerts dispatched yet</div>
        )}
        {alerts.map((a) => (
          <div
            key={a.id}
            className="animate-slide-up rounded-lg border border-ink-700 bg-ink-850 p-3 transition hover:border-ink-600"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2">
                <span
                  className="flex h-7 w-7 items-center justify-center rounded-md"
                  style={{ background: `${severityColors[a.severity]}22`, color: severityColors[a.severity] }}
                >
                  {hazardIcon(a.hazard_type)}
                </span>
                <div>
                  <div className="text-sm font-medium text-ink-100 capitalize">
                    {a.hazard_type} — {a.severity}
                  </div>
                  <div className="text-xs text-ink-400">{regionName(a.region_id)}</div>
                </div>
              </div>
              <span
                className="rounded px-1.5 py-0.5 text-[10px] font-medium uppercase"
                style={{
                  background: a.status === 'sent' ? '#22c55e22' : a.status === 'failed' ? '#ef444422' : '#eab30822',
                  color: a.status === 'sent' ? '#22c55e' : a.status === 'failed' ? '#ef4444' : '#eab308'
                }}
              >
                {a.status}
              </span>
            </div>
            <p className="mt-2 text-xs text-ink-300">{a.message}</p>
            <div className="mt-2 flex items-center justify-between text-[11px] text-ink-400">
              <span className="flex items-center gap-1">
                <Clock className="w-3 h-3" />
                {timeAgo(a.dispatched_at)}
              </span>
              <span>{a.recipients_count} recipients</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
