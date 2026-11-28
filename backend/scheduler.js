import cron from 'node-cron';
import { query } from './db/pool.js';
import { sendCampaignInvite } from './services/email.js';
import crypto from 'crypto';

async function getTargetEmployees(campaignId, targetType) {
  if (targetType === 'employees') {
    const { rows } = await query(
      `SELECT e.id, e.full_name, e.email, e.company_id
       FROM campaign_targets ct
       JOIN employees e ON e.id = ct.target_id
       WHERE ct.campaign_id=$1 AND ct.target_type='employee' AND e.is_active=true`,
      [campaignId]
    );
    return rows;
  }
  if (targetType === 'groups') {
    const { rows } = await query(
      `SELECT DISTINCT e.id, e.full_name, e.email, e.company_id
       FROM campaign_targets ct
       JOIN group_employees ge ON ge.group_id = ct.target_id
       JOIN employees e ON e.id = ge.employee_id
       WHERE ct.campaign_id=$1 AND ct.target_type='group' AND e.is_active=true`,
      [campaignId]
    );
    return rows;
  }
  return [];
}

async function sendInvitesForCampaign(campaign) {
  const employees = await getTargetEmployees(campaign.id, campaign.target_type);
  if (!employees.length) return 0;

  const baseUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
  let sent = 0;

  for (const emp of employees) {
    // Mövcud token-i yoxla, yoxdursa yarat
    const existing = await query(
      'SELECT token FROM campaign_invites WHERE campaign_id=$1 AND employee_id=$2',
      [campaign.id, emp.id]
    );
    let token;
    if (existing.rows[0]) {
      token = existing.rows[0].token;
    } else {
      token = crypto.randomBytes(20).toString('hex');
      await query(
        `INSERT INTO campaign_invites (token, campaign_id, employee_id) VALUES ($1,$2,$3)`,
        [token, campaign.id, emp.id]
      );
    }

    const ok = await sendCampaignInvite({
      to:                  emp.email,
      toName:              emp.full_name,
      campaignTitle:       campaign.title,
      campaignDescription: campaign.description,
      inviteUrl:           `${baseUrl}/invite/${token}`,
      startsAt:            null,
    });
    if (ok) sent++;
  }

  // Göndərildi olaraq işarələ
  await query('UPDATE campaigns SET emails_sent=true WHERE id=$1', [campaign.id]);
  console.log(`[Scheduler] "${campaign.title}" — ${sent}/${employees.length} email göndərildi`);
  return sent;
}

export function startScheduler() {
  // Hər dəqiqə yoxla
  cron.schedule('* * * * *', async () => {
    try {
      const { rows: campaigns } = await query(
        `SELECT * FROM campaigns
         WHERE is_active = true
           AND target_type != 'all'
           AND emails_sent = false
           AND starts_at <= now()
           AND ends_at > now()`
      );

      for (const campaign of campaigns) {
        await sendInvitesForCampaign(campaign);
      }
    } catch (err) {
      console.error('[Scheduler] Xəta:', err.message);
    }
  });

  console.log('⏰ Email scheduler başladı — hər dəqiqə yoxlanır');
}
