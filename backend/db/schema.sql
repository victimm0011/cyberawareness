-- CyberAwareness Portal — tam PostgreSQL sxemi
-- Yeni qurulum üçün: psql -U postgres -d cyberawareness -f schema.sql

CREATE TABLE IF NOT EXISTS companies (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name       TEXT NOT NULL,
  slug       TEXT UNIQUE NOT NULL,
  is_active  BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS admins (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email         TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  full_name     TEXT NOT NULL,
  role          TEXT NOT NULL DEFAULT 'admin' CHECK (role IN ('superadmin','admin')),
  company_id    UUID REFERENCES companies(id) ON DELETE SET NULL,
  is_active     BOOLEAN NOT NULL DEFAULT true,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  last_login    TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS modules (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title           TEXT NOT NULL,
  description     TEXT,
  type            TEXT NOT NULL CHECK (type IN ('video','quiz','game','slide')),
  order_index     INTEGER NOT NULL DEFAULT 0,
  is_active       BOOLEAN NOT NULL DEFAULT true,
  video_url       TEXT,
  video_min_watch INTEGER NOT NULL DEFAULT 80,
  game_html       TEXT,
  slide_content   TEXT,
  pass_score      INTEGER NOT NULL DEFAULT 70,
  xp_reward       INTEGER NOT NULL DEFAULT 100,
  created_by      UUID REFERENCES admins(id) ON DELETE SET NULL,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS questions (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  module_id     UUID NOT NULL REFERENCES modules(id) ON DELETE CASCADE,
  text          TEXT NOT NULL,
  options       JSONB NOT NULL DEFAULT '[]',
  correct_index INTEGER NOT NULL,
  explanation   TEXT,
  order_index   INTEGER NOT NULL DEFAULT 0
);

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

CREATE TABLE IF NOT EXISTS campaign_modules (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  campaign_id UUID NOT NULL REFERENCES campaigns(id) ON DELETE CASCADE,
  module_id   UUID NOT NULL REFERENCES modules(id) ON DELETE CASCADE,
  order_index INTEGER NOT NULL DEFAULT 0,
  UNIQUE(campaign_id, module_id)
);

CREATE TABLE IF NOT EXISTS participants (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name      TEXT NOT NULL,
  company_id     UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  campaign_id    UUID REFERENCES campaigns(id) ON DELETE SET NULL,
  session_token  TEXT UNIQUE NOT NULL,
  total_xp       INTEGER NOT NULL DEFAULT 0,
  started_at     TIMESTAMPTZ NOT NULL DEFAULT now(),
  completed_at   TIMESTAMPTZ,
  last_active    TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS progress (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  participant_id UUID NOT NULL REFERENCES participants(id) ON DELETE CASCADE,
  module_id      UUID NOT NULL REFERENCES modules(id) ON DELETE CASCADE,
  status         TEXT NOT NULL DEFAULT 'in_progress' CHECK (status IN ('completed','failed','in_progress')),
  score          INTEGER,
  xp_earned      INTEGER NOT NULL DEFAULT 0,
  attempts       INTEGER NOT NULL DEFAULT 0,
  started_at     TIMESTAMPTZ NOT NULL DEFAULT now(),
  completed_at   TIMESTAMPTZ,
  UNIQUE(participant_id, module_id)
);

CREATE TABLE IF NOT EXISTS badges (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name           TEXT NOT NULL,
  description    TEXT,
  icon           TEXT NOT NULL,
  condition_type TEXT NOT NULL CHECK (condition_type IN ('modules_completed','perfect_quiz','first_try')),
  threshold      INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS participant_badges (
  participant_id UUID NOT NULL REFERENCES participants(id) ON DELETE CASCADE,
  badge_id       UUID NOT NULL REFERENCES badges(id) ON DELETE CASCADE,
  earned_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (participant_id, badge_id)
);

CREATE TABLE IF NOT EXISTS certificates (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  participant_id   UUID NOT NULL REFERENCES participants(id) ON DELETE CASCADE,
  cert_number      TEXT UNIQUE NOT NULL,
  participant_name TEXT NOT NULL,
  company_name     TEXT NOT NULL,
  course_title     TEXT NOT NULL,
  issued_at        TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Indexes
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

-- Permissions
GRANT ALL ON ALL TABLES IN SCHEMA public TO cyberuser;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO cyberuser;
GRANT ALL ON SCHEMA public TO cyberuser;

-- Seed data
INSERT INTO companies (name, slug) VALUES
  ('RTH', 'rth'),
  ('TƏBİB', 'tabib'),
  ('İTS', 'its')
ON CONFLICT (slug) DO NOTHING;

INSERT INTO badges (name, description, icon, condition_type, threshold) VALUES
  ('İlk Addım',      'İlk modulunu tamamladın!',     '🚀', 'modules_completed', 1),
  ('Yarı Yol',       'Modulların yarısını bitirdin',  '⭐', 'modules_completed', 3),
  ('Cyber Qəhrəman', 'Bütün modulları tamamladın!',   '🏆', 'modules_completed', 99),
  ('Mükəmməl',       'Quiz-i 100% ilə keçdin',        '💎', 'perfect_quiz',      1),
  ('Sürətli',        'İlk cəhddə keçdin',             '⚡', 'first_try',         1)
ON CONFLICT DO NOTHING;
