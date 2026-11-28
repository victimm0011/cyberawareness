import pg from 'pg';
const { Pool } = pg;
const pool = new Pool({ host:'localhost', port:5432, database:'cyberawareness', user:'postgres', password:'Qurban2005!' });

try {
  // Update campaigns table: replace expires_at with starts_at and ends_at
  await pool.query(`ALTER TABLE campaigns DROP COLUMN IF EXISTS expires_at`);
  await pool.query(`ALTER TABLE campaigns ADD COLUMN IF NOT EXISTS starts_at TIMESTAMPTZ NOT NULL DEFAULT now()`);
  await pool.query(`ALTER TABLE campaigns ADD COLUMN IF NOT EXISTS ends_at TIMESTAMPTZ NOT NULL DEFAULT (now() + interval '30 days')`);

  // Add company_id to admins table
  await pool.query(`ALTER TABLE admins ADD COLUMN IF NOT EXISTS company_id UUID REFERENCES companies(id)`);
  await pool.query(`ALTER TABLE admins ADD CONSTRAINT admin_company_check CHECK (
    (role = 'superadmin' AND company_id IS NULL) OR
    (role = 'admin' AND company_id IS NOT NULL)
  )`);

  // Add indexes
  await pool.query(`CREATE INDEX IF NOT EXISTS idx_campaigns_active ON campaigns(is_active, starts_at, ends_at)`);
  await pool.query(`CREATE INDEX IF NOT EXISTS idx_admins_company ON admins(company_id, role)`);

  await pool.end();
  console.log('Migration v4 complete!');
} catch(e) {
  console.error('Error:', e.message);
  process.exit(1);
}