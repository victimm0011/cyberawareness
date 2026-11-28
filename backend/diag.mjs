import pg from 'pg';
const { Pool } = pg;
const pool = new Pool({ host:'localhost', port:5432, database:'cyberawareness', user:'cyberuser', password:'cyberpass123' });

const { rows: camps } = await pool.query(`
  SELECT c.id, c.title, c.access_token, c.is_active, c.expires_at,
    (SELECT COUNT(*) FROM campaign_modules cm WHERE cm.campaign_id=c.id) as mod_count
  FROM campaigns c ORDER BY c.created_at DESC`);
console.log('\n=== KAMPANİYALAR ===');
camps.forEach(c => console.log(`  ${c.title} | aktiv:${c.is_active} | modullar:${c.mod_count} | biter:${c.expires_at||'yoxdur'} | token:${c.access_token}`));

const { rows: parts } = await pool.query(`
  SELECT p.full_name, p.campaign_id, c.name as company
  FROM participants p JOIN companies c ON c.id=p.company_id
  ORDER BY p.started_at DESC LIMIT 10`);
console.log('\n=== İŞTİRAKÇILAR (son 10) ===');
parts.forEach(p => console.log(`  ${p.full_name} | şirkət:${p.company} | campaign_id:${p.campaign_id||'yoxdur'}`));

await pool.end();
