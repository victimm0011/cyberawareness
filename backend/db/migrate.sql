-- CyberAwareness Migration: missing tables + missing columns
-- Run as postgres superuser on cyberawareness database

-- 1. admins → company_id sütununu əlavə et
ALTER TABLE admins ADD COLUMN IF NOT EXISTS company_id UUID REFERENCES companies(id) ON DELETE SET NULL;

-- 2. campaigns cədvəlini yarat (starts_at, ends_at, company_id ilə düzgün)
CREATE TABLE IF NOT EXISTS campaigns (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title        TEXT NOT NULL,
  description  TEXT,
  access_token TEXT UNIQUE NOT NULL,
  is_active    BOOLEAN NOT NULL DEFAULT true,
  starts_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  ends_at      TIMESTAMPTZ NOT NULL DEFAULT (now() + INTERVAL '30 days'),
  company_id   UUID REFERENCES companies(id) ON DELETE CASCADE,
  created_by   UUID REFERENCES admins(id) ON DELETE SET NULL,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 3. participants → campaign_id sütununu əlavə et
ALTER TABLE participants ADD COLUMN IF NOT EXISTS campaign_id UUID REFERENCES campaigns(id) ON DELETE SET NULL;

-- 4. campaign_modules cədvəlini yarat
CREATE TABLE IF NOT EXISTS campaign_modules (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  campaign_id UUID NOT NULL REFERENCES campaigns(id) ON DELETE CASCADE,
  module_id   UUID NOT NULL REFERENCES modules(id) ON DELETE CASCADE,
  order_index INTEGER NOT NULL DEFAULT 0,
  UNIQUE(campaign_id, module_id)
);

-- 5. certificates cədvəlini yarat
CREATE TABLE IF NOT EXISTS certificates (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  participant_id   UUID NOT NULL REFERENCES participants(id) ON DELETE CASCADE,
  cert_number      TEXT UNIQUE NOT NULL,
  participant_name TEXT NOT NULL,
  company_name     TEXT NOT NULL,
  course_title     TEXT NOT NULL,
  issued_at        TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 6. Performance üçün index-lər
CREATE INDEX IF NOT EXISTS idx_admins_company_id        ON admins(company_id);
CREATE INDEX IF NOT EXISTS idx_campaigns_company_id     ON campaigns(company_id);
CREATE INDEX IF NOT EXISTS idx_campaigns_access_token   ON campaigns(access_token);
CREATE INDEX IF NOT EXISTS idx_participants_campaign_id ON participants(campaign_id);
CREATE INDEX IF NOT EXISTS idx_participants_company_id  ON participants(company_id);
CREATE INDEX IF NOT EXISTS idx_participants_session     ON participants(session_token);
CREATE INDEX IF NOT EXISTS idx_progress_participant_id  ON progress(participant_id);
CREATE INDEX IF NOT EXISTS idx_progress_module_id       ON progress(module_id);
CREATE INDEX IF NOT EXISTS idx_campaign_modules_camp_id ON campaign_modules(campaign_id);
CREATE INDEX IF NOT EXISTS idx_certificates_part_id     ON certificates(participant_id);

-- 7. cyberuser-ə bütün cədvəllərə icazə ver
GRANT ALL ON ALL TABLES IN SCHEMA public TO cyberuser;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO cyberuser;
GRANT ALL ON SCHEMA public TO cyberuser;
