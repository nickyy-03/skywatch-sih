/*
# SkyWatch — Disaster Prediction & Response Schema

1. Purpose
   SkyWatch ingests satellite imagery for regions of interest, runs AI-based
   hazard detection (flood / landslide / fire), produces a risk score, and
   pushes geo-targeted alerts to disaster-management authorities and registered
   citizens. This is a single-tenant demo prototype (no auth) so all policies
   allow anon + authenticated CRUD.

2. New Tables
   - `regions`              — user-defined areas of interest (AOIs) with center + radius
   - `imagery_acquisitions` — log of satellite image fetches per region
   - `hazard_detections`    — AI model results per acquisition (flood/landslide/fire)
   - `risk_assessments`     — latest risk score per region
   - `alerts`               — dispatched warnings to authorities/citizens
   - `subscribers`          — registered citizens who want SMS alerts

3. Security
   - RLS enabled on every table.
   - All tables allow anon + authenticated CRUD (single-tenant demo, no sign-in).
*/

-- ===================================================== REGIONS
CREATE TABLE IF NOT EXISTS regions (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name         text NOT NULL,
  state        text NOT NULL,
  district     text NOT NULL,
  lat          double precision NOT NULL,
  lng          double precision NOT NULL,
  radius_km    integer NOT NULL DEFAULT 50,
  hazard_types text[] NOT NULL DEFAULT ARRAY['flood','landslide','fire']::text[],
  created_at   timestamptz DEFAULT now()
);

ALTER TABLE regions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_select_regions" ON regions;
CREATE POLICY "anon_select_regions" ON regions FOR SELECT
  TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "anon_insert_regions" ON regions;
CREATE POLICY "anon_insert_regions" ON regions FOR INSERT
  TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "anon_update_regions" ON regions;
CREATE POLICY "anon_update_regions" ON regions FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "anon_delete_regions" ON regions;
CREATE POLICY "anon_delete_regions" ON regions FOR DELETE
  TO anon, authenticated USING (true);

-- ============================================= IMAGERY ACQUISITIONS
CREATE TABLE IF NOT EXISTS imagery_acquisitions (
  id               uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  region_id        uuid NOT NULL REFERENCES regions(id) ON DELETE CASCADE,
  source           text NOT NULL DEFAULT 'Sentinel-2',
  acquisition_date timestamptz NOT NULL,
  cloud_cover_pct  double precision DEFAULT 0,
  status           text NOT NULL DEFAULT 'processed',
  created_at       timestamptz DEFAULT now()
);

ALTER TABLE imagery_acquisitions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_select_imagery" ON imagery_acquisitions;
CREATE POLICY "anon_select_imagery" ON imagery_acquisitions FOR SELECT
  TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "anon_insert_imagery" ON imagery_acquisitions;
CREATE POLICY "anon_insert_imagery" ON imagery_acquisitions FOR INSERT
  TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "anon_update_imagery" ON imagery_acquisitions;
CREATE POLICY "anon_update_imagery" ON imagery_acquisitions FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "anon_delete_imagery" ON imagery_acquisitions;
CREATE POLICY "anon_delete_imagery" ON imagery_acquisitions FOR DELETE
  TO anon, authenticated USING (true);

-- ============================================= HAZARD DETECTIONS
CREATE TABLE IF NOT EXISTS hazard_detections (
  id                  uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  region_id           uuid NOT NULL REFERENCES regions(id) ON DELETE CASCADE,
  acquisition_id     uuid REFERENCES imagery_acquisitions(id) ON DELETE SET NULL,
  hazard_type         text NOT NULL CHECK (hazard_type IN ('flood','landslide','fire')),
  severity            text NOT NULL CHECK (severity IN ('low','moderate','high','severe')),
  confidence          double precision NOT NULL DEFAULT 0.8,
  affected_area_sqkm double precision DEFAULT 0,
  centroid_lat        double precision,
  centroid_lng        double precision,
  description         text,
  detected_at         timestamptz DEFAULT now()
);

ALTER TABLE hazard_detections ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_select_hazards" ON hazard_detections;
CREATE POLICY "anon_select_hazards" ON hazard_detections FOR SELECT
  TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "anon_insert_hazards" ON hazard_detections;
