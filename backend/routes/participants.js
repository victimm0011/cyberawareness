import { Router } from 'express';
import { query } from '../db/pool.js';
import crypto from 'crypto';

const router = Router();

router.post('/join', async (req, res) => {
  try {
    const { full_name, company_slug, session_token } = req.body;
    const { rows: [company] } = await query(
      'SELECT id,name,slug FROM companies WHERE slug=$1 AND is_active=true',
      [company_slug]
    );
    if (!company) return res.status(404).json({ error: 'Şirkət tapılmadı' });

    const getActiveCampaign = (companyId) => query(
      `SELECT id, title FROM campaigns
       WHERE company_id=$1 AND is_active=true
         AND starts_at <= now() AND ends_at > now()
       ORDER BY created_at DESC LIMIT 1`,
      [companyId]
    );

    if (session_token) {
      const { rows: [existing] } = await query(
        `SELECT p.*,c.name as company_name,c.slug as company_slug
         FROM participants p JOIN companies c ON c.id=p.company_id
         WHERE p.session_token=$1`,
        [session_token]
      );
      if (existing) {
        // If returning participant has no campaign, assign to active campaign now
        if (!existing.campaign_id) {
          const { rows: [ac] } = await getActiveCampaign(existing.company_id);
          if (ac) {
            await query('UPDATE participants SET campaign_id=$1 WHERE id=$2', [ac.id, existing.id]);
            existing.campaign_id = ac.id;
          }
        }
        return res.json({ participant: existing, returning: true });
      }
    }

    const token = crypto.randomUUID();
    const { rows: [participant] } = await query(
      `INSERT INTO participants (full_name,company_id,session_token)
       VALUES ($1,$2,$3)
       RETURNING *,
         (SELECT name FROM companies WHERE id=$2) as company_name,
         (SELECT slug FROM companies WHERE id=$2) as company_slug`,
      [full_name.trim(), company.id, token]
    );

    // Auto-assign new direct participant to their company's active campaign
    const { rows: [activeCampaign] } = await getActiveCampaign(company.id);
    if (activeCampaign) {
      await query('UPDATE participants SET campaign_id=$1 WHERE id=$2', [activeCampaign.id, participant.id]);
      participant.campaign_id = activeCampaign.id;
    }

    res.json({ participant, returning: false });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

router.get('/session/:token', async (req, res) => {
  try {
    const { rows: [participant] } = await query(
      `SELECT p.*,c.name as company_name,c.slug as company_slug
       FROM participants p JOIN companies c ON c.id=p.company_id
       WHERE p.session_token=$1`,
      [req.params.token]
    );
    if (!participant) return res.status(404).json({ error: 'Session tapılmadı' });
    const { rows: progress } = await query(
      'SELECT * FROM progress WHERE participant_id=$1', [participant.id]
    );
    const { rows: badges } = await query(
      `SELECT pb.*,b.name,b.icon,b.description
       FROM participant_badges pb JOIN badges b ON b.id=pb.badge_id
       WHERE pb.participant_id=$1`,
      [participant.id]
    );

    let campaign_modules = null;
    if (participant.campaign_id) {
      const { rows } = await query(
        `SELECT m.id,m.title,m.description,m.type,m.video_url,
                m.video_min_watch,m.slide_content,m.pass_score,m.xp_reward,m.game_html,
                cm.order_index
         FROM campaign_modules cm
         JOIN modules m ON m.id=cm.module_id
         WHERE cm.campaign_id=$1 AND m.is_active=true
         ORDER BY cm.order_index`,
        [participant.campaign_id]
      );
      campaign_modules = rows;
    }

    res.json({ ...participant, progress, badges, campaign_modules });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

export default router;
