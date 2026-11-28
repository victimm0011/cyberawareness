import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { query } from '../db/pool.js';
import { requireAdmin } from '../middleware/auth.js';

const router = Router();

const ALLOWED_ROLES = ['superadmin', 'admin', 'user'];

// superadmin görür hamını, admin yalnız öz şirkətinin istifadəçilərini
router.get('/', requireAdmin, async (req, res) => {
  try {
    let sql, params = [];
    if (req.admin.role === 'superadmin') {
      sql = `SELECT a.id,a.email,a.full_name,a.role,a.company_id,a.is_active,
                    a.created_at,a.last_login,a.permissions, c.name AS company_name
             FROM admins a LEFT JOIN companies c ON c.id=a.company_id
             ORDER BY a.created_at`;
    } else if (req.admin.role === 'admin') {
      sql = `SELECT a.id,a.email,a.full_name,a.role,a.company_id,a.is_active,
                    a.created_at,a.last_login,a.permissions, c.name AS company_name
             FROM admins a LEFT JOIN companies c ON c.id=a.company_id
             WHERE a.company_id=$1
             ORDER BY a.created_at`;
      params = [req.admin.company_id];
    } else {
      return res.status(403).json({ error: 'İcazə yoxdur' });
    }
    const { rows } = await query(sql, params);
    res.json(rows);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.post('/', requireAdmin, async (req, res) => {
  try {
    const { email, full_name, password, role = 'admin', company_id, permissions = [] } = req.body;

    if (!email || !full_name || !password)
      return res.status(400).json({ error: 'Bütün sahələr doldurulmalıdır' });
    if (!ALLOWED_ROLES.includes(role))
      return res.status(400).json({ error: 'Yanlış rol' });

    if (role === 'superadmin' && req.admin.role !== 'superadmin')
      return res.status(403).json({ error: 'SuperAdmin yaratmaq icazəniz yoxdur' });

    if (role !== 'superadmin' && !company_id)
      return res.status(400).json({ error: 'Bu rol üçün şirkət seçilməlidir' });

    if (role === 'superadmin' && company_id)
      return res.status(400).json({ error: 'SuperAdmin şirkətə aid ola bilməz' });

    if (req.admin.role === 'admin' && company_id !== req.admin.company_id)
      return res.status(403).json({ error: 'Yalnız öz şirkətiniz üçün istifadəçi yarada bilərsiniz' });

    // superadmin gets null (unrestricted); admin/user get explicit permissions
    const perms = role === 'superadmin' ? null : (Array.isArray(permissions) ? permissions : null);
    const hash = await bcrypt.hash(password, 10);
    const { rows: [admin] } = await query(
      `INSERT INTO admins (email, full_name, password_hash, role, company_id, permissions)
       VALUES ($1,$2,$3,$4,$5,$6)
       RETURNING id, email, full_name, role, company_id, permissions, created_at`,
      [email.toLowerCase(), full_name, hash, role, company_id || null, perms]
    );
    res.json(admin);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.patch('/:id', requireAdmin, async (req, res) => {
  try {
    const target_id = req.params.id;

    // Hədəf admini tap
    const { rows: [target] } = await query('SELECT * FROM admins WHERE id=$1', [target_id]);
    if (!target) return res.status(404).json({ error: 'İstifadəçi tapılmadı' });

    // Admin yalnız öz şirkətinin non-superadmin istifadəçilərini dəyişə bilər
    if (req.admin.role === 'admin') {
      if (target.company_id !== req.admin.company_id || target.role === 'superadmin')
        return res.status(403).json({ error: 'Bu istifadəçini dəyişmək icazəniz yoxdur' });
    } else if (req.admin.role !== 'superadmin') {
      return res.status(403).json({ error: 'İcazə yoxdur' });
    }

    const { company_id, is_active, full_name, email, role, password, permissions } = req.body;
    const fields = [], values = [];

    if (full_name !== undefined) { fields.push(`full_name=$${values.length+1}`); values.push(full_name); }
    if (email !== undefined) { fields.push(`email=$${values.length+1}`); values.push(email.toLowerCase()); }
    if (role !== undefined) {
      if (role === 'superadmin' && req.admin.role !== 'superadmin')
        return res.status(403).json({ error: 'SuperAdmin rolu təyin etmək icazəniz yoxdur' });
      fields.push(`role=$${values.length+1}`); values.push(role);
    }
    if (company_id !== undefined) { fields.push(`company_id=$${values.length+1}`); values.push(company_id || null); }
    if (is_active !== undefined) { fields.push(`is_active=$${values.length+1}`); values.push(is_active); }
    if (permissions !== undefined) {
      const effectiveRole = role ?? target.role;
      fields.push(`permissions=$${values.length+1}`);
      values.push(effectiveRole === 'superadmin' ? null : (Array.isArray(permissions) ? permissions : null));
    }
    if (password) {
      const hash = await bcrypt.hash(password, 10);
      fields.push(`password_hash=$${values.length+1}`); values.push(hash);
    }
    if (!fields.length) return res.status(400).json({ error: 'Heç bir sahə göndərilməyib' });

    values.push(target_id);
    const { rows: [updated] } = await query(
      `UPDATE admins SET ${fields.join(', ')} WHERE id=$${values.length}
       RETURNING id, email, full_name, role, company_id, is_active, created_at, last_login`,
      values
    );
    res.json(updated);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// Real silmə — superadmin silinə bilməz
router.delete('/:id', requireAdmin, async (req, res) => {
  try {
    const target_id = req.params.id;

    if (target_id === req.admin.id)
      return res.status(400).json({ error: 'Özünüzü silə bilməzsiniz' });

    const { rows: [target] } = await query('SELECT * FROM admins WHERE id=$1', [target_id]);
    if (!target) return res.status(404).json({ error: 'İstifadəçi tapılmadı' });

    // Superadmin yalnız başqa superadmini silə bilər, adi admin isə heç bir superadmini silə bilməz
    if (target.role === 'superadmin' && req.admin.role !== 'superadmin')
      return res.status(403).json({ error: 'SuperAdmin silinə bilməz' });

    // Admin yalnız öz şirkətinin istifadəçilərini silə bilər
    if (req.admin.role === 'admin' && target.company_id !== req.admin.company_id)
      return res.status(403).json({ error: 'Bu istifadəçini silmək icazəniz yoxdur' });

    await query('DELETE FROM admins WHERE id=$1', [target_id]);
    res.json({ ok: true });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

export default router;
