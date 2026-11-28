import pg from 'pg';
const { Pool } = pg;
const pool = new Pool({ host:'localhost', port:5432, database:'cyberawareness', user:'cyberuser', password:'cyberpass123' });

try {
  await pool.query(`ALTER TABLE campaigns ADD COLUMN IF NOT EXISTS company_id UUID`);
  console.log('campaigns.company_id OK');

  await pool.end();
  console.log('Migration v3 complete!');
} catch(e) {
  console.error('Error:', e.message);
  process.exit(1);
}
