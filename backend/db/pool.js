import pg from 'pg';
const { Pool } = pg;

const pool = new Pool({
  host:     process.env.DB_HOST     || 'localhost',
  port:     parseInt(process.env.DB_PORT || '5432'),
  database: process.env.DB_NAME     || 'cyberawareness',
  user:     process.env.DB_USER     || 'cyberuser',
  password: process.env.DB_PASSWORD || 'cyberpass123',
  max: 20,
  idleTimeoutMillis: 30000,
});

pool.on('connect', (client) => {
  client.query("SET client_encoding = 'UTF8'").catch(console.error);
});

pool.on('error', (err) => {
  console.error('PostgreSQL pool error:', err);
});

export const query = (text, params) => pool.query(text, params);
export default pool;
