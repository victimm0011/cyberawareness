import { Router } from 'express';
import crypto from 'crypto';
import nodemailer from 'nodemailer';
import { query } from '../db/pool.js';
import { requireAdmin } from '../middleware/auth.js';

const router = Router();
const BACKEND_URL = process.env.BACKEND_URL || 'http://localhost:3001';

// ── Email transporter ─────────────────────────────────────────────────────────
function createTransporter() {
  if (!process.env.GMAIL_USER || !process.env.GMAIL_APP_PASSWORD) return null;
  return nodemailer.createTransport({
    service: 'gmail',
    auth: { user: process.env.GMAIL_USER, pass: process.env.GMAIL_APP_PASSWORD },
  });
}

// ── Token replacement helper ─────────────────────────────────────────────────
function replaceTokens(text, data) {
  const map = {
    '{{first_name}}': data.first_name || '',
    '{{last_name}}':  data.last_name  || '',
    '{{full_name}}':  data.full_name  || '',
    '{{email}}':      data.email      || '',
    '{{company}}':    data.company    || '',
    '{{position}}':   data.position   || '',
    '{{date}}':       data.date       || new Date().toLocaleDateString('az-AZ'),
    '{{phish_link}}': data.phish_link || '',
  };
  return Object.entries(map).reduce(
    (str, [key, val]) => str.split(key).join(val),
    text
  );
}

// ── TEMPLATES ─────────────────────────────────────────────────────────────────

