import nodemailer from 'nodemailer';

function createTransporter() {
  if (!process.env.GMAIL_USER || !process.env.GMAIL_APP_PASSWORD) return null;
  return nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.GMAIL_USER,
      pass: process.env.GMAIL_APP_PASSWORD,
    },
  });
}

export async function sendCampaignInvite({ to, toName, campaignTitle, campaignDescription, inviteUrl, startsAt }) {
  const transporter = createTransporter();
  if (!transporter) {
    console.warn('[Email] GMAIL_USER və ya GMAIL_APP_PASSWORD .env-də yoxdur');
    return false;
  }

  const startInfo = startsAt
    ? new Date(startsAt).toLocaleString('az-AZ', { dateStyle: 'long', timeStyle: 'short' })
    : null;

  try {
    await transporter.sendMail({
      from: `"CyberAwareness Platform" <${process.env.GMAIL_USER}>`,
      to,
      subject: `Dəvət: "${campaignTitle}" kibertəhlükəsizlik təlimi`,
      html: `<!DOCTYPE html>
<html>
<body style="margin:0;padding:0;background:#0f172a;font-family:Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#0f172a;">
    <tr><td align="center" style="padding:40px 20px;">
      <table width="600" cellpadding="0" cellspacing="0"
        style="background:#1e293b;border-radius:16px;overflow:hidden;max-width:600px;width:100%;">

        <tr><td style="background:linear-gradient(135deg,#4f46e5,#0ea5e9);padding:32px;text-align:center;">
          <div style="font-size:48px;margin-bottom:12px;">🛡️</div>
          <h1 style="color:#ffffff;font-size:22px;margin:0;font-weight:700;">CyberAwareness</h1>
          <p style="color:#bfdbfe;margin:6px 0 0;font-size:13px;">Kibertəhlükəsizlik Platformu</p>
        </td></tr>

        <tr><td style="padding:32px;">
          <h2 style="color:#f1f5f9;font-size:19px;margin:0 0 14px;">Salam, ${toName}!</h2>
          <p style="color:#94a3b8;line-height:1.7;margin:0 0 12px;">
            Sizi <strong style="color:#818cf8">"${campaignTitle}"</strong>
            kibertəhlükəsizlik təliminə dəvət edirik.
          </p>
          ${campaignDescription
            ? `<p style="color:#94a3b8;line-height:1.7;margin:0 0 16px;">${campaignDescription}</p>`
            : ''}
          ${startInfo
            ? `<div style="background:#1e3a5f;border:1px solid #1e40af;border-radius:10px;padding:12px 16px;margin-bottom:24px;">
                 <p style="color:#93c5fd;font-size:13px;margin:0;">📅 Təlim başlama vaxtı: <strong>${startInfo}</strong></p>
               </div>`
            : ''}

          <div style="text-align:center;margin:28px 0;">
            <a href="${inviteUrl}"
              style="background:linear-gradient(135deg,#6366f1,#0ea5e9);color:#ffffff;
                     padding:16px 40px;border-radius:10px;text-decoration:none;
                     font-weight:700;font-size:16px;display:inline-block;">
              Təlimə Başla &rarr;
            </a>
          </div>

          <div style="background:#0f172a;border-radius:10px;padding:14px;margin-bottom:20px;">
            <p style="color:#64748b;font-size:12px;margin:0 0 5px;">Link işləməsə, kopyalayın:</p>
            <a href="${inviteUrl}" style="color:#818cf8;word-break:break-all;font-size:12px;">${inviteUrl}</a>
          </div>

          <div style="background:#1a2e1a;border:1px solid #166534;border-radius:10px;padding:12px 16px;">
            <p style="color:#86efac;font-size:13px;margin:0;line-height:1.6;">
              ✅ Bu link yalnız sizin üçündür. Klikləyib birbaşa təlimə daxil olacaqsınız.
            </p>
          </div>
        </td></tr>

        <tr><td style="border-top:1px solid #334155;padding:16px 32px;text-align:center;">
          <p style="color:#475569;font-size:12px;margin:0;">
            Bu email CyberAwareness platformu tərəfindən avtomatik göndərilib.
          </p>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`,
    });
    return true;
  } catch (err) {
    console.error('[Email] Xəta:', err.message);
    return false;
  }
}
