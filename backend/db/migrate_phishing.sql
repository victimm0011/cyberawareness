-- Phishing Simulation Module — DB Migration
-- Run: $env:PGPASSWORD="Qurban2005!"; & "C:\Program Files\PostgreSQL\18\bin\psql.exe" -U postgres -d cyberawareness -f "backend/db/migrate_phishing.sql"

-- ── Tables ────────────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS phishing_templates (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title        TEXT NOT NULL,
  sender_name  TEXT NOT NULL DEFAULT 'IT Xidməti',
  sender_email TEXT NOT NULL DEFAULT 'noreply@example.com',
  subject      TEXT NOT NULL,
  body         TEXT NOT NULL,
  difficulty   TEXT NOT NULL DEFAULT 'medium' CHECK (difficulty IN ('easy','medium','hard')),
  category     TEXT NOT NULL DEFAULT 'credential' CHECK (category IN ('credential','link','attachment')),
  is_global    BOOLEAN DEFAULT true,
  company_id   UUID REFERENCES companies(id) ON DELETE CASCADE,
  created_by   UUID REFERENCES admins(id) ON DELETE SET NULL,
  created_at   TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS phishing_landing_pages (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title        TEXT NOT NULL,
  html_content TEXT NOT NULL,
  redirect_url TEXT DEFAULT '',
  is_global    BOOLEAN DEFAULT true,
  company_id   UUID REFERENCES companies(id) ON DELETE CASCADE,
  created_by   UUID REFERENCES admins(id) ON DELETE SET NULL,
  created_at   TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS phishing_campaigns (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name            TEXT NOT NULL,
  description     TEXT DEFAULT '',
  template_id     UUID REFERENCES phishing_templates(id) ON DELETE SET NULL,
  landing_page_id UUID REFERENCES phishing_landing_pages(id) ON DELETE SET NULL,
  target_type     TEXT NOT NULL DEFAULT 'employees' CHECK (target_type IN ('employees','groups')),
  status          TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','running','completed')),
  launched_at     TIMESTAMPTZ,
  company_id      UUID REFERENCES companies(id) ON DELETE CASCADE,
  created_by      UUID REFERENCES admins(id) ON DELETE SET NULL,
  created_at      TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS phishing_campaign_targets (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  campaign_id UUID NOT NULL REFERENCES phishing_campaigns(id) ON DELETE CASCADE,
  target_type TEXT NOT NULL CHECK (target_type IN ('employee','group')),
  target_id   UUID NOT NULL
);

CREATE TABLE IF NOT EXISTS phishing_results (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  campaign_id    UUID NOT NULL REFERENCES phishing_campaigns(id) ON DELETE CASCADE,
  employee_id    UUID REFERENCES employees(id) ON DELETE SET NULL,
  email          TEXT NOT NULL,
  full_name      TEXT NOT NULL,
  token          TEXT UNIQUE NOT NULL,
  sent_at        TIMESTAMPTZ,
  opened_at      TIMESTAMPTZ,
  clicked_at     TIMESTAMPTZ,
  submitted_at   TIMESTAMPTZ,
  submitted_data JSONB,
  ip_address     TEXT,
  user_agent     TEXT
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_phishing_results_campaign ON phishing_results(campaign_id);
CREATE INDEX IF NOT EXISTS idx_phishing_results_token    ON phishing_results(token);
CREATE INDEX IF NOT EXISTS idx_phishing_campaigns_co     ON phishing_campaigns(company_id);
CREATE INDEX IF NOT EXISTS idx_phishing_templates_co     ON phishing_templates(company_id);

-- Permissions
GRANT ALL ON ALL TABLES IN SCHEMA public TO cyberuser;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO cyberuser;

-- ── Seed: Email Templates ─────────────────────────────────────────────────────

INSERT INTO phishing_templates (title, sender_name, sender_email, subject, body, difficulty, category, is_global)
VALUES (
  'IT: Şifrə vaxtı bitir',
  'IT Xidməti',
  'it-support@company.az',
  '[TƏCİLİ] Şifrəniz 24 saat içində sona çatır',
  '<!DOCTYPE html>
<html lang="az">
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#f0f2f5;font-family:Segoe UI,Arial,sans-serif;">
<table width="100%" cellpadding="0" cellspacing="0" style="background:#f0f2f5;">
<tr><td align="center" style="padding:40px 20px;">
<table width="520" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:8px;overflow:hidden;box-shadow:0 2px 12px rgba(0,0,0,.12);max-width:520px;width:100%;">
  <!-- Header -->
  <tr><td style="background:#0078d4;padding:28px 36px;">
    <table><tr>
      <td style="width:40px;vertical-align:middle;">
        <img src="https://i.imgur.com/placeholder.png" width="32" height="32" style="border-radius:4px;background:#fff;" alt="" />
      </td>
      <td style="padding-left:12px;vertical-align:middle;">
        <span style="color:#ffffff;font-size:18px;font-weight:700;letter-spacing:.3px;">Microsoft</span>
      </td>
    </tr></table>
  </td></tr>
  <!-- Body -->
  <tr><td style="padding:36px;">
    <h1 style="color:#1a1a1a;font-size:20px;margin:0 0 18px;font-weight:600;">Hörmətli {{first_name}},</h1>
    <p style="color:#444;font-size:15px;line-height:1.6;margin:0 0 16px;">
      Şirkətin IT Xidməti tərəfindən sizə bildiririk ki, <strong>hesabınızın şifrəsi növbəti <span style="color:#d32f2f;">24 saat</span> ərzində sona çatacaq.</strong>
    </p>
    <p style="color:#444;font-size:15px;line-height:1.6;margin:0 0 24px;">
      Hesabınıza fasiləsiz daxil olmağa davam etmək üçün aşağıdakı düymə vasitəsilə şifrənizi <strong>dərhal</strong> yeniləyin.
    </p>
    <!-- Warning Box -->
    <div style="background:#fff8e1;border-left:4px solid #f9a825;border-radius:4px;padding:14px 18px;margin-bottom:28px;">
      <p style="margin:0;color:#7b5800;font-size:13px;line-height:1.5;">
        ⚠️ Bu tələbi yerinə yetirməsəniz, hesabınız avtomatik olaraq <strong>bloklanacaq</strong> və sistemə giriş mümkün olmayacaq.
      </p>
    </div>
    <!-- CTA Button -->
    <div style="text-align:center;margin:28px 0;">
      <a href="{{phish_link}}"
         style="background:#0078d4;color:#ffffff;padding:14px 36px;border-radius:4px;
                text-decoration:none;font-weight:600;font-size:15px;display:inline-block;
                letter-spacing:.3px;">
        Şifrəni Yenilə
      </a>
    </div>
    <p style="color:#888;font-size:13px;line-height:1.6;margin:0 0 8px;">
      Düymə işləməsə, bu linki kopyalayıb brauzerə yapışdırın:<br>
      <a href="{{phish_link}}" style="color:#0078d4;word-break:break-all;">{{phish_link}}</a>
    </p>
  </td></tr>
  <!-- Footer -->
  <tr><td style="background:#f5f5f5;padding:16px 36px;border-top:1px solid #e0e0e0;">
    <p style="color:#888;font-size:12px;margin:0;line-height:1.5;">
      Bu email {{company}} şirkətinin IT Xidməti tərəfindən göndərilib.<br>
      Şifrə ilə bağlı problem yaşayırsınızsa, birbaşa IT dəstəyinə müraciət edin.
    </p>
  </td></tr>
</table>
</td></tr>
</table>
</body>
</html>',
  'medium',
  'credential',
  true
);

INSERT INTO phishing_templates (title, sender_name, sender_email, subject, body, difficulty, category, is_global)
VALUES (
  'HR: Maaş sistemi yeniləməsi',
  'İnsan Resursları',
  'hr@company.az',
  'Maaş yeniləməsi — məlumatlarınızı təsdiqləyin',
  '<!DOCTYPE html>
<html lang="az">
<head><meta charset="UTF-8"></head>
<body style="margin:0;padding:0;background:#f4f7f4;font-family:Arial,sans-serif;">
<table width="100%" cellpadding="0" cellspacing="0" style="background:#f4f7f4;">
<tr><td align="center" style="padding:40px 20px;">
<table width="520" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:10px;overflow:hidden;box-shadow:0 2px 10px rgba(0,0,0,.1);max-width:520px;width:100%;">
  <!-- Header -->
  <tr><td style="background:linear-gradient(135deg,#2e7d32,#43a047);padding:30px 36px;">
    <h1 style="color:#ffffff;font-size:20px;margin:0;font-weight:700;">İnsan Resursları Departamenti</h1>
    <p style="color:#c8e6c9;font-size:13px;margin:6px 0 0;">{{company}}</p>
  </td></tr>
  <!-- Body -->
  <tr><td style="padding:36px;">
    <p style="color:#1a1a1a;font-size:16px;font-weight:600;margin:0 0 16px;">Hörmətli {{full_name}},</p>
    <p style="color:#444;font-size:14px;line-height:1.7;margin:0 0 16px;">
      Şirkətimizin maaş sisteminin texniki yeniləməsi tamamlandı. Yeni sistemdə <strong>{{position}}</strong> vəzifəsi üzrə maaş ödənişlərinin düzgün aparılması üçün bank məlumatlarınızın təsdiq edilməsi tələb olunur.
    </p>
    <div style="background:#e8f5e9;border:1px solid #a5d6a7;border-radius:8px;padding:18px;margin-bottom:24px;">
      <p style="margin:0 0 8px;color:#1b5e20;font-size:14px;font-weight:600;">📋 Tələb olunan məlumatlar:</p>
      <ul style="margin:0;padding-left:20px;color:#444;font-size:13px;line-height:1.8;">
        <li>IBAN nömrənizin təsdiqi</li>
        <li>Şəxsiyyət vəsiqəsi məlumatları</li>
        <li>Əlaqə telefon nömrəsi</li>
      </ul>
    </div>
    <p style="color:#d32f2f;font-size:13px;font-weight:600;margin:0 0 20px;">
      ⏰ Son tarix: 2 iş günü ərzində təsdiq etməsəniz, bu aydankı maaş ödənişiniz gecikə bilər.
    </p>
    <div style="text-align:center;margin:24px 0;">
      <a href="{{phish_link}}"
         style="background:#2e7d32;color:#ffffff;padding:14px 40px;border-radius:6px;
                text-decoration:none;font-weight:700;font-size:14px;display:inline-block;">
        Məlumatları Təsdiqlə →
      </a>
    </div>
  </td></tr>
  <tr><td style="background:#f1f8e9;padding:16px 36px;border-top:1px solid #dcedc8;">
    <p style="color:#777;font-size:12px;margin:0;">{{company}} — İnsan Resursları Departamenti | Bu email avtomatik göndərilib.</p>
  </td></tr>
</table>
</td></tr>
</table>
</body>
</html>',
  'easy',
  'credential',
  true
);

INSERT INTO phishing_templates (title, sender_name, sender_email, subject, body, difficulty, category, is_global)
VALUES (
  'DHL: Bağlama çatdırılması',
  'DHL Express',
  'noreply@dhl-delivery.az',
  'Bağlamanız gözləyir — çatdırılma ünvanını təsdiq edin',
  '<!DOCTYPE html>
<html lang="az">
<head><meta charset="UTF-8"></head>
<body style="margin:0;padding:0;background:#f5f5f5;font-family:Arial,sans-serif;">
<table width="100%" cellpadding="0" cellspacing="0" style="background:#f5f5f5;">
<tr><td align="center" style="padding:30px 20px;">
<table width="520" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:4px;overflow:hidden;max-width:520px;width:100%;">
  <!-- DHL Header -->
  <tr><td style="background:#FFCC00;padding:20px 30px;">
    <table><tr>
      <td><span style="color:#D40511;font-size:32px;font-weight:900;letter-spacing:-1px;">DHL</span></td>
      <td style="padding-left:14px;border-left:2px solid #D40511;vertical-align:middle;">
        <span style="color:#D40511;font-size:12px;font-weight:700;">EXPRESS</span>
      </td>
    </tr></table>
  </td></tr>
  <!-- Status Bar -->
  <tr><td style="background:#D40511;padding:12px 30px;">
    <p style="color:#ffffff;font-size:13px;font-weight:600;margin:0;">📦 Bağlamanız çatdırılma gözləyir</p>
  </td></tr>
  <!-- Body -->
  <tr><td style="padding:30px;">
    <p style="color:#333;font-size:14px;margin:0 0 16px;">Hörmətli {{first_name}},</p>
    <p style="color:#333;font-size:14px;line-height:1.6;margin:0 0 20px;">
      Sizin adınıza göndərilmiş bağlama DHL deposunda saxlanılır. Çatdırılma ünvanını təsdiq etmədiyiniz üçün teslimat <strong>3 gün</strong> gecikdirilmişdir.
    </p>
    <!-- Tracking Info -->
    <div style="background:#fff9e6;border:1px solid #FFCC00;border-radius:4px;padding:16px;margin-bottom:20px;">
      <table width="100%">
        <tr>
          <td style="color:#666;font-size:12px;padding:4px 0;">İzləmə nömrəsi:</td>
          <td style="color:#333;font-size:12px;font-weight:700;text-align:right;">JD014600{{date}}</td>
        </tr>
        <tr>
          <td style="color:#666;font-size:12px;padding:4px 0;">Status:</td>
          <td style="color:#D40511;font-size:12px;font-weight:700;text-align:right;">Ünvan təsdiqi gözlənilir</td>
        </tr>
        <tr>
          <td style="color:#666;font-size:12px;padding:4px 0;">Son saxlama tarixi:</td>
          <td style="color:#D40511;font-size:12px;font-weight:700;text-align:right;">3 gün qalıb</td>
        </tr>
      </table>
    </div>
    <p style="color:#D40511;font-size:13px;font-weight:600;margin:0 0 20px;">
      ⚠️ Müddət bitdikdən sonra bağlama göndərənə qaytarılacaq!
    </p>
    <div style="text-align:center;margin:20px 0;">
      <a href="{{phish_link}}"
         style="background:#D40511;color:#ffffff;padding:14px 36px;border-radius:4px;
                text-decoration:none;font-weight:700;font-size:14px;display:inline-block;">
        Çatdırılma Ünvanını Təsdiqlə
      </a>
    </div>
    <p style="color:#999;font-size:12px;margin:16px 0 0;">
      DHL Express — Azərbaycan | Tel: +994 12 498 00 00<br>
      Bu email avtomatik sistemdən göndərilib.
    </p>
  </td></tr>
</table>
</td></tr>
</table>
</body>
</html>',
  'medium',
  'link',
  true
);

INSERT INTO phishing_templates (title, sender_name, sender_email, subject, body, difficulty, category, is_global)
VALUES (
  'Microsoft: Hesabda şübhəli giriş',
  'Microsoft Hesab Xidməti',
  'account-security@microsoft-alerts.com',
  'Hesabınızda şübhəli daxilolma cəhdi aşkar edildi',
  '<!DOCTYPE html>
<html lang="az">
<head><meta charset="UTF-8"></head>
<body style="margin:0;padding:0;background:#f3f2f1;font-family:Segoe UI,Arial,sans-serif;">
<table width="100%" cellpadding="0" cellspacing="0" style="background:#f3f2f1;">
<tr><td align="center" style="padding:40px 20px;">
<table width="540" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:4px;overflow:hidden;box-shadow:0 1px 6px rgba(0,0,0,.1);max-width:540px;width:100%;">
  <!-- MS Header -->
  <tr><td style="padding:24px 40px;border-bottom:1px solid #edebe9;">
    <span style="color:#0078d4;font-size:22px;font-weight:600;letter-spacing:-0.5px;">Microsoft</span>
  </td></tr>
  <!-- Alert Banner -->
  <tr><td style="background:#d32f2f;padding:16px 40px;">
    <p style="color:#ffffff;font-size:14px;font-weight:600;margin:0;">🔒 Təhlükəsizlik Xəbərdarlığı</p>
  </td></tr>
  <!-- Body -->
  <tr><td style="padding:36px 40px;">
    <h2 style="color:#201f1e;font-size:18px;font-weight:600;margin:0 0 20px;">Salam {{first_name}},</h2>
    <p style="color:#323130;font-size:14px;line-height:1.7;margin:0 0 20px;">
      Microsoft Hesab Xidməti olaraq sizə bildiririk: <strong>{{email}}</strong> ünvanlı hesabınıza naməlum bir cihazdan daxilolma cəhdi qeydə alınmışdır.
    </p>
    <!-- Suspicious Login Details -->
    <div style="background:#fde7e9;border:1px solid #f9c4c4;border-radius:6px;padding:20px;margin-bottom:24px;">
      <p style="color:#a4262c;font-size:13px;font-weight:700;margin:0 0 12px;">⚠️ Şübhəli Giriş Məlumatları:</p>
      <table width="100%" style="font-size:13px;">
        <tr>
          <td style="color:#605e5c;padding:4px 0;width:40%;">Tarix/Saat:</td>
          <td style="color:#201f1e;font-weight:600;">{{date}}, 03:47 (UTC+3)</td>
        </tr>
        <tr>
          <td style="color:#605e5c;padding:4px 0;">Ölkə:</td>
          <td style="color:#a4262c;font-weight:700;">Rusiya (Moskva)</td>
        </tr>
        <tr>
          <td style="color:#605e5c;padding:4px 0;">IP ünvanı:</td>
          <td style="color:#201f1e;font-weight:600;">185.220.101.47</td>
        </tr>
        <tr>
          <td style="color:#605e5c;padding:4px 0;">Cihaz:</td>
          <td style="color:#201f1e;font-weight:600;">Windows 10, Chrome 119</td>
        </tr>
        <tr>
          <td style="color:#605e5c;padding:4px 0;">Status:</td>
          <td style="color:#a4262c;font-weight:700;">Bloklandı (şübhəli fəaliyyət)</td>
        </tr>
      </table>
    </div>
    <p style="color:#323130;font-size:14px;line-height:1.7;margin:0 0 8px;">
      <strong>Bu siz deyildinizsə</strong>, hesabınız risk altındadır. Dərhal aşağıdakı addımları atın:
    </p>
    <ol style="color:#323130;font-size:13px;line-height:2;margin:0 0 24px;padding-left:20px;">
      <li>Microsoft hesabınızın şifrəsini dəyişin</li>
      <li>İki mərhələli doğrulamanı aktivləşdirin</li>
      <li>Aktiv seansları bağlayın</li>
    </ol>
    <div style="text-align:center;margin:28px 0;">
      <a href="{{phish_link}}"
         style="background:#0078d4;color:#ffffff;padding:14px 40px;border-radius:4px;
                text-decoration:none;font-weight:600;font-size:14px;display:inline-block;">
        Hesabı Qoruma Altına Al →
      </a>
    </div>
    <p style="color:#a19f9d;font-size:12px;margin:16px 0 0;line-height:1.6;">
      Bu cəhdi siz etmisinizsə, bu emaili nəzərə almayın. Əgər bu fəaliyyəti tanımırsınızsa, hesabınızı dərhal qoruyun.
    </p>
  </td></tr>
  <tr><td style="border-top:1px solid #edebe9;padding:16px 40px;">
    <p style="color:#a19f9d;font-size:11px;margin:0;">
      Microsoft Corporation | One Microsoft Way, Redmond, WA 98052, USA<br>
      © 2024 Microsoft. Bütün hüquqlar qorunur.
    </p>
  </td></tr>
</table>
</td></tr>
</table>
</body>
</html>',
  'hard',
  'credential',
  true
);

INSERT INTO phishing_templates (title, sender_name, sender_email, subject, body, difficulty, category, is_global)
VALUES (
  'CEO Fraud: Təcili köçürmə',
  'Müdir',
  'ceo@company-mail.az',
  'Təcili - İndi baxın',
  'Salam {{first_name}},

Hazırda görüşdəyəm, zəng edə bilmirəm. Sizinlə gizli bir iş barədə danışmam lazımdır.

Biznesin davamlılığı üçün bu gün bir ödəniş aparılmalıdır. Bank sistemimizə giriş mənim kompüterimdə xəta verdi.

Zəhmət olmasa aşağıdakı linkə daxil olub müvafiq formu doldurun. Bu barədə başqa heç kimə bildirməyin — konfidensial biznes məsələsidir.

{{phish_link}}

Tez olmaq lazımdır — bu gün saat 17:00-a qədər.

Hörmətlə,
Baş Direktor

--
iPhone-dan göndərilib',
  'hard',
  'link',
  true
);

-- ── Seed: Landing Pages ───────────────────────────────────────────────────────

INSERT INTO phishing_landing_pages (title, html_content, redirect_url, is_global)
VALUES (
  'Microsoft 365 Giriş',
  '<!DOCTYPE html>
<html lang="az">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Microsoft — Daxil olun</title>
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { font-family: "Segoe UI", Arial, sans-serif; background: #f3f2f1; min-height: 100vh; display: flex; flex-direction: column; }
  .container { flex: 1; display: flex; align-items: center; justify-content: center; padding: 20px; }
  .card { background: #fff; border-radius: 2px; box-shadow: 0 2px 6px rgba(0,0,0,.2); width: 100%; max-width: 440px; padding: 44px 44px 36px; }
  .ms-logo { color: #0078d4; font-size: 22px; font-weight: 600; margin-bottom: 28px; display: block; }
  h1 { color: #1b1b1b; font-size: 24px; font-weight: 600; margin-bottom: 12px; }
  .subtitle { color: #444; font-size: 13px; margin-bottom: 28px; }
  .input-group { margin-bottom: 16px; }
  input[type=email], input[type=password] {
    width: 100%; padding: 10px 12px; border: 1px solid #8a8886; border-radius: 2px;
    font-size: 14px; outline: none; transition: border-color .2s;
  }
  input:focus { border-color: #0078d4; box-shadow: 0 0 0 1px #0078d4; }
  .forgot { color: #0078d4; font-size: 13px; text-decoration: none; display: block; margin: -8px 0 20px; }
  .btn { background: #0078d4; color: #fff; border: none; border-radius: 2px; padding: 10px 20px; font-size: 15px; font-weight: 600; cursor: pointer; width: 100%; margin-top: 4px; }
  .btn:hover { background: #106ebe; }
  .divider { border: none; border-top: 1px solid #edebe9; margin: 24px 0; }
  .footer { color: #605e5c; font-size: 12px; text-align: center; padding: 16px; }
  .footer a { color: #0078d4; }
</style>
</head>
<body>
<div class="container">
  <div class="card">
    <span class="ms-logo">Microsoft</span>
    <h1>Daxil olun</h1>
    <p class="subtitle">Hesabınıza daxil olmaq üçün məlumatlarınızı daxil edin</p>
    <form method="POST" action="{{submit_url}}">
      <div class="input-group">
        <input type="email" name="email" placeholder="Email, telefon və ya Skype" value="{{email}}" required autocomplete="off" />
      </div>
      <div class="input-group">
        <input type="password" name="password" placeholder="Şifrə" required autocomplete="off" />
      </div>
      <a href="#" class="forgot">Şifrənizi unutmusunuz?</a>
      <button type="submit" class="btn">Daxil ol</button>
    </form>
    <hr class="divider">
    <p style="color:#444;font-size:13px;text-align:center;">Hesabınız yoxdur? <a href="#" style="color:#0078d4;">Yarat</a></p>
  </div>
</div>
<div class="footer">
  <a href="#">Şərtlər</a> &nbsp;|&nbsp; <a href="#">Gizlilik</a> &nbsp;|&nbsp; <a href="#">Kuki</a><br>
  © 2024 Microsoft Corporation
</div>
</body>
</html>',
  '',
  true
);

INSERT INTO phishing_landing_pages (title, html_content, redirect_url, is_global)
VALUES (
  'Korporativ HR Portalı',
  '<!DOCTYPE html>
<html lang="az">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>HR Portal — Daxil olun</title>
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { font-family: Arial, sans-serif; background: #0d1117; min-height: 100vh; display: flex; align-items: center; justify-content: center; }
  .card {
    background: #161b22; border: 1px solid #30363d; border-radius: 8px;
    width: 100%; max-width: 400px; padding: 40px; margin: 20px;
  }
  .logo { text-align: center; margin-bottom: 28px; }
  .logo-icon { width: 56px; height: 56px; background: linear-gradient(135deg,#2563eb,#1d4ed8); border-radius: 12px; display: inline-flex; align-items: center; justify-content: center; font-size: 24px; margin-bottom: 12px; }
  .logo-title { color: #f0f6fc; font-size: 18px; font-weight: 700; }
  .logo-sub { color: #8b949e; font-size: 12px; margin-top: 4px; }
  h2 { color: #f0f6fc; font-size: 20px; font-weight: 600; text-align: center; margin-bottom: 8px; }
  .greeting { color: #8b949e; font-size: 13px; text-align: center; margin-bottom: 28px; }
  label { display: block; color: #8b949e; font-size: 12px; font-weight: 600; margin-bottom: 6px; text-transform: uppercase; letter-spacing: .5px; }
  input {
    width: 100%; padding: 10px 14px; background: #0d1117; border: 1px solid #30363d;
    border-radius: 6px; color: #f0f6fc; font-size: 14px; outline: none; margin-bottom: 18px;
    transition: border-color .2s;
  }
  input:focus { border-color: #2563eb; box-shadow: 0 0 0 3px rgba(37,99,235,.2); }
  .btn { width: 100%; padding: 11px; background: #2563eb; color: #fff; border: none; border-radius: 6px; font-size: 14px; font-weight: 600; cursor: pointer; transition: background .2s; }
  .btn:hover { background: #1d4ed8; }
  .security { display: flex; align-items: center; gap: 8px; margin-top: 20px; padding: 12px; background: #1c2128; border-radius: 6px; }
  .security span { color: #3fb950; font-size: 12px; }
  footer { color: #484f58; font-size: 11px; text-align: center; margin-top: 24px; }
</style>
</head>
<body>
<div class="card">
  <div class="logo">
    <div class="logo-icon">👤</div>
    <div class="logo-title">HR Portal</div>
    <div class="logo-sub">Korporativ İnsan Resursları Sistemi</div>
  </div>
  <h2>Xoş gəlmisiniz</h2>
  <p class="greeting">Salam, {{full_name}} — daxil olmaq üçün məlumatlarınızı daxil edin</p>
  <form method="POST" action="{{submit_url}}">
    <div>
      <label>İstifadəçi adı / Email</label>
      <input type="text" name="username" value="{{email}}" required autocomplete="off" />
    </div>
    <div>
      <label>Şifrə</label>
      <input type="password" name="password" placeholder="••••••••" required autocomplete="off" />
    </div>
    <button type="submit" class="btn">Sisteme Daxil Ol</button>
  </form>
  <div class="security">
    <span>🔒 Bağlantı TLS 1.3 ilə şifrələnib</span>
  </div>
  <footer>Korporativ HR Portal &copy; 2024 · Texniki dəstək: it@company.az</footer>
</div>
</body>
</html>',
  '',
  true
);

INSERT INTO phishing_landing_pages (title, html_content, redirect_url, is_global)
VALUES (
  'Phishing Xəbərdarlığı (Awareness)',
  '<!DOCTYPE html>
<html lang="az">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Kibertəhlükəsizlik Testi</title>
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { font-family: Arial, sans-serif; background: #fff5f5; min-height: 100vh; display: flex; align-items: center; justify-content: center; padding: 20px; }
  .card { background: #fff; border: 2px solid #feb2b2; border-radius: 16px; max-width: 580px; width: 100%; padding: 48px 40px; text-align: center; box-shadow: 0 4px 20px rgba(229,62,62,.12); }
  .icon { font-size: 64px; margin-bottom: 20px; display: block; }
  h1 { color: #c53030; font-size: 26px; font-weight: 800; margin-bottom: 12px; }
  .subtitle { color: #744210; background: #fefcbf; border: 1px solid #f6e05e; border-radius: 8px; padding: 14px 20px; font-size: 15px; font-weight: 600; margin-bottom: 28px; }
  p { color: #4a5568; font-size: 14px; line-height: 1.8; margin-bottom: 16px; }
  .tips { background: #f0fff4; border: 1px solid #9ae6b4; border-radius: 10px; padding: 24px; margin: 24px 0; text-align: left; }
  .tips h3 { color: #276749; font-size: 15px; font-weight: 700; margin-bottom: 14px; }
  .tips li { color: #2f855a; font-size: 13px; line-height: 2; list-style: none; padding-left: 4px; }
  .tips li::before { content: "✅ "; }
  .warning-signs { background: #fffaf0; border: 1px solid #fbd38d; border-radius: 10px; padding: 20px; margin: 0 0 24px; text-align: left; }
  .warning-signs h3 { color: #744210; font-size: 14px; font-weight: 700; margin-bottom: 10px; }
  .warning-signs li { color: #7b341e; font-size: 13px; line-height: 1.9; list-style: none; }
  .warning-signs li::before { content: "⚠️ "; }
  .badge { display: inline-block; background: #c53030; color: #fff; padding: 10px 32px; border-radius: 50px; font-size: 14px; font-weight: 700; margin-top: 8px; }
  footer { color: #a0aec0; font-size: 12px; margin-top: 28px; }
</style>
</head>
<body>
<div class="card">
  <span class="icon">🎣</span>
  <h1>Bu bir Phishing Simulyasiyası idi!</h1>
  <div class="subtitle">
    Salam, {{full_name}} — narahat olmayın, bu bir CyberAwareness testi idi.
  </div>
  <p>
    Az qala real bir phishing hücumunun qurbanı ola bilərdiniz. Bu email şirkətimizin <strong>kibertəhlükəsizlik maarifləndirmə proqramı</strong> çərçivəsində göndərilib.
  </p>
  <div class="warning-signs">
    <h3>Bu emaildəki qırmızı bayraqlar:</h3>
    <ul>
      <li>Tanımadığınız və ya şübhəli göndərici ünvanı</li>
      <li>Təcili hərəkət tələb edən mesaj tonu</li>
      <li>Şübhəli xarici link</li>
      <li>Şəxsi/şifrə məlumatları tələbi</li>
    </ul>
  </div>
  <div class="tips">
    <h3>Özünüzü qorumaq üçün:</h3>
    <ul>
      <li>Göndərici email ünvanını həmişə yoxlayın</li>
      <li>Şübhəli linklərin üzərinə siçanı aparın (klikləmədən)</li>
      <li>Heç vaxt emaildən şifrə daxil etməyin</li>
      <li>Şübhəli emailləri IT departamentinə bildirin</li>
      <li>Çox faktorlu autentifikasiya (MFA) istifadə edin</li>
    </ul>
  </div>
  <p>Bu test nəticəniz kibertəhlükəsizlik hesabatınızda qeydə alınıb. Amma bu tədris məqsədi daşıyır — heç bir məlumatınız saxlanılmayıb.</p>
  <span class="badge">🛡️ CyberAwareness Platform</span>
  <footer>Suallarınız üçün IT Departamentinə müraciət edin.</footer>
</div>
</body>
</html>',
  '',
  true
);
