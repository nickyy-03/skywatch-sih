import { useState } from 'react'
import { X, Phone, User, MapPin } from 'lucide-react'
import { supabase } from '../lib/supabase'
import type { Region } from '../lib/supabase'

type Props = {
  regions: Region[]
  onClose: () => void
  onSubscribed: () => void
}

export default function SubscribeModal({ regions, onClose, onSubscribed }: Props) {
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [regionId, setRegionId] = useState(regions[0]?.id ?? '')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    if (!name.trim() || !phone.trim() || !regionId) {
      setError('Please fill in all fields.')
      return
    }
    const cleaned = phone.replace(/\s/g, '')
    if (!/^\+?\d{10,13}$/.test(cleaned)) {
      setError('Enter a valid phone number (10-13 digits).')
      return
    }
    setSaving(true)
    const { error: dbError } = await supabase
      .from('subscribers')
      .insert({ name: name.trim(), phone: cleaned, region_id: regionId })
    setSaving(false)
    if (dbError) {
      setError(dbError.message)
      return
    }
    onSubscribed()
    onClose()
  }

  return (
    <div className="fixed inset-0 z-[2000] flex items-center justify-center bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="w-full max-w-md rounded-xl border border-ink-700 bg-ink-900 p-6 animate-slide-up">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-ink-100">Register for SMS Alerts</h2>
          <button onClick={onClose} className="text-ink-400 hover:text-ink-200">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-ink-300 mb-1">Full Name</label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-ink-500" />
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
                className="w-full rounded-lg border border-ink-700 bg-ink-850 py-2 pl-10 pr-3 text-sm text-ink-100 placeholder-ink-500 focus:border-sky-500 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-ink-300 mb-1">Phone Number</label>
            <div className="relative">
              <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-ink-500" />
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98765 43210"
                className="w-full rounded-lg border border-ink-700 bg-ink-850 py-2 pl-10 pr-3 text-sm text-ink-100 placeholder-ink-500 focus:border-sky-500 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-ink-300 mb-1">Region to Monitor</label>
            <div className="relative">
              <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-ink-500" />
              <select
                value={regionId}
                onChange={(e) => setRegionId(e.target.value)}
                className="w-full rounded-lg border border-ink-700 bg-ink-850 py-2 pl-10 pr-3 text-sm text-ink-100 focus:border-sky-500 focus:outline-none"
              >
                {regions.map((r) => (
                  <option key={r.id} value={r.id}>{r.name} — {r.district}, {r.state}</option>
                ))}
              </select>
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
              className="rounded-lg bg-sky-500 px-4 py-2 text-sm font-medium text-white hover:bg-sky-600 disabled:opacity-50"
            >
              {saving ? 'Registering...' : 'Register'}
            </button>
          </div>
        </form>

        <p className="mt-4 text-xs text-ink-400">
          You will receive SMS alerts when SkyWatch detects a flood, landslide, or fire risk in your
          selected region. Works on basic phones with no internet required.
        </p>
      </div>
    </div>
  )
}
