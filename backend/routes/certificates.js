import { Router } from 'express';
import { query } from '../db/pool.js';
import { requireAdmin } from '../middleware/auth.js';
import crypto from 'crypto';

const router = Router();

// Public: sertifikat ver (session_token + tamamlanan modul siyahısı)
router.post('/issue', async (req, res) => {
  try {
    const { session_token, module_ids, course_title: provided_title } = req.body;
    if (!session_token) return res.status(400).json({ error: 'Session token lazımdır' });

    const { rows: [participant] } = await query(
      `SELECT p.*, c.name as company_name
       FROM participants p JOIN companies c ON c.id=p.company_id
       WHERE p.session_token=$1`,
      [session_token]
    );
    if (!participant) return res.status(404).json({ error: 'Session tapılmadı' });

    // Əgər artıq sertifikat varsa, onu qaytar
    const { rows: [existing] } = await query(
      `SELECT * FROM certificates WHERE participant_id=$1 ORDER BY issued_at DESC LIMIT 1`,
      [participant.id]
    );
    if (existing) return res.json(existing);

    // Modulların tamamlandığını yoxla
    if (module_ids && module_ids.length > 0) {
      const { rows: completed } = await query(
        `SELECT module_id FROM progress
         WHERE participant_id=$1 AND status='completed'
           AND module_id = ANY($2::uuid[])`,
        [participant.id, module_ids]
      );
      if (completed.length < module_ids.length) {
        return res.status(400).json({ error: 'Bütün modullar tamamlanmayıb' });
      }
    }

    // Kampaniya adını tap (əgər campaign_id varsa)
    let course_title = provided_title || 'Kibertəhlükəsizlik Maarifləndirmə Təlimi';
    if (participant.campaign_id) {
      const { rows: [camp] } = await query(
        'SELECT title FROM campaigns WHERE id=$1', [participant.campaign_id]
      );
      if (camp) course_title = camp.title;
    }

    const cert_number = 'CA-' + new Date().getFullYear() + '-' +
      crypto.randomBytes(3).toString('hex').toUpperCase();

    const { rows: [cert] } = await query(
      `INSERT INTO certificates
         (participant_id, cert_number, participant_name, company_name, course_title)
       VALUES ($1,$2,$3,$4,$5) RETURNING *`,
      [participant.id, cert_number, participant.full_name, participant.company_name, course_title]
    );

    res.json(cert);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// Public: sertifikatı yoxla
router.get('/verify/:cert_number', async (req, res) => {
  try {
    const { rows: [cert] } = await query(
      `SELECT * FROM certificates WHERE cert_number=$1`,
      [req.params.cert_number]
    );
    if (!cert) return res.status(404).json({ error: 'Sertifikat tapılmadı' });
    res.json(cert);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// Admin: bütün sertifikatlar
router.get('/', requireAdmin, async (req, res) => {
  try {
    const adminCompanyId = req.admin.role === 'superadmin' ? null : req.admin.company_id;
    const where = adminCompanyId ? 'WHERE p.company_id=$1' : '';
    const params = adminCompanyId ? [adminCompanyId] : [];
    const { rows } = await query(
      `SELECT cert.*, co.name as company_from_db
       FROM certificates cert
       LEFT JOIN participants p ON p.id = cert.participant_id
       LEFT JOIN companies co ON co.id = p.company_id
       ${where}
       ORDER BY cert.issued_at DESC`, params
    );
    res.json(rows);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// Admin: sertifikat sayı (dashboard üçün)
router.get('/count', requireAdmin, async (req, res) => {
  try {
    const adminCompanyId = req.admin.role === 'superadmin' ? null : req.admin.company_id;
    const where = adminCompanyId ? 'WHERE p.company_id=$1' : '';
    const params = adminCompanyId ? [adminCompanyId] : [];
    const { rows: [{ count }] } = await query(
      `SELECT COUNT(*) as count
       FROM certificates cert
       LEFT JOIN participants p ON p.id = cert.participant_id
       ${where}`, params
    );
    res.json({ count: parseInt(count) });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

export default router;