// GET /api/phishing/templates
router.get('/templates', requireAdmin, async (req, res) => {
  try {
    const companyId = req.admin.role === 'superadmin'
      ? (req.query.company_id || null)
      : req.admin.company_id;

    const { rows } = await query(
      `SELECT t.*, a.full_name AS created_by_name
       FROM phishing_templates t
       LEFT JOIN admins a ON a.id = t.created_by
       WHERE t.is_global = true
         OR t.company_id IS NULL
         OR ($1::uuid IS NULL OR t.company_id = $1::uuid)
       ORDER BY t.created_at DESC`,
      [companyId]
    );
    res.json(rows);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// POST /api/phishing/templates
router.post('/templates', requireAdmin, async (req, res) => {
  try {
    const { title, sender_name, sender_email, subject, body, difficulty, category } = req.body;
    if (!title?.trim() || !subject?.trim() || !body?.trim())
      return res.status(400).json({ error: 'Başlıq, mövzu və mətn vacibdir' });

    const companyId = req.admin.role === 'superadmin' ? null : req.admin.company_id;
    const is_global = req.admin.role === 'superadmin' ? true : false;

    const { rows: [tpl] } = await query(
      `INSERT INTO phishing_templates
         (title, sender_name, sender_email, subject, body, difficulty, category, is_global, company_id, created_by)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) RETURNING *`,
      [
        title.trim(),
        sender_name?.trim() || 'IT Xidməti',
        sender_email?.trim() || 'noreply@example.com',
        subject.trim(),
        body.trim(),
        difficulty || 'medium',
        category   || 'credential',
        is_global,
        companyId,
        req.admin.id,
      ]
    );
    res.json(tpl);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// PATCH /api/phishing/templates/:id
router.patch('/templates/:id', requireAdmin, async (req, res) => {
  try {
    const { title, sender_name, sender_email, subject, body, difficulty, category } = req.body;
    const { rows: [tpl] } = await query(
      `UPDATE phishing_templates
         SET title=$1, sender_name=$2, sender_email=$3, subject=$4, body=$5, difficulty=$6, category=$7
       WHERE id=$8 RETURNING *`,
      [
        title?.trim(), sender_name?.trim(), sender_email?.trim(),
        subject?.trim(), body?.trim(), difficulty, category, req.params.id,
      ]
    );
    if (!tpl) return res.status(404).json({ error: 'Template tapılmadı' });
    res.json(tpl);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// DELETE /api/phishing/templates/:id
router.delete('/templates/:id', requireAdmin, async (req, res) => {
  try {
    await query('DELETE FROM phishing_templates WHERE id=$1', [req.params.id]);
    res.json({ ok: true });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ── LANDING PAGES ─────────────────────────────────────────────────────────────

// GET /api/phishing/landing-pages
router.get('/landing-pages', requireAdmin, async (req, res) => {
  try {
    const companyId = req.admin.role === 'superadmin'
      ? (req.query.company_id || null)
      : req.admin.company_id;

    const { rows } = await query(
      `SELECT lp.*, a.full_name AS created_by_name
       FROM phishing_landing_pages lp
       LEFT JOIN admins a ON a.id = lp.created_by
       WHERE lp.is_global = true
         OR lp.company_id IS NULL
         OR ($1::uuid IS NULL OR lp.company_id = $1::uuid)
       ORDER BY lp.created_at DESC`,
      [companyId]
    );
    res.json(rows);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// POST /api/phishing/landing-pages
router.post('/landing-pages', requireAdmin, async (req, res) => {
  try {
    const { title, html_content, redirect_url } = req.body;
    if (!title?.trim() || !html_content?.trim())
      return res.status(400).json({ error: 'Başlıq və HTML məzmun vacibdir' });

    const companyId = req.admin.role === 'superadmin' ? null : req.admin.company_id;
    const is_global = req.admin.role === 'superadmin' ? true : false;

    const { rows: [lp] } = await query(
      `INSERT INTO phishing_landing_pages
         (title, html_content, redirect_url, is_global, company_id, created_by)
       VALUES ($1,$2,$3,$4,$5,$6) RETURNING *`,
      [title.trim(), html_content.trim(), redirect_url || '', is_global, companyId, req.admin.id]
    );
    res.json(lp);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// PATCH /api/phishing/landing-pages/:id
router.patch('/landing-pages/:id', requireAdmin, async (req, res) => {
  try {
    const { title, html_content, redirect_url } = req.body;
    const { rows: [lp] } = await query(
      `UPDATE phishing_landing_pages
         SET title=$1, html_content=$2, redirect_url=$3
       WHERE id=$4 RETURNING *`,
      [title?.trim(), html_content?.trim(), redirect_url || '', req.params.id]
    );
    if (!lp) return res.status(404).json({ error: 'Landing page tapılmadı' });
    res.json(lp);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// DELETE /api/phishing/landing-pages/:id
router.delete('/landing-pages/:id', requireAdmin, async (req, res) => {
  try {
    await query('DELETE FROM phishing_landing_pages WHERE id=$1', [req.params.id]);
    res.json({ ok: true });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ── CAMPAIGNS ─────────────────────────────────────────────────────────────────

// GET /api/phishing/campaigns
router.get('/campaigns', requireAdmin, async (req, res) => {
  try {
    const companyId = req.admin.role === 'superadmin'
      ? (req.query.company_id || null)
      : req.admin.company_id;

    const params = companyId ? [companyId] : [];
    const where  = companyId ? 'WHERE pc.company_id = $1' : '';

    const { rows } = await query(
      `SELECT pc.*,
         t.title  AS template_title,
         lp.title AS landing_page_title,
         (SELECT COUNT(*) FROM phishing_results pr WHERE pr.campaign_id = pc.id)::int         AS sent_count,
         (SELECT COUNT(*) FROM phishing_results pr WHERE pr.campaign_id = pc.id AND pr.opened_at IS NOT NULL)::int    AS opened_count,
         (SELECT COUNT(*) FROM phishing_results pr WHERE pr.campaign_id = pc.id AND pr.clicked_at IS NOT NULL)::int   AS clicked_count,
         (SELECT COUNT(*) FROM phishing_results pr WHERE pr.campaign_id = pc.id AND pr.submitted_at IS NOT NULL)::int AS submitted_count
       FROM phishing_campaigns pc
       LEFT JOIN phishing_templates t    ON t.id  = pc.template_id
       LEFT JOIN phishing_landing_pages lp ON lp.id = pc.landing_page_id
       ${where}
       ORDER BY pc.created_at DESC`,
      params
    );
    res.json(rows);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// POST /api/phishing/campaigns
router.post('/campaigns', requireAdmin, async (req, res) => {
  try {
    const { name, description, template_id, landing_page_id, target_type, target_ids } = req.body;
    if (!name?.trim()) return res.status(400).json({ error: 'Kampaniya adı vacibdir' });

    const companyId = req.admin.role === 'superadmin'
      ? (req.body.company_id || null)
      : req.admin.company_id;

    const { rows: [camp] } = await query(
      `INSERT INTO phishing_campaigns
         (name, description, template_id, landing_page_id, target_type, company_id, created_by)
       VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING *`,
      [
        name.trim(), description || '', template_id || null,
        landing_page_id || null, target_type || 'employees', companyId, req.admin.id,
      ]
    );

    // Save targets
    if (Array.isArray(target_ids) && target_ids.length > 0) {
      const tType = (target_type || 'employees') === 'employees' ? 'employee' : 'group';
      for (const tid of target_ids) {
        await query(
          `INSERT INTO phishing_campaign_targets (campaign_id, target_type, target_id) VALUES ($1,$2,$3)`,
          [camp.id, tType, tid]
        );
      }
    }

    res.json(camp);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// PATCH /api/phishing/campaigns/:id
router.patch('/campaigns/:id', requireAdmin, async (req, res) => {
  try {
    const { name, description, template_id, landing_page_id, target_type, status } = req.body;
    const { rows: [camp] } = await query(
      `UPDATE phishing_campaigns
         SET name=$1, description=$2, template_id=$3, landing_page_id=$4, target_type=$5, status=COALESCE($6,status)
       WHERE id=$7 RETURNING *`,
      [name?.trim(), description || '', template_id || null, landing_page_id || null, target_type || 'employees', status || null, req.params.id]
    );
    if (!camp) return res.status(404).json({ error: 'Kampaniya tapılmadı' });
    res.json(camp);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// DELETE /api/phishing/campaigns/:id
router.delete('/campaigns/:id', requireAdmin, async (req, res) => {
  try {
    await query('DELETE FROM phishing_campaigns WHERE id=$1', [req.params.id]);
    res.json({ ok: true });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// POST /api/phishing/campaigns/:id/launch
router.post('/campaigns/:id/launch', requireAdmin, async (req, res) => {
  try {
    const campaignId = req.params.id;

    // Load campaign
    const { rows: [camp] } = await query(
      `SELECT pc.*, t.*, lp.html_content AS lp_html,
         t.id AS template_id, t.sender_name, t.sender_email, t.subject, t.body AS email_body,
         c.name AS company_name
       FROM phishing_campaigns pc
       LEFT JOIN phishing_templates t       ON t.id  = pc.template_id
       LEFT JOIN phishing_landing_pages lp  ON lp.id = pc.landing_page_id
       LEFT JOIN companies c                ON c.id  = pc.company_id
       WHERE pc.id = $1`,
      [campaignId]
    );
    if (!camp) return res.status(404).json({ error: 'Kampaniya tapılmadı' });
    if (camp.status !== 'draft') return res.status(400).json({ error: 'Kampaniya artıq başladılıb' });

    // Resolve employees
    const { rows: targets } = await query(
      `SELECT target_type, target_id FROM phishing_campaign_targets WHERE campaign_id = $1`,
      [campaignId]
    );

    let employees = [];
    const employeeIds = targets.filter(t => t.target_type === 'employee').map(t => t.target_id);
    const groupIds    = targets.filter(t => t.target_type === 'group').map(t => t.target_id);

    if (employeeIds.length > 0) {
      const { rows } = await query(
        `SELECT e.*, c.name AS company_name FROM employees e
         LEFT JOIN companies c ON c.id = e.company_id
         WHERE e.id = ANY($1::uuid[]) AND e.is_active = true`,
        [employeeIds]
      );
      employees.push(...rows);
    }

    if (groupIds.length > 0) {
      const { rows } = await query(
        `SELECT DISTINCT e.*, c.name AS company_name FROM group_employees ge
         JOIN employees e ON e.id = ge.employee_id
         LEFT JOIN companies c ON c.id = e.company_id
         WHERE ge.group_id = ANY($1::uuid[]) AND e.is_active = true`,
        [groupIds]
      );
      // Deduplicate by employee id
      const seen = new Set(employees.map(e => e.id));
      for (const emp of rows) {
        if (!seen.has(emp.id)) { employees.push(emp); seen.add(emp.id); }
      }
    }

    if (employees.length === 0)
      return res.status(400).json({ error: 'Kampaniya üçün aktiv əməkdaş tapılmadı' });

    // Create result rows and send emails
    const transporter = createTransporter();
    let sentCount = 0;
    const today = new Date().toLocaleDateString('az-AZ');

    for (const emp of employees) {
      const token = crypto.randomBytes(16).toString('hex');
      const phishLink = `${BACKEND_URL}/phish/click/${token}`;
      const nameParts = (emp.full_name || '').trim().split(' ');
      const firstName = nameParts[0] || emp.full_name;
      const lastName  = nameParts.slice(1).join(' ') || '';

      // Insert result row
      await query(
        `INSERT INTO phishing_results
           (campaign_id, employee_id, email, full_name, token, sent_at)
         VALUES ($1,$2,$3,$4,$5,NOW())
         ON CONFLICT (token) DO NOTHING`,
        [campaignId, emp.id, emp.email, emp.full_name, token]
      );

      // Build email body with token replacements
      if (camp.email_body && transporter) {
        const tokenData = {
          first_name: firstName,
          last_name:  lastName,
          full_name:  emp.full_name,
          email:      emp.email,
          company:    emp.company_name || camp.company_name || '',
          position:   emp.position || '',
          date:       today,
          phish_link: phishLink,
        };

        let emailHtml = replaceTokens(camp.email_body, tokenData);

        // Inject tracking pixel before </body>
        const pixelTag = `<img src="${BACKEND_URL}/phish/open/${token}" width="1" height="1" style="display:none;position:absolute" alt="" />`;
        if (emailHtml.toLowerCase().includes('</body>')) {
          emailHtml = emailHtml.replace(/<\/body>/i, `${pixelTag}</body>`);
        } else {
          emailHtml += pixelTag;
        }

        try {
          await transporter.sendMail({
            from:    `"${replaceTokens(camp.sender_name || 'IT Xidməti', tokenData)}" <${process.env.GMAIL_USER}>`,
            to:      emp.email,
            subject: replaceTokens(camp.subject || 'Xəbərdarlıq', tokenData),
            html:    emailHtml,
          });
          sentCount++;
        } catch (mailErr) {
          console.error(`[Phishing] Email göndərilmədi (${emp.email}):`, mailErr.message);
        }
      } else {
        sentCount++;
      }
    }

    // Mark campaign as running
    await query(
      `UPDATE phishing_campaigns SET status='running', launched_at=NOW() WHERE id=$1`,
      [campaignId]
    );

    res.json({ ok: true, sent: sentCount, total: employees.length });
  } catch (e) {
    console.error('[Phishing launch]', e);
    res.status(500).json({ error: e.message });
  }
});

// POST /api/phishing/campaigns/:id/stop
router.post('/campaigns/:id/stop', requireAdmin, async (req, res) => {
  try {
    const { rows: [camp] } = await query(
      `UPDATE phishing_campaigns SET status='completed' WHERE id=$1 AND status='running' RETURNING *`,
      [req.params.id]
    );
    if (!camp) return res.status(400).json({ error: 'Kampaniya tapılmadı və ya artıq dayandırılıb' });
    res.json(camp);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// GET /api/phishing/campaigns/:id/results
router.get('/campaigns/:id/results', requireAdmin, async (req, res) => {
  try {
    const { rows } = await query(
      `SELECT pr.*, e.position
       FROM phishing_results pr
       LEFT JOIN employees e ON e.id = pr.employee_id
       WHERE pr.campaign_id = $1
       ORDER BY pr.full_name`,
      [req.params.id]
    );
    res.json(rows);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

export default router;
