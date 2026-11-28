-- Employee Portal Migration
-- Ensures campaign_invites table exists and adds any needed indexes
-- Run: $env:PGPASSWORD="Qurban2005!"; & "C:\Program Files\PostgreSQL\18\bin\psql.exe" -U postgres -d cyberawareness -f "backend/db/migrate_employee_portal.sql"

CREATE TABLE IF NOT EXISTS campaign_invites (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  campaign_id    UUID NOT NULL REFERENCES campaigns(id) ON DELETE CASCADE,
  employee_id    UUID NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
  token          TEXT UNIQUE NOT NULL,
  participant_id UUID REFERENCES participants(id) ON DELETE SET NULL,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(campaign_id, employee_id)
);

CREATE INDEX IF NOT EXISTS idx_campaign_invites_token       ON campaign_invites(token);
CREATE INDEX IF NOT EXISTS idx_campaign_invites_employee    ON campaign_invites(employee_id);
CREATE INDEX IF NOT EXISTS idx_campaign_invites_campaign    ON campaign_invites(campaign_id);
CREATE INDEX IF NOT EXISTS idx_campaign_invites_participant ON campaign_invites(participant_id);

GRANT ALL ON ALL TABLES IN SCHEMA public TO cyberuser;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO cyberuser;
