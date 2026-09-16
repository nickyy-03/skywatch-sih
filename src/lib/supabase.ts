import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: { persistSession: false }
})

export type Region = {
  id: string
  name: string
  state: string
  district: string
  lat: number
  lng: number
  radius_km: number
  hazard_types: string[]
  created_at: string
}

export type ImageryAcquisition = {
  id: string
  region_id: string
  source: string
  acquisition_date: string
  cloud_cover_pct: number | null
  status: string
  created_at: string
}

export type HazardType = 'flood' | 'landslide' | 'fire'
export type Severity = 'low' | 'moderate' | 'high' | 'severe'

export type HazardDetection = {
  id: string
  region_id: string
  acquisition_id: string | null
  hazard_type: HazardType
  severity: Severity
  confidence: number
  affected_area_sqkm: number | null
  centroid_lat: number | null
  centroid_lng: number | null
  description: string | null
  detected_at: string
}

export type RiskLevel = 'low' | 'moderate' | 'high' | 'severe'

export type RiskAssessment = {
  id: string
  region_id: string
  risk_score: number
  risk_level: RiskLevel
  rainfall_mm: number | null
  slope_angle_deg: number | null
  factors: Record<string, unknown>
  updated_at: string
}

export type Alert = {
  id: string
  region_id: string
  hazard_type: string
  severity: Severity
  message: string
  channels: string[]
  recipients_count: number
  status: 'pending' | 'sent' | 'failed'
  dispatched_at: string
}

export type Subscriber = {
  id: string
  name: string
  phone: string
  region_id: string
  created_at: string
}
