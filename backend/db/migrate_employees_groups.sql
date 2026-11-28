-- Əməkdaşlar, Qruplar və Kampaniya Hədəfləri üçün migration
-- psql -U cyberuser -d cyberawareness -f migrate_employees_groups.sql

-- Əməkdaşlar cədvəli
CREATE TABLE IF NOT EXISTS employees (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name  TEXT NOT NULL,
  position   TEXT,
  email      TEXT NOT NULL,
  company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  is_active  BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(email, company_id)
);

-- Qruplar cədvəli
CREATE TABLE IF NOT EXISTS employee_groups (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name        TEXT NOT NULL,
  description TEXT,
  company_id  UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Qrup - Əməkdaş bağlantısı
CREATE TABLE IF NOT EXISTS group_employees (
  group_id    UUID NOT NULL REFERENCES employee_groups(id) ON DELETE CASCADE,
  employee_id UUID NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
  PRIMARY KEY (group_id, employee_id)
);

-- Kampaniya hədəfləri (qrup və ya fərdi əməkdaş)
CREATE TABLE IF NOT EXISTS campaign_targets (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  campaign_id UUID NOT NULL REFERENCES campaigns(id) ON DELETE CASCADE,
  target_type TEXT NOT NULL CHECK (target_type IN ('group', 'employee')),
  target_id   UUID NOT NULL
);

-- Kampaniya cədvəlinə hədəf növü əlavə et
ALTER TABLE campaigns ADD COLUMN IF NOT EXISTS target_type TEXT NOT NULL DEFAULT 'all'
  CHECK (target_type IN ('all', 'groups', 'employees'));

-- İştirakçılar cədvəlinə email əlavə et (hədəfli kampaniyalar üçün)
ALTER TABLE participants ADD COLUMN IF NOT EXISTS email TEXT;

-- İndekslər
CREATE INDEX IF NOT EXISTS idx_employees_company_id      ON employees(company_id);
CREATE INDEX IF NOT EXISTS idx_employees_email           ON employees(email);
CREATE INDEX IF NOT EXISTS idx_emp_groups_company        ON employee_groups(company_id);
CREATE INDEX IF NOT EXISTS idx_group_employees_group     ON group_employees(group_id);
CREATE INDEX IF NOT EXISTS idx_group_employees_employee  ON group_employees(employee_id);
CREATE INDEX IF NOT EXISTS idx_campaign_targets_campaign ON campaign_targets(campaign_id);

-- İcazələr
GRANT ALL ON ALL TABLES IN SCHEMA public TO cyberuser;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO cyberuser;
