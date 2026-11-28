import pg from 'pg';
const { Pool } = pg;
const pool = new Pool({
  host: 'localhost', port: 5432,
  database: 'cyberawareness',
  user: 'cyberuser', password: 'cyberpass123'
});

try {
  // campaigns tablosunu olustur
  await pool.query(`
    CREATE TABLE IF NOT EXISTS campaigns (
      id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      title        TEXT NOT NULL,
      description  TEXT,
      access_token TEXT UNIQUE NOT NULL,
      is_active    BOOLEAN NOT NULL DEFAULT true,
      expires_at   TIMESTAMPTZ,
      created_by   UUID,
      created_at   TIMESTAMPTZ NOT NULL DEFAULT now()
    )
  `);
  console.log('campaigns OK');

  await pool.query(`
    CREATE TABLE IF NOT EXISTS campaign_modules (
      campaign_id  UUID NOT NULL,
      module_id    UUID NOT NULL,
      order_index  INT  NOT NULL DEFAULT 0,
      PRIMARY KEY (campaign_id, module_id)
    )
  `);
  console.log('campaign_modules OK');

  // participants-e sutunlar elave et (eger yoxdursa)
  try {
    await pool.query('ALTER TABLE participants ADD COLUMN campaign_id UUID');
    console.log('campaign_id column added');
  } catch(e) {
    if (e.message.includes('already exists')) { console.log('campaign_id already exists'); }
    else { console.log('campaign_id error:', e.message); }
  }

  try {
    await pool.query('ALTER TABLE participants ADD COLUMN last_active TIMESTAMPTZ');
    console.log('last_active column added');
  } catch(e) {
    if (e.message.includes('already exists')) { console.log('last_active already exists'); }
    else { console.log('last_active error:', e.message); }
  }

  await pool.end();
  console.log('Migration complete!');
} catch(e) {
  console.error('Error:', e.message);
  process.exit(1);
}
