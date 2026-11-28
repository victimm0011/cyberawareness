import { Router } from 'express';
import { query } from '../db/pool.js';
import { requireAdmin } from '../middleware/auth.js';

const router = Router();

// Qrupları siyahıla
router.get('/', requireAdmin, async (req, res) => {
  try {
    const companyId = req.admin.role === 'superadmin'
      ? (req.query.company_id || null)
      : req.admin.company_id;

    const params = companyId ? [companyId] : [];
    const where  = companyId ? 'WHERE g.company_id = $1' : '';

    const { rows } = await query(
      `SELECT g.*,
        (SELECT COUNT(*) FROM group_employees WHERE group_id = g.id)::int AS employee_count,
        (SELECT json_agg(json_build_object(
            'id', e.id, 'full_name', e.full_name,
            'email', e.email, 'position', e.position))
         FROM group_employees ge
         JOIN employees e ON e.id = ge.employee_id
         WHERE ge.group_id = g.id) AS employees
       FROM employee_groups g
       ${where}
       ORDER BY g.name`,
      params
    );
    res.json(rows);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// Qrup yarat
router.post('/', requireAdmin, async (req, res) => {
  try {
    const { name, description } = req.body;
    const companyId = req.admin.role === 'superadmin'
      ? req.body.company_id
      : req.admin.company_id;

    if (!name?.trim() || !companyId)
      return res.status(400).json({ error: 'Qrup adı və şirkət vacibdir' });

    const { rows: [group] } = await query(
      `INSERT INTO employee_groups (name, description, company_id)
       VALUES ($1, $2, $3) RETURNING *`,
      [name.trim(), description?.trim() || null, companyId]
    );
    res.json(group);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// Qrupu yenilə (ad + əməkdaş siyahısı)
router.patch('/:id', requireAdmin, async (req, res) => {
  try {
    const { name, description, employee_ids } = req.body;

    const { rows: [group] } = await query(
      `UPDATE employee_groups SET name=$1, description=$2 WHERE id=$3 RETURNING *`,
      [name.trim(), description?.trim() || null, req.params.id]
    );
    if (!group) return res.status(404).json({ error: 'Qrup tapılmadı' });

    if (employee_ids !== undefined) {
      await query('DELETE FROM group_employees WHERE group_id=$1', [req.params.id]);
      for (const empId of employee_ids) {
        await query(
          `INSERT INTO group_employees (group_id, employee_id) VALUES ($1,$2) ON CONFLICT DO NOTHING`,
          [req.params.id, empId]
        );
      }
    }
    res.json(group);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// Qrupa əməkdaş əlavə et
router.post('/:id/employees', requireAdmin, async (req, res) => {
  try {
    const { employee_id } = req.body;
    await query(
      `INSERT INTO group_employees (group_id, employee_id) VALUES ($1,$2) ON CONFLICT DO NOTHING`,
      [req.params.id, employee_id]
    );
    res.json({ ok: true });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// Qrupdan əməkdaş sil
router.delete('/:id/employees/:employee_id', requireAdmin, async (req, res) => {
  try {
    await query(
      `DELETE FROM group_employees WHERE group_id=$1 AND employee_id=$2`,
      [req.params.id, req.params.employee_id]
    );
    res.json({ ok: true });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// Qrupu sil
router.delete('/:id', requireAdmin, async (req, res) => {
  try {
    await query('DELETE FROM employee_groups WHERE id=$1', [req.params.id]);
    res.json({ ok: true });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

export default router;
