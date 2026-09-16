import { useEffect, useRef } from 'react'
import { MapContainer, TileLayer, CircleMarker, Popup, useMap } from 'react-leaflet'
import type L from 'leaflet'
import type { Region, RiskAssessment, HazardDetection } from '../lib/supabase'
import { riskLevelColors, severityColors } from '../lib/utils'

type Props = {
  regions: Region[]
  risks: Record<string, RiskAssessment>
  hazards: HazardDetection[]
  selectedRegionId: string | null
  onSelectRegion: (id: string) => void
}

function FlyTo({ region }: { region: Region | null }) {
  const map = useMap()
  useEffect(() => {
    if (region) {
      map.flyTo([region.lat, region.lng], 8, { duration: 1.2 })
    }
  }, [region, map])
  return null
}

export default function RiskMap({ regions, risks, hazards, selectedRegionId, onSelectRegion }: Props) {
  const selected = regions.find((r) => r.id === selectedRegionId) ?? null
  const mapRef = useRef<L.Map | null>(null)

  return (
    <div className="relative h-full w-full">
      <MapContainer
        center={[22.5, 80]}
        zoom={5}
        className="h-full w-full"
        ref={(m) => { mapRef.current = m }}
      >
        <TileLayer
          url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
          attribution='&copy; OpenStreetMap &copy; CARTO'
        />

        {regions.map((r) => {
          const risk = risks[r.id]
          const color = risk ? riskLevelColors[risk.risk_level] : '#5a6a92'
          const isSelected = r.id === selectedRegionId
          return (
            <CircleMarker
              key={r.id}
              center={[r.lat, r.lng]}
              radius={isSelected ? 22 : 16}
              pathOptions={{
                color,
                fillColor: color,
                fillOpacity: isSelected ? 0.45 : 0.3,
                weight: isSelected ? 3 : 2
              }}
              eventHandlers={{ click: () => onSelectRegion(r.id) }}
            >
              <Popup>
                <div className="text-sm">
                  <div className="font-semibold text-ink-100">{r.name}</div>
                  <div className="text-ink-300">{r.district}, {r.state}</div>
                  {risk && (
                    <div className="mt-2 space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="inline-block w-2.5 h-2.5 rounded-full" style={{ background: color }} />
                        <span className="text-ink-200">Risk: {risk.risk_level.toUpperCase()} ({risk.risk_score})</span>
                      </div>
                      <div className="text-ink-400">Rainfall: {risk.rainfall_mm?.toFixed(1)} mm</div>
                      <div className="text-ink-400">Slope: {risk.slope_angle_deg?.toFixed(1)}°</div>
                    </div>
                  )}
                </div>
              </Popup>
            </CircleMarker>
          )
        })}

        {hazards.map((h) => {
          if (h.centroid_lat == null || h.centroid_lng == null) return null
          return (
            <CircleMarker
              key={h.id}
              center={[h.centroid_lat, h.centroid_lng]}
              radius={8}
              pathOptions={{
                color: severityColors[h.severity],
                fillColor: severityColors[h.severity],
                fillOpacity: 0.7,
                weight: 2
              }}
            >
              <Popup>
                <div className="text-sm">
                  <div className="font-semibold capitalize text-ink-100">{h.hazard_type} — {h.severity}</div>
                  <div className="text-ink-300">Confidence: {(h.confidence * 100).toFixed(0)}%</div>
                  {h.affected_area_sqkm != null && (
                    <div className="text-ink-400">Area: {h.affected_area_sqkm.toFixed(1)} km²</div>
                  )}
                  {h.description && <div className="mt-1 text-ink-300">{h.description}</div>}
                </div>
              </Popup>
            </CircleMarker>
          )
        })}

        <FlyTo region={selected} />
      </MapContainer>

      <div className="pointer-events-none absolute bottom-4 right-4 z-[1000] rounded-lg border border-ink-700 bg-ink-900/90 px-3 py-2 text-xs backdrop-blur">
        <div className="mb-1 font-semibold text-ink-200">Risk Legend</div>
        <div className="flex flex-col gap-1">
          {(['low', 'moderate', 'high', 'severe'] as const).map((lvl) => (
            <div key={lvl} className="flex items-center gap-2">
              <span className="inline-block w-2.5 h-2.5 rounded-full" style={{ background: riskLevelColors[lvl] }} />
              <span className="capitalize text-ink-300">{lvl}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
