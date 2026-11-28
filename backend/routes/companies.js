import { Router } from 'express';
import jwt from 'jsonwebtoken';
import { query } from '../db/pool.js';
import { requireAdmin, requireSuperAdmin } from '../middleware/auth.js';

const router = Router();

router.get('/', async (req, res) => {
  try {
    let sql = 'SELECT id,name,slug,is_active FROM companies WHERE is_active=true ORDER BY name';
    let params = [];
    const auth = req.headers.authorization;
    if (auth?.startsWith('Bearer ')) {
      try {
        const token = auth.split(' ')[1];
        const admin = jwt.verify(token, process.env.JWT_SECRET || 'cyberawareness-secret');
        if (admin.role === 'superadmin') {
          sql = 'SELECT id,name,slug,is_active FROM companies ORDER BY name';
        } else if (admin.role === 'admin') {
          sql = 'SELECT id,name,slug,is_active FROM companies WHERE id=$1 ORDER BY name';
          params = [admin.company_id];
        }
      } catch (error) {
        // ignore invalid token, use public list
      }
    }
    const { rows } = await query(sql, params);
    res.json(rows);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

router.get('/my', requireAdmin, async (req, res) => {
  if (req.admin.role === 'superadmin') {
    return res.status(400).json({ error: 'Superadmin\'ın kendi şirkəti yoxdur' });
  }
  try {
    const { rows: [company] } = await query(
      'SELECT * FROM companies WHERE id=$1',
      [req.admin.company_id]
    );
    if (!company) return res.status(404).json({ error: 'Şirkət tapılmadı' });
    res.json(company);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

router.get('/:slug', async (req, res) => {
  try {
    const auth = req.headers.authorization;
    let admin = null;
    if (auth?.startsWith('Bearer ')) {
      try {
        admin = jwt.verify(auth.split(' ')[1], process.env.JWT_SECRET || 'cyberawareness-secret');
      } catch (error) {
        admin = null;
      }
    }

    const { rows } = await query(
      'SELECT id,name,slug FROM companies WHERE slug=$1 AND is_active=true',
      [req.params.slug]
    );
    const company = rows[0];
    if (!company) return res.status(404).json({ error: 'Şirkət tapılmadı' });
    if (admin?.role === 'admin' && admin.company_id !== company.id) {
      return res.status(403).json({ error: 'Bu şirkətin məlumatlarına giriş icazəniz yoxdur' });
    }
    res.json(company);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

router.post('/', requireSuperAdmin, async (req, res) => {
  try {
    const { name, slug } = req.body;
    const { rows } = await query(
      'INSERT INTO companies (name,slug) VALUES ($1,$2) RETURNING *',
      [name, slug.toLowerCase()]
    );
    res.json(rows[0]);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

router.patch('/:id', requireSuperAdmin, async (req, res) => {
  try {
    const { name, slug, is_active } = req.body;
    const fields = [];
    const values = [];

    if (name !== undefined) {
      fields.push(`name=$${values.length + 1}`);
      values.push(name);
    }
    if (slug !== undefined) {
      fields.push(`slug=$${values.length + 1}`);
      values.push(slug.toLowerCase());
    }
    if (is_active !== undefined) {
      fields.push(`is_active=$${values.length + 1}`);
      values.push(is_active);
    }
    if (fields.length === 0) {
      return res.status(400).json({ error: 'Heç bir sahə göndərilməyib' });
    }

    values.push(req.params.id);
    const { rows } = await query(
      `UPDATE companies SET ${fields.join(', ')} WHERE id=$${values.length} RETURNING *`,
      values
    );
    res.json(rows[0]);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

router.delete('/:id', requireSuperAdmin, async (req, res) => {
  try {
    await query('DELETE FROM companies WHERE id=$1', [req.params.id]);
    res.json({ ok: true });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

export default router;
