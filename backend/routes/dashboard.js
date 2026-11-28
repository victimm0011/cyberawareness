import { Router } from 'express';
import { query } from '../db/pool.js';
import { requireAdmin } from '../middleware/auth.js';
import * as XLSX from 'xlsx';

const router = Router();

router.get('/overview', requireAdmin, async (req, res) => {
  try {
    const adminCompanyId = req.admin.role === 'superadmin' ? null : req.admin.company_id;
    let { company_id } = req.query;

    if (adminCompanyId && company_id && company_id !== adminCompanyId) {
      return res.status(403).json({ error: 'Bu şirkətin məlumatlarına giriş icazəniz yoxdur' });
    }
    if (adminCompanyId) {
      company_id = adminCompanyId;
    }

    const where  = company_id ? 'WHERE p.company_id=$1' : '';
    const params = company_id ? [company_id] : [];
    const { rows: participants } = await query(
      `SELECT p.id,p.full_name,p.total_xp,p.started_at,p.completed_at,
              p.campaign_id,
              c.name as company_name,c.slug as company_slug,
              camp.title as campaign_title,
              cert.cert_number
       FROM participants p
       JOIN companies c ON c.id=p.company_id
       LEFT JOIN campaigns camp ON camp.id=p.campaign_id
       LEFT JOIN certificates cert ON cert.participant_id=p.id
       ${where ? where + ' AND' : 'WHERE'} (p.campaign_id IS NULL OR camp.id IS NOT NULL)
       ORDER BY p.started_at DESC`, params
    );
    const total     = participants.length;
    const completed = participants.filter(p => p.completed_at).length;
    const countWhere = company_id ? 'WHERE p.company_id=$1' : '';
    const countParams = company_id ? [company_id] : [];
    const { rows: [{ count: certs_count }] } = await query(
      `SELECT COUNT(*) as count
       FROM certificates cert
       LEFT JOIN participants p ON p.id = cert.participant_id
       ${countWhere}`, countParams
    );
    res.json({
      total, completed,
      in_progress: total - completed,
      completion_rate: total > 0 ? Math.round(completed / total * 100) : 0,
      certs_count: parseInt(certs_count) || 0,
      participants
    });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.get('/by-company', requireAdmin, async (req, res) => {
  try {
    const adminCompanyId = req.admin.role === 'superadmin' ? null : req.admin.company_id;
    const where = adminCompanyId ? 'WHERE c.is_active=true AND c.id=$1' : 'WHERE c.is_active=true';
    const params = adminCompanyId ? [adminCompanyId] : [];
    const { rows } = await query(
      `SELECT c.id,c.name,c.slug,
              COUNT(p.id) as total,
              COUNT(CASE WHEN p.completed_at IS NOT NULL THEN 1 END) as completed
       FROM companies c LEFT JOIN participants p ON p.company_id=c.id
       ${where} GROUP BY c.id ORDER BY c.name`, params
    );
    res.json(rows.map(r => {
      const total     = parseInt(r.total)     || 0;
      const completed = parseInt(r.completed) || 0;
      return {
        ...r,
        total,
        completed,
        in_progress: total - completed,
        completion_rate: total > 0 ? Math.round(completed / total * 100) : 0
      };
    }));
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.get('/module-stats', requireAdmin, async (req, res) => {
  try {
    const adminCompanyId = req.admin.role === 'superadmin' ? null : req.admin.company_id;
    const companyJoin = adminCompanyId
      ? 'LEFT JOIN participants p ON p.id=pr.participant_id AND p.company_id=$1'
      : 'LEFT JOIN participants p ON p.id=pr.participant_id';
    const params = adminCompanyId ? [adminCompanyId] : [];
    const { rows } = await query(
      `SELECT m.id,m.title,m.type,m.pass_score,
              COUNT(pr.id) as total_attempts,
              COUNT(CASE WHEN pr.status='completed' THEN 1 END) as completed,
              ROUND(AVG(pr.score)) as avg_score
       FROM modules m
       LEFT JOIN progress pr ON pr.module_id=m.id
       ${companyJoin}
       WHERE m.is_active=true
       GROUP BY m.id ORDER BY m.order_index`, params
    );
    res.json(rows.map(r => {
      const total_attempts = parseInt(r.total_attempts) || 0;
      const completed      = parseInt(r.completed)      || 0;
      return {
        ...r,
        total_attempts,
        completed,
        completion_rate: total_attempts > 0
          ? Math.round(completed / total_attempts * 100) : 0
      };
    }));
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// Completion timeline for charts
router.get('/completion-timeline', requireAdmin, async (req, res) => {
  try {
    const adminCompanyId = req.admin.role === 'superadmin' ? null : req.admin.company_id;
    const where = adminCompanyId ? 'WHERE p.company_id=$1 AND p.completed_at IS NOT NULL' : 'WHERE p.completed_at IS NOT NULL';
    const params = adminCompanyId ? [adminCompanyId] : [];
    const { rows } = await query(
      `SELECT 
         DATE_TRUNC('day', p.completed_at)::date as date,
         COUNT(*) as completed,
         COUNT(DISTINCT p.company_id) as companies
       FROM participants p
       ${where}
       GROUP BY DATE_TRUNC('day', p.completed_at)
       ORDER BY date ASC`, params
    );
    res.json(rows);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// Company comparison
router.get('/company-stats', requireAdmin, async (req, res) => {
  try {
    const adminCompanyId = req.admin.role === 'superadmin' ? null : req.admin.company_id;
    const where = adminCompanyId ? 'WHERE c.id=$1' : '';
    const params = adminCompanyId ? [adminCompanyId] : [];
    const { rows } = await query(
      `SELECT 
         c.id, c.name,
         COUNT(p.id) as total_participants,
         COUNT(CASE WHEN p.completed_at IS NOT NULL THEN 1 END) as completed,
         ROUND(100.0*COUNT(CASE WHEN p.completed_at IS NOT NULL THEN 1 END)/NULLIF(COUNT(p.id),0))::int as completion_rate,
         ROUND(AVG(p.total_xp))::int as avg_xp
       FROM companies c
       LEFT JOIN participants p ON p.company_id=c.id
       ${where}
       GROUP BY c.id, c.name
       ORDER BY c.name`, params
    );
    res.json(rows);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.get('/export', requireAdmin, async (req, res) => {
  try {
    const adminCompanyId = req.admin.role === 'superadmin' ? null : req.admin.company_id;
    let { company_id } = req.query;

    if (adminCompanyId && company_id && company_id !== adminCompanyId) {
      return res.status(403).json({ error: 'Bu şirkətin məlumatlarına giriş icazəniz yoxdur' });
    }
    if (adminCompanyId) {
      company_id = adminCompanyId;
    }

    const where  = company_id ? 'AND p.company_id=$1' : '';
    const params = company_id ? [company_id] : [];
    const { rows: participants } = await query(
      `SELECT p.id,p.full_name,c.name as company,p.total_xp,p.started_at,p.completed_at
       FROM participants p JOIN companies c ON c.id=p.company_id
       WHERE true ${where} ORDER BY c.name,p.full_name`, params
    );
    const { rows: modules } = await query(
      'SELECT id,title FROM modules WHERE is_active=true ORDER BY order_index'
    );
    const { rows: allProgress } = await query(
      `SELECT pr.participant_id,m.title,pr.score,pr.status
       FROM progress pr JOIN modules m ON m.id=pr.module_id
       JOIN participants p ON p.id=pr.participant_id WHERE true ${where}`, params
    );
    const progressMap = {};
    allProgress.forEach(pr => {
      if (!progressMap[pr.participant_id]) progressMap[pr.participant_id] = {};
      progressMap[pr.participant_id][pr.title] = pr.score !== null ? `${pr.score}%` : pr.status;
    });
    const rows2 = participants.map((p, i) => ({
      '№': i + 1,
      'Ad Soyad': p.full_name,
      'Şirkət': p.company,
      'Ümumi XP': p.total_xp,
      'Başlama': p.started_at ? new Date(p.started_at).toLocaleString('az') : '',
      'Tamamlama': p.completed_at ? new Date(p.completed_at).toLocaleString('az') : '—',
      'Status': p.completed_at ? '✓ Tamamlandı' : '⏳ Davam edir',
      ...modules.reduce((acc, m) => {
        acc[m.title] = progressMap[p.id]?.[m.title] || '—';
        return acc;
      }, {})
    }));
    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.json_to_sheet(rows2);
    XLSX.utils.book_append_sheet(wb, ws, 'Nəticələr');
    const buf = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });
    res.setHeader('Content-Disposition', 'attachment; filename="cyberawareness.xlsx"');
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.send(buf);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

export default router;
