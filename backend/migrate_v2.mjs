import pg from 'pg';
const { Pool } = pg;
const pool = new Pool({
  host: 'localhost', port: 5432,
  database: 'cyberawareness',
  user: 'cyberuser', password: 'cyberpass123'
});

try {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS certificates (
      id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      participant_id  UUID NOT NULL,
      cert_number     TEXT UNIQUE NOT NULL,
      participant_name TEXT NOT NULL,
      company_name    TEXT NOT NULL,
      course_title    TEXT NOT NULL,
      issued_at       TIMESTAMPTZ NOT NULL DEFAULT now()
    )
  `);
  console.log('certificates OK');
  await pool.end();
  console.log('Migration v2 complete!');
} catch(e) {
  console.error('Error:', e.message);
  process.exit(1);
}
