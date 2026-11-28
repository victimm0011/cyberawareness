import { Router } from 'express';
import { query } from '../db/pool.js';
import { requireAdmin } from '../middleware/auth.js';
import crypto from 'crypto';

const router = Router();

const MODULES_SUBQUERY = `(SELECT json_agg(json_build_object(
  'id', m.id,'title', m.title,'description', m.description,
  'type', m.type,'order_index', cm.order_index,'video_url', m.video_url,
  'video_min_watch', m.video_min_watch,'slide_content', m.slide_content,
  'pass_score', m.pass_score,'xp_reward', m.xp_reward,'game_html', m.game_html
) ORDER BY cm.order_index)
FROM campaign_modules cm JOIN modules m ON m.id=cm.module_id
WHERE cm.campaign_id=c.id AND m.is_active=true)`;

// ─── PUBLIC: Unikal invite token ilə avtomatik giriş ─────────────────────────
router.get('/invite/:token', async (req, res) => {
  try {
    const { rows: [inv] } = await query(
      `SELECT ci.*, e.full_name, e.email, e.company_id,
              c.id as camp_id, c.title, c.description, c.is_active,
              c.starts_at, c.ends_at, c.access_token,
              co.slug as company_slug, co.name as company_name
       FROM campaign_invites ci
       JOIN employees e  ON e.id  = ci.employee_id
       JOIN campaigns c  ON c.id  = ci.campaign_id
       JOIN companies co ON co.id = e.company_id
       WHERE ci.token = $1`,
      [req.params.token]
    );
    if (!inv) return res.status(404).json({ error: 'Dəvət tapılmadı' });
    if (!inv.is_active) return res.status(403).json({ error: 'Kampaniya aktiv deyil' });
    if (new Date(inv.ends_at) < new Date()) return res.status(403).json({ error: 'Kampaniyanın müddəti bitib' });

    // Kampaniya hələ başlamamışsa — başlama vaxtını qaytar
    if (new Date(inv.starts_at) > new Date()) {
      return res.json({ not_started: true, starts_at: inv.starts_at, title: inv.title });
    }

    // Artıq iştirak edirsə — mövcud sessiyasını qaytar
    if (inv.participant_id) {
      const { rows: [p] } = await query('SELECT * FROM participants WHERE id=$1', [inv.participant_id]);
      if (p) {
        const modules = await query(MODULES_SUBQUERY.replace('c.id', `'${inv.camp_id}'`));
        return res.json({
          session_token: p.session_token,
          company_slug:  inv.company_slug,
          already_joined: true,
        });
      }
    }

    // Yeni iştirakçı yarat
    const session_token = crypto.randomUUID();
    const { rows: [participant] } = await query(
      `INSERT INTO participants (full_name, company_id, campaign_id, session_token, email)
       VALUES ($1,$2,$3,$4,$5) RETURNING *`,
      [inv.full_name, inv.company_id, inv.camp_id, session_token, inv.email]
    );

    // Invite-ı iştirakçıya bağla
    await query('UPDATE campaign_invites SET participant_id=$1 WHERE token=$2', [participant.id, req.params.token]);

    res.json({ session_token, company_slug: inv.company_slug });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ─── PUBLIC: Token ilə kampaniya yoxla (açıq kampaniyalar üçün) ──────────────
router.get('/verify/:token', async (req, res) => {
  try {
    const { rows } = await query(
      `SELECT c.*, ${MODULES_SUBQUERY} as modules, co.name as company_name
       FROM campaigns c
       LEFT JOIN companies co ON co.id=c.company_id
       WHERE c.access_token=$1 AND c.is_active=true
         AND c.starts_at <= now() AND c.ends_at > now()`,
      [req.params.token]
    );
    if (!rows[0]) return res.status(404).json({ error: 'Kampaniya tapılmadı və ya müddəti bitib' });
    res.json(rows[0]);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// Public: Şirkətin aktiv kampaniyasını al
router.get('/active-for-company/:company_id', async (req, res) => {
  try {
    const { rows } = await query(
      `SELECT c.*, ${MODULES_SUBQUERY} as modules
       FROM campaigns c
       WHERE c.company_id=$1 AND c.is_active=true AND c.target_type='all'
         AND c.starts_at <= now() AND c.ends_at > now()
       ORDER BY c.created_at DESC LIMIT 1`,
      [req.params.company_id]
    );
    res.json(rows[0] || null);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ─── ADMIN: Kampaniya siyahısı ────────────────────────────────────────────────
router.get('/', requireAdmin, async (req, res) => {
  try {
    let where = '', params = [];
    if (req.admin.role !== 'superadmin') {
      where = 'WHERE c.company_id = $1';
      params.push(req.admin.company_id);
    }
    const { rows } = await query(
      `SELECT c.*,
              (SELECT COUNT(*) FROM campaign_modules  WHERE campaign_id=c.id)::int as module_count,
              (SELECT COUNT(*) FROM participants       WHERE campaign_id=c.id)::int as participant_count,
              (SELECT COUNT(*) FROM campaign_targets   WHERE campaign_id=c.id)::int as target_count,
              (SELECT COUNT(*) FROM campaign_invites   WHERE campaign_id=c.id)::int as invite_count,
              a.full_name as creator_name,
              co.name as company_name, co.slug as company_slug
       FROM campaigns c
       LEFT JOIN admins    a  ON a.id  = c.created_by
       LEFT JOIN companies co ON co.id = c.company_id
       ${where}
       ORDER BY c.created_at DESC`,
      params
    );
    res.json(rows);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ─── ADMIN: Yeni kampaniya yarat ──────────────────────────────────────────────
router.post('/', requireAdmin, async (req, res) => {
  try {
    const { title, description, starts_at, ends_at, module_ids, company_id,
            target_type = 'all', target_ids = [] } = req.body;

    const access_token    = crypto.randomBytes(8).toString('hex');
    const targetCompanyId = req.admin.role === 'superadmin' ? company_id : req.admin.company_id;

    const { rows: [campaign] } = await query(
      `INSERT INTO campaigns
         (title, description, access_token, starts_at, ends_at, created_by, company_id, target_type)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING *`,
      [
        title, description, access_token,
        starts_at || new Date().toISOString(),
        ends_at   || new Date(Date.now() + 30*24*60*60*1000).toISOString(),
        req.admin.id, targetCompanyId, target_type
      ]
    );

    if (module_ids?.length > 0) {
      for (let i = 0; i < module_ids.length; i++) {
        await query(
          `INSERT INTO campaign_modules (campaign_id, module_id, order_index) VALUES ($1,$2,$3) ON CONFLICT DO NOTHING`,
          [campaign.id, module_ids[i], i]
        );
      }
    }

    if (target_type !== 'all' && target_ids?.length > 0) {
      const tType = target_type === 'groups' ? 'group' : 'employee';
      for (const tid of target_ids) {
        await query(
          `INSERT INTO campaign_targets (campaign_id, target_type, target_id) VALUES ($1,$2,$3)`,
          [campaign.id, tType, tid]
        );
      }
    }

    res.json(campaign);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ─── ADMIN: Kampaniya detayları ───────────────────────────────────────────────
router.get('/:id', requireAdmin, async (req, res) => {
  try {
    const { rows: [campaign] } = await query(
      `SELECT c.*, a.full_name as creator_name
       FROM campaigns c LEFT JOIN admins a ON a.id = c.created_by
       WHERE c.id = $1`,
      [req.params.id]
    );
    if (!campaign) return res.status(404).json({ error: 'Tapılmadı' });

    const { rows: modules } = await query(
      `SELECT m.id, m.title, m.type, cm.order_index
       FROM campaign_modules cm JOIN modules m ON m.id = cm.module_id
       WHERE cm.campaign_id=$1 ORDER BY cm.order_index`,
      [req.params.id]
    );

    const { rows: targets } = await query(
      `SELECT ct.target_type, ct.target_id,
         CASE ct.target_type
           WHEN 'employee' THEN (SELECT full_name FROM employees WHERE id=ct.target_id)
           WHEN 'group'    THEN (SELECT name FROM employee_groups WHERE id=ct.target_id)
         END AS target_name
       FROM campaign_targets ct WHERE ct.campaign_id=$1`,
      [req.params.id]
    );

    res.json({ ...campaign, modules, targets });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ─── ADMIN: Kampaniya yenilə ──────────────────────────────────────────────────
router.patch('/:id', requireAdmin, async (req, res) => {
  try {
    const { title, description, is_active, starts_at, ends_at,
            module_ids, company_id, target_type, target_ids } = req.body;

    const { rows: [prev] } = await query('SELECT * FROM campaigns WHERE id=$1', [req.params.id]);
    if (!prev) return res.status(404).json({ error: 'Tapılmadı' });

    const newTargetType = target_type ?? prev.target_type;

    const { rows: [campaign] } = await query(
      `UPDATE campaigns SET title=$1, description=$2, is_active=$3,
         starts_at=$4, ends_at=$5, company_id=$6, target_type=$7
       WHERE id=$8 RETURNING *`,
      [
        title       ?? prev.title,
        description ?? prev.description,
        is_active   ?? prev.is_active,
        starts_at   ?? prev.starts_at,
        ends_at     ?? prev.ends_at,
        company_id !== undefined ? (company_id || null) : prev.company_id,
        newTargetType,
        req.params.id
      ]
    );

    if (module_ids !== undefined) {
      await query('DELETE FROM campaign_modules WHERE campaign_id=$1', [req.params.id]);
      for (let i = 0; i < module_ids.length; i++) {
        await query(
          `INSERT INTO campaign_modules (campaign_id, module_id, order_index) VALUES ($1,$2,$3)`,
          [req.params.id, module_ids[i], i]
        );
      }
    }

    if (target_ids !== undefined) {
      await query('DELETE FROM campaign_targets WHERE campaign_id=$1', [req.params.id]);
      if (newTargetType !== 'all' && target_ids.length > 0) {
        const tType = newTargetType === 'groups' ? 'group' : 'employee';
        for (const tid of target_ids) {
          await query(
            `INSERT INTO campaign_targets (campaign_id, target_type, target_id) VALUES ($1,$2,$3)`,
            [req.params.id, tType, tid]
          );
        }
      }
    }

    // Hədəf və ya başlama vaxtı dəyişibsə — emails_sent sıfırla ki, scheduler yenidən göndərsin
    if (target_ids !== undefined || (starts_at !== undefined && starts_at !== prev.starts_at)) {
      await query('UPDATE campaigns SET emails_sent=false WHERE id=$1', [req.params.id]);
    }

    res.json(campaign);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ─── ADMIN: Kampaniya sil ─────────────────────────────────────────────────────
router.delete('/:id', requireAdmin, async (req, res) => {
  try {
    const id = req.params.id;
    // Cascade: participants-a bağlı progress, certificate, sonra participants özü
    const { rows: parts } = await query('SELECT id FROM participants WHERE campaign_id=$1', [id]);
    if (parts.length) {
      const pids = parts.map(p => p.id);
      await query(`DELETE FROM certificates  WHERE participant_id = ANY($1::uuid[])`, [pids]);
      await query(`DELETE FROM progress       WHERE participant_id = ANY($1::uuid[])`, [pids]);
      await query(`DELETE FROM participants   WHERE id             = ANY($1::uuid[])`, [pids]);
    }
    await query('DELETE FROM campaign_invites WHERE campaign_id=$1', [id]);
    await query('DELETE FROM campaign_targets WHERE campaign_id=$1', [id]);
    await query('DELETE FROM campaign_modules WHERE campaign_id=$1', [id]);
    await query('DELETE FROM campaigns        WHERE id=$1',          [id]);
    res.json({ ok: true });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ─── PUBLIC: Açıq kampaniyaya qoşul (köhnə üsul — target_type='all' üçün) ───
router.post('/join', async (req, res) => {
  try {
    const { access_token, full_name, company_id } = req.body;
    const { rows: [campaign] } = await query(
      `SELECT * FROM campaigns WHERE access_token=$1 AND is_active=true
         AND starts_at <= now() AND ends_at > now()`,
      [access_token]
    );
    if (!campaign) return res.status(404).json({ error: 'Kampaniya tapılmadı və ya müddəti bitib' });
    if (campaign.target_type !== 'all') return res.status(403).json({ error: 'Bu kampaniya yalnız dəvət ilə açılır' });

    const { rows: [company] } = await query(
      'SELECT id, name, slug FROM companies WHERE id=$1 AND is_active=true', [company_id]
    );
    if (!company) return res.status(404).json({ error: 'Şirkət tapılmadı' });

    const session_token = crypto.randomUUID();
    const { rows: [participant] } = await query(
      `INSERT INTO participants (full_name, company_id, campaign_id, session_token)
       VALUES ($1,$2,$3,$4) RETURNING *`,
      [full_name.trim(), company.id, campaign.id, session_token]
    );
    res.json({
      participant: { ...participant, company_name: company.name, company_slug: company.slug },
      campaign: { id: campaign.id, title: campaign.title },
      session_token,
    });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

export default router;
