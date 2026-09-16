import { useState } from 'react'
import { X, MapPin, Plus } from 'lucide-react'
import { supabase } from '../lib/supabase'
import type { Region } from '../lib/supabase'

type Props = {
  onClose: () => void
  onCreated: (r: Region) => void
}

const STATES = [
  'Uttarakhand', 'Kerala', 'Assam', 'Odisha', 'Himachal Pradesh',
  'Maharashtra', 'Tamil Nadu', 'Andhra Pradesh', 'West Bengal', 'Bihar'
]

export default function AddRegionModal({ onClose, onCreated }: Props) {
  const [name, setName] = useState('')
  const [state, setState] = useState(STATES[0])
  const [district, setDistrict] = useState('')
  const [lat, setLat] = useState('')
  const [lng, setLng] = useState('')
  const [radius, setRadius] = useState('50')
  const [hazards, setHazards] = useState<string[]>(['flood', 'landslide', 'fire'])
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  function toggleHazard(h: string) {
    setHazards((prev) => (prev.includes(h) ? prev.filter((x) => x !== h) : [...prev, h]))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    const latN = parseFloat(lat)
    const lngN = parseFloat(lng)
    const radN = parseInt(radius)
    if (isNaN(latN) || isNaN(lngN) || isNaN(radN)) {
      setError('Please enter valid numeric coordinates and radius.')
      return
    }
    if (hazards.length === 0) {
      setError('Select at least one hazard type.')
      return
    }
    setSaving(true)
    const { data, error: dbError } = await supabase
      .from('regions')
      .insert({
        name: name || `${district}, ${state}`,
        state,
        district: district || 'Unknown',
        lat: latN,
        lng: lngN,
        radius_km: radN,
        hazard_types: hazards
      })
      .select()
      .single()
    setSaving(false)
    if (dbError) {
      setError(dbError.message)
      return
    }
    if (data) onCreated(data as Region)
    onClose()
  }

  return (
    <div className="fixed inset-0 z-[2000] flex items-center justify-center bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="w-full max-w-lg rounded-xl border border-ink-700 bg-ink-900 p-6 animate-slide-up">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-ink-100">Add Region of Interest</h2>
          <button onClick={onClose} className="text-ink-400 hover:text-ink-200">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-ink-300 mb-1">Region Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Alaknanda Valley"
              className="w-full rounded-lg border border-ink-700 bg-ink-850 px-3 py-2 text-sm text-ink-100 placeholder-ink-500 focus:border-sky-500 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-ink-300 mb-1">State</label>
              <select
                value={state}
                onChange={(e) => setState(e.target.value)}
                className="w-full rounded-lg border border-ink-700 bg-ink-850 px-3 py-2 text-sm text-ink-100 focus:border-sky-500 focus:outline-none"
              >
                {STATES.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-ink-300 mb-1">District</label>
              <input
                type="text"
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                placeholder="e.g. Rudraprayag"
                className="w-full rounded-lg border border-ink-700 bg-ink-850 px-3 py-2 text-sm text-ink-100 placeholder-ink-500 focus:border-sky-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-medium text-ink-300 mb-1">Latitude</label>
              <input
                type="text"
                value={lat}
                onChange={(e) => setLat(e.target.value)}
                placeholder="30.28"
                className="w-full rounded-lg border border-ink-700 bg-ink-850 px-3 py-2 text-sm text-ink-100 placeholder-ink-500 focus:border-sky-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-ink-300 mb-1">Longitude</label>
              <input
                type="text"
                value={lng}
                onChange={(e) => setLng(e.target.value)}
                placeholder="78.98"
                className="w-full rounded-lg border border-ink-700 bg-ink-850 px-3 py-2 text-sm text-ink-100 placeholder-ink-500 focus:border-sky-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-ink-300 mb-1">Radius (km)</label>
              <input
                type="text"
                value={radius}
                onChange={(e) => setRadius(e.target.value)}
                placeholder="50"
                className="w-full rounded-lg border border-ink-700 bg-ink-850 px-3 py-2 text-sm text-ink-100 placeholder-ink-500 focus:border-sky-500 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-ink-300 mb-2">Hazard Types to Monitor</label>
            <div className="flex gap-2">
              {['flood', 'landslide', 'fire'].map((h) => (
                <button
                  key={h}
                  type="button"
                  onClick={() => toggleHazard(h)}
                  className={`rounded-lg border px-3 py-1.5 text-sm capitalize transition ${
                    hazards.includes(h)
                      ? 'border-sky-500 bg-sky-500/15 text-sky-400'
                      : 'border-ink-700 bg-ink-850 text-ink-400'
                  }`}
                >
                  {h}
                </button>
              ))}
            </div>
          </div>

          {error && (
            <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-400">
              {error}
            </div>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-ink-700 px-4 py-2 text-sm text-ink-300 hover:bg-ink-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="flex items-center gap-2 rounded-lg bg-sky-500 px-4 py-2 text-sm font-medium text-white hover:bg-sky-600 disabled:opacity-50"
            >
              <Plus className="w-4 h-4" />
              {saving ? 'Creating...' : 'Add Region'}
            </button>
          </div>
        </form>

        <div className="mt-4 flex items-start gap-2 rounded-lg bg-ink-850 p-3 text-xs text-ink-400">
          <MapPin className="w-4 h-4 mt-0.5 shrink-0 text-sky-500" />
          <span>
            Tip: Use latitude/longitude from Google Maps or Bhuvan. The radius defines the area
            the satellite pipeline will monitor for change detection.
          </span>
        </div>
      </div>
    </div>
  )
}
