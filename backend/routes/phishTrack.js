import { Router } from 'express';
import { query } from '../db/pool.js';

const router = Router();
const BACKEND_URL = process.env.BACKEND_URL || 'http://localhost:3001';

// 1x1 transparent GIF buffer
const PIXEL_GIF = Buffer.from(
  'R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7',
  'base64'
);

// GET /phish/open/:token — tracking pixel
router.get('/open/:token', async (req, res) => {
  try {
    const { token } = req.params;
    await query(
      `UPDATE phishing_results
         SET opened_at = COALESCE(opened_at, NOW()),
             ip_address = COALESCE(ip_address, $2),
             user_agent = COALESCE(user_agent, $3)
       WHERE token = $1`,
      [token, req.ip || '', req.headers['user-agent'] || '']
    );
  } catch (e) {
    console.error('[PhishTrack open]', e.message);
  }
  res.set('Content-Type', 'image/gif');
  res.set('Cache-Control', 'no-store, no-cache, must-revalidate, private');
  res.set('Pragma', 'no-cache');
  res.send(PIXEL_GIF);
});

// GET /phish/click/:token — serve landing page
router.get('/click/:token', async (req, res) => {
  try {
    const { token } = req.params;

    // Log click — also mark opened (pixel tracking blocked by most clients)
    await query(
      `UPDATE phishing_results
         SET clicked_at  = COALESCE(clicked_at,  NOW()),
             opened_at   = COALESCE(opened_at,   NOW()),
             ip_address  = COALESCE(ip_address,  $2),
             user_agent  = COALESCE(user_agent,  $3)
       WHERE token = $1`,
      [token, req.ip || '', req.headers['user-agent'] || '']
    );

    // Fetch result + campaign landing page
    const { rows: [result] } = await query(
      `SELECT pr.email, pr.full_name,
         lp.html_content
       FROM phishing_results pr
       JOIN phishing_campaigns pc ON pc.id = pr.campaign_id
       LEFT JOIN phishing_landing_pages lp ON lp.id = pc.landing_page_id
       WHERE pr.token = $1`,
      [token]
    );

    if (!result) {
      return res.status(404).send('<html><body><h2>Səhifə tapılmadı</h2></body></html>');
    }

    let html = result.html_content || defaultLandingHtml();
    const submitUrl = `${BACKEND_URL}/phish/submit/${token}`;

    // Replace tokens in landing page
    html = html
      .split('{{submit_url}}').join(submitUrl)
      .split('{{full_name}}').join(result.full_name || '')
      .split('{{email}}').join(result.email || '');

    res.set('Content-Type', 'text/html; charset=utf-8');
    res.set('Cache-Control', 'no-store');
    res.send(html);
  } catch (e) {
    console.error('[PhishTrack click]', e.message);
    res.status(500).send('<html><body><h2>Xəta baş verdi</h2></body></html>');
  }
});

// POST /phish/submit/:token — capture submitted data
router.post('/submit/:token', async (req, res) => {
  try {
    const { token } = req.params;
    await query(
      `UPDATE phishing_results
         SET submitted_at   = COALESCE(submitted_at, NOW()),
             submitted_data = COALESCE(submitted_data, $2::jsonb),
             ip_address     = COALESCE(ip_address, $3),
             user_agent     = COALESCE(user_agent, $4)
       WHERE token = $1`,
      [
        token,
        JSON.stringify(req.body),
        req.ip || '',
        req.headers['user-agent'] || '',
      ]
    );
  } catch (e) {
    console.error('[PhishTrack submit]', e.message);
  }

  // Return awareness page
  res.set('Content-Type', 'text/html; charset=utf-8');
  res.send(awarenessHtml());
});

function defaultLandingHtml() {
  return `<!DOCTYPE html>
<html lang="az">
<head><meta charset="UTF-8"><title>Daxil olun</title>
<style>body{font-family:Arial,sans-serif;display:flex;align-items:center;justify-content:center;min-height:100vh;background:#f3f4f6;}
.card{background:#fff;padding:40px;border-radius:8px;box-shadow:0 2px 10px rgba(0,0,0,.1);max-width:400px;width:100%;}
h2{margin:0 0 20px;color:#1f2937;}
input{width:100%;padding:10px;border:1px solid #d1d5db;border-radius:4px;margin-bottom:14px;box-sizing:border-box;font-size:14px;}
button{width:100%;padding:11px;background:#4f46e5;color:#fff;border:none;border-radius:4px;font-size:15px;cursor:pointer;font-weight:600;}
</style>
</head>
<body>
<div class="card">
<h2>Daxil olun</h2>
<form method="POST" action="{{submit_url}}">
  <input type="text"     name="username" placeholder="İstifadəçi adı" value="{{email}}" required />
  <input type="password" name="password" placeholder="Şifrə" required />
  <button type="submit">Daxil ol</button>
</form>
</div>
</body>
</html>`;
}

function awarenessHtml() {
  return `<!DOCTYPE html>
<html lang="az">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Kibertəhlükəsizlik Testi</title>
<style>
*{box-sizing:border-box;margin:0;padding:0;}
body{font-family:Arial,sans-serif;background:#fff5f5;min-height:100vh;display:flex;align-items:center;justify-content:center;padding:20px;}
.card{background:#fff;border:2px solid #feb2b2;border-radius:16px;max-width:560px;width:100%;padding:48px 40px;text-align:center;box-shadow:0 4px 20px rgba(229,62,62,.12);}
.icon{font-size:64px;margin-bottom:20px;display:block;}
h1{color:#c53030;font-size:24px;font-weight:800;margin-bottom:14px;}
.box{background:#fefcbf;border:1px solid #f6e05e;border-radius:8px;padding:14px 18px;margin-bottom:24px;color:#744210;font-size:14px;font-weight:600;}
p{color:#4a5568;font-size:14px;line-height:1.8;margin-bottom:16px;}
.tips{background:#f0fff4;border:1px solid #9ae6b4;border-radius:10px;padding:20px;text-align:left;margin:20px 0;}
.tips h3{color:#276749;font-size:14px;font-weight:700;margin-bottom:12px;}
.tips li{color:#2f855a;font-size:13px;line-height:2;list-style:none;}
.tips li::before{content:"✅ ";}
.badge{display:inline-block;background:#c53030;color:#fff;padding:10px 28px;border-radius:50px;font-size:13px;font-weight:700;margin-top:8px;}
</style>
</head>
<body>
<div class="card">
  <span class="icon">🎣</span>
  <h1>Bu bir Phishing Simulyasiyası idi!</h1>
  <div class="box">Narahat olmayın — bu CyberAwareness kibertəhlükəsizlik testidir.</div>
  <p>Siz az qala real bir phishing hücumunun qurbanı ola bilərdiniz. Heç bir real məlumatınız saxlanılmayıb — bu yalnız maarifləndirmə məqsədi daşıyır.</p>
  <div class="tips">
    <h3>Phishing emaillərindən qorunmaq üçün:</h3>
    <ul>
      <li>Göndərici email ünvanını həmişə yoxlayın</li>
      <li>Şübhəli linkin üzərinə siçanı aparın (klikləmədən)</li>
      <li>Heç vaxt emaildən şifrə daxil etməyin</li>
      <li>Şübhəli emaili IT departamentinə bildirin</li>
      <li>Çox faktorlu autentifikasiya (MFA) istifadə edin</li>
    </ul>
  </div>
  <span class="badge">🛡️ CyberAwareness Platform</span>
</div>
</body>
</html>`;
}

export default router;
