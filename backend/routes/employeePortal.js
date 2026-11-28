import { Router } from 'express';
import { query } from '../db/pool.js';
import jwt from 'jsonwebtoken';

const router = Router();
const JWT_SECRET = process.env.JWT_SECRET || 'cyberawareness-secret';

function requireEmployee(req, res, next) {
  const auth = req.headers.authorization;
  if (!auth?.startsWith('Bearer '))
    return res.status(401).json({ error: 'Token yoxdur' });
  try {
    const decoded = jwt.verify(auth.split(' ')[1], JWT_SECRET);
    if (decoded.type !== 'employee_portal')
      return res.status(401).json({ error: 'Etibarsız token növü' });
    req.employee = decoded;
    next();
  } catch {
    return res.status(401).json({ error: 'Token etibarsızdır' });
  }
}

// POST /api/employee-portal/login — email ilə giriş (parol tələb olunmur)
router.post('/login', async (req, res) => {
  try {
    const { email, company_slug } = req.body;
    if (!email?.trim() || !company_slug?.trim())
      return res.status(400).json({ error: 'Email və şirkət tələb olunur' });

    const { rows: [company] } = await query(
      'SELECT id, name, slug FROM companies WHERE slug = $1 AND is_active = true',
      [company_slug.toLowerCase().trim()]
    );
    if (!company) return res.status(404).json({ error: 'Şirkət tapılmadı' });

    const { rows: [employee] } = await query(
      `SELECT id, full_name, email, position, company_id
       FROM employees
       WHERE email = $1 AND company_id = $2 AND is_active = true`,
      [email.toLowerCase().trim(), company.id]
    );
    if (!employee) return res.status(404).json({ error: 'Bu email ilə əməkdaş tapılmadı' });

    const token = jwt.sign(
      {
        employee_id: employee.id,
        company_id:  company.id,
        email:       employee.email,
        type:        'employee_portal',
      },
      JWT_SECRET,
      { expiresIn: '8h' }
    );

    res.json({
      token,
      employee: {
        id:        employee.id,
        full_name: employee.full_name,
        email:     employee.email,
        position:  employee.position,
      },
      company: {
        id:   company.id,
        name: company.name,
        slug: company.slug,
      },
    });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// GET /api/employee-portal/me — əməkdaşın bütün təlim tarixçəsi
router.get('/me', requireEmployee, async (req, res) => {
  try {
    const { employee_id, company_id } = req.employee;

    const { rows: [employee] } = await query(
      `SELECT e.id, e.full_name, e.email, e.position,
              c.name as company_name, c.slug as company_slug
       FROM employees e
       JOIN companies c ON c.id = e.company_id
       WHERE e.id = $1`,
      [employee_id]
    );
    if (!employee) return res.status(404).json({ error: 'Əməkdaş tapılmadı' });

    // İştirakçıları tap: campaign_invites VƏ ya email üzrə
    const { rows: participants } = await query(
      `SELECT DISTINCT p.id, p.total_xp, p.started_at, p.completed_at, p.campaign_id,
              ca.title as campaign_title
       FROM participants p
       LEFT JOIN campaign_invites ci ON ci.participant_id = p.id
       LEFT JOIN campaigns ca ON ca.id = p.campaign_id
       WHERE (ci.employee_id = $1 OR p.email = $2)
         AND p.company_id = $3
       ORDER BY p.started_at DESC`,
      [employee_id, employee.email, company_id]
    );

    const participantIds = participants.map(p => p.id);
    let allProgress = [];
    let allCertificates = [];
    let totalXp = 0;

    if (participantIds.length > 0) {
      const { rows: progress } = await query(
        `SELECT pr.module_id, pr.status, pr.score, pr.xp_earned, pr.attempts,
                pr.completed_at, pr.participant_id,
                m.title as module_title, m.type as module_type,
                m.description as module_description, m.xp_reward
         FROM progress pr
         JOIN modules m ON m.id = pr.module_id
         WHERE pr.participant_id = ANY($1::uuid[])
         ORDER BY pr.completed_at DESC NULLS LAST`,
        [participantIds]
      );

      // Modul üzrə ən yaxşı nəticəni saxla
      const moduleMap = new Map();
      for (const p of progress) {
        const existing = moduleMap.get(p.module_id);
        if (
          !existing ||
          (p.status === 'completed' && existing.status !== 'completed') ||
          (p.status === existing.status && (p.score || 0) > (existing.score || 0))
        ) {
          moduleMap.set(p.module_id, p);
        }
      }

      allProgress = Array.from(moduleMap.values()).sort((a, b) => {
        if (a.status === 'completed' && b.status !== 'completed') return -1;
        if (b.status === 'completed' && a.status !== 'completed') return 1;
        return (new Date(b.completed_at || 0)) - (new Date(a.completed_at || 0));
      });

      const { rows: certs } = await query(
        `SELECT * FROM certificates WHERE participant_id = ANY($1::uuid[]) ORDER BY issued_at DESC`,
        [participantIds]
      );
      allCertificates = certs;
      totalXp = participants.reduce((sum, p) => sum + (p.total_xp || 0), 0);
    }

    res.json({
      employee,
      progress: allProgress,
      certificates: allCertificates,
      total_xp: totalXp,
    });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

export default router;
