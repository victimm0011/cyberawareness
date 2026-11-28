-- Bu faylı pgAdmin 4-də postgres user ilə işlədin
-- Və ya: psql -U postgres -d cyberawareness -f run_as_postgres.sql

ALTER TABLE campaigns ADD COLUMN IF NOT EXISTS target_type TEXT NOT NULL DEFAULT 'all'
  CHECK (target_type IN ('all', 'groups', 'employees'));

ALTER TABLE participants ADD COLUMN IF NOT EXISTS email TEXT;

GRANT ALL ON ALL TABLES IN SCHEMA public TO cyberuser;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO cyberuser;
