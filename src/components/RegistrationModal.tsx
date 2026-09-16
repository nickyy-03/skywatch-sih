import { useState } from 'react'
import { X, Phone, User, MapPin, Waves, Flame, Mountain } from 'lucide-react'
import type { Region } from '../lib/supabase'

export type LocalRegistration = {
  id: string
  name: string
  phone: string
  regionId: string
  hazards: string[]
  createdAt: string
}

type Props = {
  regions: Region[]
  onClose: () => void
  onRegistered: (registration: LocalRegistration) => void
}

const options = [
  { id: 'flood', label: 'Flood', icon: Waves },
  { id: 'fire', label: 'Fire', icon: Flame },
  { id: 'landslide', label: 'Landslide', icon: Mountain },
]

export default function RegistrationModal({ regions, onClose, onRegistered }: Props) {
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [regionId, setRegionId] = useState(regions[0]?.id ?? '')
  const [hazards, setHazards] = useState<string[]>(['flood'])
  const [error, setError] = useState('')

  function toggleHazard(id: string) {
    setHazards((current) => current.includes(id) ? current.filter((h) => h !== id) : [...current, id])
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const cleaned = phone.replace(/\s|-/g, '')
    if (!name.trim() || !cleaned || !regionId || hazards.length === 0) {
      setError('Please complete your name, phone, location and at least one disaster type.')
      return
    }
    if (!/^\+?\d{10,13}$/.test(cleaned)) {
      setError('Enter a valid phone number with 10-13 digits.')
      return
    }
    onRegistered({ id: crypto.randomUUID(), name: name.trim(), phone: cleaned, regionId, hazards, createdAt: new Date().toISOString() })
  }

  return (
    <div className="fixed inset-0 z-[2200] flex items-center justify-center bg-black/60 px-4 backdrop-blur-sm">
      <div className="w-full max-w-lg rounded-2xl border border-ink-700 bg-ink-900 p-6 shadow-2xl">
        <div className="mb-5 flex items-center justify-between">
          <div><h2 className="text-lg font-semibold text-ink-100">Register for Disaster Alerts</h2><p className="mt-1 text-xs text-ink-400">Choose a location and the hazards you want to monitor.</p></div>
          <button onClick={onClose} className="rounded-lg p-2 text-ink-400 hover:bg-ink-800 hover:text-ink-100"><X className="h-5 w-5" /></button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div><label className="mb-1 block text-xs font-medium text-ink-300">Full Name</label><div className="relative"><User className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-500" /><input value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" className="w-full rounded-lg border border-ink-700 bg-ink-850 py-2.5 pl-10 pr-3 text-sm text-ink-100 outline-none focus:border-sky-500" /></div></div>
          <div><label className="mb-1 block text-xs font-medium text-ink-300">Phone Number</label><div className="relative"><Phone className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-500" /><input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+91 98765 43210" className="w-full rounded-lg border border-ink-700 bg-ink-850 py-2.5 pl-10 pr-3 text-sm text-ink-100 outline-none focus:border-sky-500" /></div></div>
          <div><label className="mb-1 block text-xs font-medium text-ink-300">Location to Monitor</label><div className="relative"><MapPin className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-500" /><select value={regionId} onChange={(e) => setRegionId(e.target.value)} className="w-full appearance-none rounded-lg border border-ink-700 bg-ink-850 py-2.5 pl-10 pr-3 text-sm text-ink-100 outline-none focus:border-sky-500"><option value="">Select a location</option>{regions.map((r) => <option key={r.id} value={r.id}>{r.name} — {r.district}, {r.state}</option>)}</select></div></div>
          <div><label className="mb-2 block text-xs font-medium text-ink-300">What do you want to monitor?</label><div className="grid grid-cols-3 gap-2">{options.map(({ id, label, icon: Icon }) => { const active = hazards.includes(id); return <button key={id} type="button" onClick={() => toggleHazard(id)} className={`rounded-xl border p-3 text-center transition ${active ? 'border-sky-500 bg-sky-500/10 text-sky-300' : 'border-ink-700 bg-ink-850 text-ink-400 hover:border-ink-600'}`}><Icon className="mx-auto mb-1 h-5 w-5" /><span className="text-xs font-medium">{label}</span><div className="mt-1 text-[10px]">{active ? 'Selected' : 'Select'}</div></button> })}</div></div>
          {error && <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-300">{error}</div>}
          <div className="flex justify-end gap-2 pt-1"><button type="button" onClick={onClose} className="rounded-lg border border-ink-700 px-4 py-2 text-sm text-ink-300 hover:bg-ink-800">Cancel</button><button type="submit" className="rounded-lg bg-sky-500 px-4 py-2 text-sm font-medium text-white hover:bg-sky-600">Start Monitoring</button></div>
        </form>
      </div>
    </div>
  )
}
