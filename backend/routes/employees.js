import { Router } from 'express';
import multer from 'multer';
import * as XLSX from 'xlsx';
import { query } from '../db/pool.js';
import { requireAdmin } from '../middleware/auth.js';

const router  = Router();
const upload  = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024 } });

// Əməkdaşları siyahıla
router.get('/', requireAdmin, async (req, res) => {
  try {
    const companyId = req.admin.role === 'superadmin'
      ? (req.query.company_id || null)
      : req.admin.company_id;

    const params = companyId ? [companyId] : [];
    const where  = companyId ? 'WHERE e.company_id = $1' : '';

    const { rows } = await query(
      `SELECT e.*, c.name AS company_name,
        (SELECT json_agg(json_build_object('id', g.id, 'name', g.name))
         FROM group_employees ge
         JOIN employee_groups g ON g.id = ge.group_id
         WHERE ge.employee_id = e.id) AS groups
       FROM employees e
       LEFT JOIN companies c ON c.id = e.company_id
       ${where}
       ORDER BY e.full_name`,
      params
    );
    res.json(rows);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// Əməkdaş yarat
router.post('/', requireAdmin, async (req, res) => {
  try {
    const { full_name, position, email } = req.body;
    const companyId = req.admin.role === 'superadmin'
      ? req.body.company_id
      : req.admin.company_id;

    if (!full_name?.trim() || !email?.trim() || !companyId)
      return res.status(400).json({ error: 'Ad soyad, email və şirkət vacibdir' });

    const { rows: [emp] } = await query(
      `INSERT INTO employees (full_name, position, email, company_id)
       VALUES ($1, $2, $3, $4) RETURNING *`,
      [full_name.trim(), position?.trim() || null, email.toLowerCase().trim(), companyId]
    );
    res.json(emp);
  } catch (e) {
    if (e.code === '23505') return res.status(409).json({ error: 'Bu email bu şirkətdə artıq mövcuddur' });
    res.status(500).json({ error: e.message });
  }
});

// Əməkdaşı yenilə
router.patch('/:id', requireAdmin, async (req, res) => {
  try {
    const { full_name, position, email, is_active } = req.body;

    const { rows: [emp] } = await query(
      `UPDATE employees
         SET full_name=$1, position=$2, email=$3, is_active=$4
       WHERE id=$5 RETURNING *`,
      [full_name.trim(), position?.trim() || null, email.toLowerCase().trim(), is_active ?? true, req.params.id]
    );
    if (!emp) return res.status(404).json({ error: 'Əməkdaş tapılmadı' });
    res.json(emp);
  } catch (e) {
    if (e.code === '23505') return res.status(409).json({ error: 'Bu email bu şirkətdə artıq mövcuddur' });
    res.status(500).json({ error: e.message });
  }
});

// Excel şablon yüklə
router.get('/import-template', requireAdmin, (req, res) => {
  const wb = XLSX.utils.book_new();
  const ws = XLSX.utils.aoa_to_sheet([
    ['Ad Soyad', 'E-poçt', 'Vəzifə', 'Şöbə'],
    ['Əli Əliyev', 'eli@example.az', 'Mühasib', 'Maliyyə'],
    ['Leyla Hüseynova', 'leyla@example.az', 'Mühəndis', 'IT'],
  ]);
  ws['!cols'] = [{ wch: 25 }, { wch: 30 }, { wch: 20 }, { wch: 20 }];
  XLSX.utils.book_append_sheet(wb, ws, 'Əməkdaşlar');
  const buf = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });
  res.setHeader('Content-Disposition', 'attachment; filename="employee_template.xlsx"');
  res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  res.send(buf);
});

// Excel toplu idxal
router.post('/import', requireAdmin, upload.single('file'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'Fayl tapılmadı' });

    const companyId = req.admin.role === 'superadmin'
      ? req.body.company_id || null
      : req.admin.company_id;
    if (!companyId) return res.status(400).json({ error: 'Şirkət seçilməyib' });

    const wb   = XLSX.read(req.file.buffer, { type: 'buffer' });
    const ws   = wb.Sheets[wb.SheetNames[0]];
    const rows = XLSX.utils.sheet_to_json(ws, { defval: '' });

    const COL_NAME     = ['Ad Soyad', 'ad soyad', 'full_name', 'name', 'Ad', 'ad'];
    const COL_EMAIL    = ['E-poçt', 'e-poçt', 'email', 'Email', 'e_poct'];
    const COL_POSITION = ['Vəzifə', 'vəzifə', 'position', 'Vəzife', 'vəzife'];
    const COL_DEPT     = ['Şöbə', 'şöbə', 'department', 'Department', 'Sobe'];

    const find = (row, keys) => {
      for (const k of keys) if (row[k] !== undefined) return String(row[k]).trim();
      return '';
    };

    let added = 0, skipped = 0;
    const skippedEmails = [];

    for (const row of rows) {
      const full_name = find(row, COL_NAME);
      const email     = find(row, COL_EMAIL).toLowerCase();
      const position  = find(row, COL_POSITION) || find(row, COL_DEPT) || null;

      if (!full_name || !email || !email.includes('@')) { skipped++; continue; }

      try {
        await query(
          `INSERT INTO employees (full_name, email, position, company_id)
           VALUES ($1, $2, $3, $4)`,
          [full_name, email, position || null, companyId]
        );
        added++;
      } catch (e) {
        if (e.code === '23505') { skipped++; skippedEmails.push(email); }
        else throw e;
      }
    }

    res.json({ added, skipped, skippedEmails, total: rows.length });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// Əməkdaşı sil
router.delete('/:id', requireAdmin, async (req, res) => {
  try {
    await query('DELETE FROM employees WHERE id=$1', [req.params.id]);
    res.json({ ok: true });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

export default router;
