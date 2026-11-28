import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { query } from '../db/pool.js';
import { signToken, requireAdmin } from '../middleware/auth.js';

const router = Router();

router.post('/setup', async (req, res) => {
  try {
    const { rows } = await query('SELECT COUNT(*) FROM admins WHERE is_active=true');
    if (parseInt(rows[0].count) > 0)
      return res.status(403).json({ error: 'Admin artıq mövcuddur' });
    const { email, password, full_name } = req.body;
    if (!email || !password || !full_name)
      return res.status(400).json({ error: 'Bütün sahələr doldurulmalıdır' });
    const hash = await bcrypt.hash(password, 10);
    const { rows: [admin] } = await query(
      `INSERT INTO admins (email, password_hash, full_name, role)
       VALUES ($1,$2,$3,'superadmin') RETURNING id,email,full_name,role`,
      [email.toLowerCase(), hash, full_name]
    );
    res.json({ token: signToken(admin), admin });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// Admin şifrəsini yeniləmək (özü üçün)
router.post('/change-password', requireAdmin, async (req, res) => {
  try {
    const { current_password, new_password } = req.body;
    if (!current_password || !new_password)
      return res.status(400).json({ error: 'Bütün sahələr doldurulmalıdır' });
    if (new_password.length < 6)
      return res.status(400).json({ error: 'Yeni şifrə minimum 6 simvol olmalıdır' });
    const { rows: [admin] } = await query('SELECT * FROM admins WHERE id=$1', [req.admin.id]);
    if (!(await bcrypt.compare(current_password, admin.password_hash)))
      return res.status(401).json({ error: 'Cari şifrə yanlışdır' });
    const hash = await bcrypt.hash(new_password, 10);
    await query('UPDATE admins SET password_hash=$1 WHERE id=$2', [hash, req.admin.id]);
    res.json({ ok: true });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// Superadmin recovery route: use only when the current superadmin password is lost.
// Secure because it requires a secret reset key from the server environment.
router.post('/reset-superadmin', async (req, res) => {
  try {
    const { email, new_password, reset_key } = req.body;
    const secret = process.env.SUPERADMIN_RESET_KEY;
    if (!secret)
      return res.status(403).json({ error: 'Superadmin sıfırlama aktiv deyil' });
    if (!reset_key || reset_key !== secret)
      return res.status(401).json({ error: 'Yanlış sıfırlama açarı' });
    if (!email || !new_password)
      return res.status(400).json({ error: 'Email və yeni şifrə daxil edilməlidir' });
    if (new_password.length < 6)
      return res.status(400).json({ error: 'Yeni şifrə minimum 6 simvol olmalıdır' });
    const { rows: [admin] } = await query(
      'SELECT id FROM admins WHERE email=$1 AND role=$2 AND is_active=true',
      [email.toLowerCase(), 'superadmin']
    );
    if (!admin)
      return res.status(404).json({ error: 'Superadmin tapılmadı' });
    const hash = await bcrypt.hash(new_password, 10);
    await query('UPDATE admins SET password_hash=$1 WHERE id=$2', [hash, admin.id]);
    res.json({ ok: true });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const { rows } = await query(
      `SELECT a.*, c.slug AS company_slug
       FROM admins a
       LEFT JOIN companies c ON c.id = a.company_id
       WHERE a.email=$1 AND a.is_active=true`,
      [email?.toLowerCase()]
    );
    const admin = rows[0];
    if (!admin || !(await bcrypt.compare(password, admin.password_hash)))
      return res.status(401).json({ error: 'Email və ya şifrə yanlışdır' });
    await query('UPDATE admins SET last_login=now() WHERE id=$1', [admin.id]);
    res.json({
      token: signToken(admin),
      admin: {
        id: admin.id,
        email: admin.email,
        full_name: admin.full_name,
        role: admin.role,
        company_id: admin.company_id,
        company_slug: admin.company_slug || null,
        permissions: admin.permissions ?? null,
      }
    });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.get('/me', requireAdmin, (req, res) => res.json({ admin: req.admin }));

router.get('/admin-exists', async (req, res) => {
  try {
    const { rows } = await query('SELECT COUNT(*) FROM admins WHERE is_active=true');
    res.json({ exists: parseInt(rows[0].count) > 0 });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

export default router;
