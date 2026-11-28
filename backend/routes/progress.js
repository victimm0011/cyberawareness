import { Router } from 'express';
import crypto from 'crypto';
import { query } from '../db/pool.js';

const router = Router();

router.post('/complete', async (req, res) => {
  try {
    const { session_token, module_id, score } = req.body;
    const { rows: [participant] } = await query(
      'SELECT * FROM participants WHERE session_token=$1', [session_token]
    );
    if (!participant) return res.status(404).json({ error: 'Session tapılmadı' });

    const { rows: [mod] } = await query('SELECT * FROM modules WHERE id=$1', [module_id]);
    if (!mod) return res.status(404).json({ error: 'Modul tapılmadı' });

    // Game: score > 0 olarsa tamamlandı. Video/Slide: həmişə tamamlandı. Quiz: pass_score ilə müqayisə et
    const passed = mod.type === 'game'
      ? (score !== undefined && score > 0)
      : mod.type === 'video' || mod.type === 'slide'
        ? true
        : (score !== undefined && score >= mod.pass_score);
    const xp_earned = passed ? mod.xp_reward : 0;

    const { rows: [existing] } = await query(
      'SELECT * FROM progress WHERE participant_id=$1 AND module_id=$2',
      [participant.id, module_id]
    );

    if (existing?.status === 'completed')
      return res.json({ already_completed: true, xp_earned: 0, new_badges: [] });

    if (existing) {
      await query(
        `UPDATE progress SET status=$1,score=$2,xp_earned=$3,
         completed_at=$4,attempts=attempts+1
         WHERE participant_id=$5 AND module_id=$6`,
        [passed ? 'completed' : 'failed', score || null, xp_earned,
         passed ? new Date() : null, participant.id, module_id]
      );
    } else {
      await query(
        `INSERT INTO progress
           (participant_id,module_id,status,score,xp_earned,started_at,completed_at,attempts)
         VALUES ($1,$2,$3,$4,$5,now(),$6,1)`,
        [participant.id, module_id, passed ? 'completed' : 'failed',
         score || null, xp_earned, passed ? new Date() : null]
      );
    }

    let total_xp = participant.total_xp;
    if (passed) {
      total_xp += xp_earned;
      await query('UPDATE participants SET total_xp=$1 WHERE id=$2', [total_xp, participant.id]);
    }

    // Yalnız iştirakçının kampaniyasına aid modulları yoxla
    let targetMods;
    if (participant.campaign_id) {
      const { rows } = await query(
        'SELECT module_id AS id FROM campaign_modules WHERE campaign_id=$1',
        [participant.campaign_id]
      );
      targetMods = rows;
    } else {
      const { rows } = await query('SELECT id FROM modules WHERE is_active=true');
      targetMods = rows;
    }

    const { rows: completed } = await query(
      "SELECT module_id FROM progress WHERE participant_id=$1 AND status='completed'",
      [participant.id]
    );
    const completedIds = new Set(completed.map(r => r.module_id));
    const allDone = targetMods.length > 0 && targetMods.every(m => completedIds.has(m.id));
    if (allDone)
      await query(
        'UPDATE participants SET completed_at=now() WHERE id=$1 AND completed_at IS NULL',
        [participant.id]
      );

    const newBadges = await checkBadges(
      participant.id, completed.length + (passed ? 1 : 0), score, passed
    );

    // Bütün modullar tamamlandıqda sertifikat avtomatik ver
    let certificate = null;
    if (allDone) {
      const { rows: [existingCert] } = await query(
        'SELECT * FROM certificates WHERE participant_id=$1 LIMIT 1',
        [participant.id]
      );
      if (existingCert) {
        certificate = existingCert;
      } else {
        const { rows: [company] } = await query('SELECT name FROM companies WHERE id=$1', [participant.company_id]);
        let course_title = 'Kibertəhlükəsizlik Maarifləndirmə Təlimi';
        if (participant.campaign_id) {
          const { rows: [camp] } = await query('SELECT title FROM campaigns WHERE id=$1', [participant.campaign_id]);
          if (camp) course_title = camp.title;
        }
        const cert_number = 'CA-' + new Date().getFullYear() + '-' +
          crypto.randomBytes(3).toString('hex').toUpperCase();
        const { rows: [newCert] } = await query(
          `INSERT INTO certificates (participant_id, cert_number, participant_name, company_name, course_title)
           VALUES ($1,$2,$3,$4,$5) RETURNING *`,
          [participant.id, cert_number, participant.full_name, company?.name || '', course_title]
        );
        certificate = newCert;
      }
    }

    res.json({ passed, xp_earned, total_xp, all_completed: allDone, new_badges: newBadges, certificate });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

async function checkBadges(participantId, completedCount, score, passed) {
  const { rows: allBadges } = await query('SELECT * FROM badges');
  const { rows: existing } = await query(
    'SELECT badge_id FROM participant_badges WHERE participant_id=$1', [participantId]
  );
  const existingIds = new Set(existing.map(b => b.badge_id));
  const newBadges = [];
  for (const badge of allBadges) {
    if (existingIds.has(badge.id)) continue;
    let earn = false;
    if (badge.condition_type === 'modules_completed' && completedCount >= badge.threshold) earn = true;
    if (badge.condition_type === 'perfect_quiz' && score === 100 && passed) earn = true;
    if (badge.condition_type === 'first_try' && passed) earn = true;
    if (earn) {
      await query(
        'INSERT INTO participant_badges (participant_id,badge_id) VALUES ($1,$2) ON CONFLICT DO NOTHING',
        [participantId, badge.id]
      );
      newBadges.push(badge);
    }
  }
  return newBadges;
}

export default router;