CREATE POLICY "anon_insert_hazards" ON hazard_detections FOR INSERT
  TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "anon_update_hazards" ON hazard_detections;
CREATE POLICY "anon_update_hazards" ON hazard_detections FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "anon_delete_hazards" ON hazard_detections;
CREATE POLICY "anon_delete_hazards" ON hazard_detections FOR DELETE
  TO anon, authenticated USING (true);

-- ============================================= RISK ASSESSMENTS
CREATE TABLE IF NOT EXISTS risk_assessments (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  region_id       uuid NOT NULL REFERENCES regions(id) ON DELETE CASCADE,
  risk_score      integer NOT NULL CHECK (risk_score >= 0 AND risk_score <= 100),
  risk_level      text NOT NULL CHECK (risk_level IN ('low','moderate','high','severe')),
  rainfall_mm     double precision DEFAULT 0,
  slope_angle_deg double precision DEFAULT 0,
  factors         jsonb DEFAULT '{}'::jsonb,
  updated_at      timestamptz DEFAULT now()
);

ALTER TABLE risk_assessments ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_select_risk" ON risk_assessments;
CREATE POLICY "anon_select_risk" ON risk_assessments FOR SELECT
  TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "anon_insert_risk" ON risk_assessments;
CREATE POLICY "anon_insert_risk" ON risk_assessments FOR INSERT
  TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "anon_update_risk" ON risk_assessments;
CREATE POLICY "anon_update_risk" ON risk_assessments FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "anon_delete_risk" ON risk_assessments;
CREATE POLICY "anon_delete_risk" ON risk_assessments FOR DELETE
  TO anon, authenticated USING (true);

-- ============================================= ALERTS
CREATE TABLE IF NOT EXISTS alerts (
  id               uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  region_id        uuid NOT NULL REFERENCES regions(id) ON DELETE CASCADE,
  hazard_type      text NOT NULL,
  severity         text NOT NULL,
  message          text NOT NULL,
  channels         text[] NOT NULL DEFAULT ARRAY['sms','dashboard']::text[],
  recipients_count integer DEFAULT 0,
  status           text NOT NULL DEFAULT 'sent' CHECK (status IN ('pending','sent','failed')),
  dispatched_at    timestamptz DEFAULT now()
);

ALTER TABLE alerts ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_select_alerts" ON alerts;
CREATE POLICY "anon_select_alerts" ON alerts FOR SELECT
  TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "anon_insert_alerts" ON alerts;
CREATE POLICY "anon_insert_alerts" ON alerts FOR INSERT
  TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "anon_update_alerts" ON alerts;
CREATE POLICY "anon_update_alerts" ON alerts FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "anon_delete_alerts" ON alerts;
CREATE POLICY "anon_delete_alerts" ON alerts FOR DELETE
  TO anon, authenticated USING (true);

-- ============================================= SUBSCRIBERS (citizens)
CREATE TABLE IF NOT EXISTS subscribers (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name       text NOT NULL,
  phone      text NOT NULL,
  region_id  uuid NOT NULL REFERENCES regions(id) ON DELETE CASCADE,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE subscribers ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_select_subscribers" ON subscribers;
CREATE POLICY "anon_select_subscribers" ON subscribers FOR SELECT
  TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "anon_insert_subscribers" ON subscribers;
CREATE POLICY "anon_insert_subscribers" ON subscribers FOR INSERT
  TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "anon_update_subscribers" ON subscribers;
CREATE POLICY "anon_update_subscribers" ON subscribers FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "anon_delete_subscribers" ON subscribers;
CREATE POLICY "anon_delete_subscribers" ON subscribers FOR DELETE
  TO anon, authenticated USING (true);

-- ============================================= INDEXES
CREATE INDEX IF NOT EXISTS idx_imagery_region ON imagery_acquisitions(region_id);
CREATE INDEX IF NOT EXISTS idx_hazards_region ON hazard_detections(region_id);
CREATE INDEX IF NOT EXISTS idx_risk_region ON risk_assessments(region_id);
CREATE INDEX IF NOT EXISTS idx_alerts_region ON alerts(region_id);
CREATE INDEX IF NOT EXISTS idx_subscribers_region ON subscribers(region_id);
