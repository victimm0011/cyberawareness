-- Kampaniya silinəndə iştirakçılar da silinsin (SET NULL → CASCADE)
-- Run: $env:PGPASSWORD="Qurban2005!"; & "C:\Program Files\PostgreSQL\18\bin\psql.exe" -U postgres -d cyberawareness -f "backend/db/migrate_cascade_participants.sql"

BEGIN;

-- 1. Köhnə FK-nı sil
ALTER TABLE participants
  DROP CONSTRAINT IF EXISTS participants_campaign_id_fkey;

-- 2. Yeni FK — CASCADE ilə
ALTER TABLE participants
  ADD CONSTRAINT participants_campaign_id_fkey
  FOREIGN KEY (campaign_id)
  REFERENCES campaigns(id)
  ON DELETE CASCADE;

-- 3. Mövcud "yetim" iştirakçıları sil
--    (campaign_id NULL, amma heç vaxt tamamlamamış — test/silinmiş kampaniyadan qalanlar)
DELETE FROM participants
WHERE campaign_id IS NULL
  AND completed_at IS NULL;

COMMIT;
