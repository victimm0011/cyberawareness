-- Phishing Templates v2: 5 trending paired templates + landing pages
-- Run: $env:PGPASSWORD="Qurban2005!"; & "C:\Program Files\PostgreSQL\18\bin\psql.exe" -U postgres -d cyberawareness -f "backend/db/migrate_phishing_v2.sql"

-- ════════════════════════════════════════════════════════════════════════════
-- EMAIL TEMPLATES
-- ════════════════════════════════════════════════════════════════════════════

-- ── 1. ChatGPT Teams ─────────────────────────────────────────────────────────
INSERT INTO phishing_templates (title, sender_name, sender_email, subject, body, difficulty, category, is_global)
VALUES (
  'ChatGPT: Komanda abunəliyi başa çatır',
  'OpenAI Billing',
  'billing@openai-teams.com',
  '[Xəbərdarlıq] ChatGPT Teams hesabınız 48 saat sonra dayandırılacaq',
  $$<!DOCTYPE html>
<html lang="az">
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#f7f7f8;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;">
<table width="100%" cellpadding="0" cellspacing="0" style="background:#f7f7f8;">
<tr><td align="center" style="padding:40px 20px;">
<table width="520" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:12px;overflow:hidden;box-shadow:0 1px 6px rgba(0,0,0,.12);max-width:520px;width:100%;">
  <tr><td style="background:#000000;padding:26px 36px;text-align:center;">
    <table align="center" style="margin:0 auto;"><tr>
      <td style="background:#ffffff;border-radius:6px;width:30px;height:30px;text-align:center;vertical-align:middle;font-size:16px;font-weight:900;color:#000;line-height:30px;">✦</td>
      <td style="padding-left:10px;"><span style="color:#ffffff;font-size:17px;font-weight:600;">ChatGPT Teams</span></td>
    </tr></table>
  </td></tr>
  <tr><td style="background:#dc2626;padding:9px 36px;text-align:center;">
    <span style="color:#fff;font-size:12px;font-weight:700;letter-spacing:.5px;">ABUNƏLIK DAYANDIRMA XƏBƏRDARLIGI</span>
  </td></tr>
  <tr><td style="padding:36px;">
    <h2 style="color:#0f0f0f;font-size:18px;margin:0 0 14px;font-weight:600;">Hörmətli {{first_name}},</h2>
    <p style="color:#374151;font-size:14px;line-height:1.7;margin:0 0 14px;">
      <strong>{{company}}</strong> şirkəti üçün ChatGPT Teams hesabınızın aylıq ödənişi uğursuz olmuşdur. Hesabınız növbəti <strong style="color:#dc2626;">48 saat</strong> ərzində avtomatik deaktiv ediləcək.
    </p>
    <div style="background:#fef2f2;border:1px solid #fecaca;border-radius:8px;padding:16px 20px;margin:0 0 24px;">
      <p style="color:#991b1b;font-size:12px;font-weight:700;margin:0 0 10px;text-transform:uppercase;letter-spacing:.5px;">Hesab Detalları</p>
      <table style="font-size:13px;width:100%;border-collapse:collapse;">
        <tr><td style="color:#6b7280;padding:3px 0;width:50%;">Email:</td><td style="color:#111827;font-weight:500;">{{email}}</td></tr>
        <tr><td style="color:#6b7280;padding:3px 0;">Plan:</td><td style="color:#111827;font-weight:500;">ChatGPT Teams — Aylıq</td></tr>
        <tr><td style="color:#6b7280;padding:3px 0;">Ödəniş statusu:</td><td style="color:#dc2626;font-weight:700;">Uğursuz</td></tr>
        <tr><td style="color:#6b7280;padding:3px 0;">Deaktiv tarixi:</td><td style="color:#dc2626;font-weight:700;">48 saat ərzində</td></tr>
      </table>
    </div>
    <p style="color:#374151;font-size:14px;line-height:1.7;margin:0 0 24px;">
      Komanda üzvlərinin GPT-4o, DALL·E və digər alətlərə girişini itirməməsi üçün ödəniş məlumatlarınızı dərhal yeniləyin.
    </p>
    <div style="text-align:center;margin:24px 0;">
      <a href="{{phish_link}}" style="background:#000;color:#fff;padding:13px 36px;border-radius:8px;text-decoration:none;font-weight:600;font-size:14px;display:inline-block;">
        Ödəniş Məlumatlarını Yenilə
      </a>
    </div>
    <p style="color:#9ca3af;font-size:11px;line-height:1.6;margin:16px 0 0;text-align:center;">
      Bu emaili gözləmirdinizsə, <a href="{{phish_link}}" style="color:#6b7280;">platform.openai.com</a> ünvanından hesabınızı yoxlayın.
    </p>
  </td></tr>
  <tr><td style="border-top:1px solid #f3f4f6;padding:14px 36px;background:#f9fafb;">
    <p style="color:#9ca3af;font-size:11px;margin:0;line-height:1.5;">OpenAI, L.L.C. · 3180 18th St, San Francisco, CA 94110</p>
  </td></tr>
</table>
</td></tr>
</table>
</body>
</html>$$,
  'medium', 'credential', true
);

-- ── 2. Microsoft Teams — Görüş dəvəti ────────────────────────────────────────
INSERT INTO phishing_templates (title, sender_name, sender_email, subject, body, difficulty, category, is_global)
VALUES (
  'Microsoft Teams: Görüşə dəvət — təcili',
  'Microsoft Teams',
  'no-reply@teams.microsoft.com',
  '{{first_name}}, sizi videogörüşə dəvət etdilər — indi qoşulun',
  $$<!DOCTYPE html>
<html lang="az">
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#f3f2f1;font-family:'Segoe UI',Arial,sans-serif;">
<table width="100%" cellpadding="0" cellspacing="0" style="background:#f3f2f1;">
<tr><td align="center" style="padding:40px 20px;">
<table width="520" cellpadding="0" cellspacing="0" style="background:#fff;border-radius:4px;overflow:hidden;box-shadow:0 2px 8px rgba(0,0,0,.1);max-width:520px;width:100%;">
  <tr><td style="background:#6264a7;padding:24px 36px;">
    <table><tr>
      <td style="color:#fff;font-size:20px;font-weight:700;font-family:'Segoe UI',Arial,sans-serif;">Microsoft Teams</td>
    </tr></table>
  </td></tr>
  <tr><td style="padding:36px;">
    <table style="width:100%;background:#f5f5fc;border-radius:8px;border:1px solid #e0dfff;margin-bottom:24px;" cellpadding="0" cellspacing="0">
      <tr><td style="padding:20px 24px;">
        <div style="color:#6264a7;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:1px;margin-bottom:4px;">YENİ GÖRÜŞ DAVƏTİ</div>
        <div style="color:#1f1f1f;font-size:18px;font-weight:700;margin-bottom:8px;">Rübün Yekun Hesabatı — Q2 2025</div>
        <div style="color:#616161;font-size:13px;">Mövzu: Maliyyə nəticələri və növbəti planlar</div>
        <div style="color:#616161;font-size:13px;margin-top:6px;">Vaxt: Bu gün saat 15:00 (Bakı vaxtı)</div>
        <div style="color:#616161;font-size:13px;margin-top:4px;">Dəvətçi: {{company}} Rəhbərlik</div>
      </td></tr>
    </table>
    <p style="color:#323130;font-size:14px;line-height:1.7;margin:0 0 14px;">Hörmətli <strong>{{full_name}}</strong>,</p>
    <p style="color:#323130;font-size:14px;line-height:1.7;margin:0 0 24px;">
      Sizi <strong>{{company}}</strong> şirkətinin rübün yekun hesabat görüşünə dəvət edirik. İştirak etmək üçün aşağıdakı düyməyə klikləyin. Görüş linki sizin Microsoft 365 hesabınıza bağlıdır.
    </p>
    <div style="text-align:center;margin:24px 0;">
      <a href="{{phish_link}}" style="background:#6264a7;color:#fff;padding:13px 36px;border-radius:4px;text-decoration:none;font-weight:600;font-size:14px;display:inline-block;">
        Teams Görüşünə Qoşul
      </a>
    </div>
    <div style="background:#fff8e1;border-left:3px solid #f59e0b;padding:12px 16px;border-radius:4px;margin-top:20px;">
      <p style="color:#92400e;font-size:12px;margin:0;line-height:1.6;">
        ⏰ Görüş 15 dəqiqə sonra başlayır. Vaxtında qoşulun — iştirakçılar sizin qoşulduğunuzu görə bilər.
      </p>
    </div>
  </td></tr>
  <tr><td style="border-top:1px solid #edebe9;padding:16px 36px;background:#faf9f8;">
    <p style="color:#a19f9d;font-size:11px;margin:0;">Microsoft Teams · Microsoft Corporation · © 2025</p>
  </td></tr>
</table>
</td></tr>
</table>
</body>
</html>$$,
  'hard', 'credential', true
);

-- ── 3. LinkedIn — İş təklifi ─────────────────────────────────────────────────
INSERT INTO phishing_templates (title, sender_name, sender_email, subject, body, difficulty, category, is_global)
VALUES (
  'LinkedIn: HR mütəxəssisi iş təklifi göndərdi',
  'LinkedIn Jobs',
  'jobs-noreply@linkedin.com',
  '{{first_name}}, yeni iş imkanı sizi gözləyir — cavablandırın',
  $$<!DOCTYPE html>
<html lang="az">
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#f3f6f8;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Arial,sans-serif;">
<table width="100%" cellpadding="0" cellspacing="0" style="background:#f3f6f8;">
<tr><td align="center" style="padding:32px 20px;">
<table width="520" cellpadding="0" cellspacing="0" style="background:#fff;border-radius:8px;overflow:hidden;box-shadow:0 1px 4px rgba(0,0,0,.1);max-width:520px;width:100%;">
  <tr><td style="background:#0a66c2;padding:20px 30px;">
    <span style="color:#fff;font-size:22px;font-weight:800;letter-spacing:-1px;">in</span>
    <span style="color:#fff;font-size:16px;font-weight:600;margin-left:10px;">LinkedIn</span>
  </td></tr>
  <tr><td style="padding:30px 30px 20px;">
    <p style="color:#000;font-size:15px;font-weight:600;margin:0 0 6px;">Salam {{first_name}},</p>
    <p style="color:#434649;font-size:14px;line-height:1.6;margin:0 0 20px;">
      HR meneceri <strong>Nigar Hüseynova</strong> (<em>TechRecruit Partners</em>) sizinlə birbaşa əlaqə saxlamaq istəyir.
    </p>
    <div style="border:1px solid #e0e0e0;border-radius:8px;padding:16px 18px;margin-bottom:20px;">
      <table style="width:100%;"><tr>
        <td style="vertical-align:top;width:48px;">
          <div style="width:44px;height:44px;background:#0a66c2;border-radius:50%;color:#fff;text-align:center;line-height:44px;font-size:18px;font-weight:700;">N</div>
        </td>
        <td style="padding-left:12px;vertical-align:top;">
          <div style="color:#000;font-size:14px;font-weight:600;">Nigar Hüseynova</div>
          <div style="color:#666;font-size:12px;">Senior HR Manager · TechRecruit Partners</div>
          <div style="color:#666;font-size:12px;margin-top:4px;">500+ əlaqə · Bakı, Azərbaycan</div>
        </td>
      </tr></table>
      <div style="border-top:1px solid #f0f0f0;margin:14px 0 10px;"></div>
      <p style="color:#434649;font-size:13px;line-height:1.6;margin:0;">
        "Hörmətli {{first_name}}, profilinizi nəzərdən keçirdim və sizin <strong>{{position}}</strong> sahəsindəki təcrübəniz şirkətimizdəki açıq vəzifəyə mükəmməl uyğundur. Ətraflı müzakirə etmək istərdim..."
      </p>
    </div>
    <div style="background:#f9fafb;border-radius:8px;padding:16px;margin-bottom:20px;">
      <p style="color:#000;font-size:13px;font-weight:600;margin:0 0 8px;">Təklif olunan vəzifə:</p>
      <p style="color:#0a66c2;font-size:14px;font-weight:700;margin:0 0 4px;">Senior {{position}} — Remote/Hybrid</p>
      <p style="color:#666;font-size:12px;margin:0;">Maaş: 3,500 — 5,200 AZN · Tam ştatlı · Bakı + Remote</p>
    </div>
    <div style="text-align:center;margin:20px 0;">
      <a href="{{phish_link}}" style="background:#0a66c2;color:#fff;padding:12px 30px;border-radius:24px;text-decoration:none;font-weight:600;font-size:14px;display:inline-block;">
        Mesaja Bax və Cavab Ver
      </a>
    </div>
  </td></tr>
  <tr><td style="border-top:1px solid #e0e0e0;padding:14px 30px;background:#f8f8f8;">
    <p style="color:#999;font-size:11px;margin:0;">Bu emaili LinkedIn-dən aldınız. © 2025 LinkedIn Corporation, 1000 W Maude Avenue, Sunnyvale, CA.</p>
  </td></tr>
</table>
</td></tr>
</table>
</body>
</html>$$,
  'easy', 'credential', true
);

-- ── 4. DocuSign — Müqavilə imzası ───────────────────────────────────────────
INSERT INTO phishing_templates (title, sender_name, sender_email, subject, body, difficulty, category, is_global)
VALUES (
  'DocuSign: Müqaviləniz imzalanmağı gözləyir',
  'DocuSign via {{company}}',
  'dse@docusign.net',
  'İmzalamanız tələb olunur: "{{company}} — Müqavilə Yeniləməsi"',
  $$<!DOCTYPE html>
<html lang="az">
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#f5f5f5;font-family:Arial,sans-serif;">
<table width="100%" cellpadding="0" cellspacing="0" style="background:#f5f5f5;">
<tr><td align="center" style="padding:30px 20px;">
<table width="520" cellpadding="0" cellspacing="0" style="background:#fff;border-radius:4px;overflow:hidden;max-width:520px;width:100%;border:1px solid #ddd;">
  <tr><td style="background:#26334d;padding:20px 30px;">
    <table><tr>
      <td style="background:#ffbe00;border-radius:3px;width:36px;height:36px;text-align:center;line-height:36px;font-size:20px;font-weight:900;color:#26334d;vertical-align:middle;">D</td>
      <td style="padding-left:10px;"><span style="color:#fff;font-size:17px;font-weight:700;">DocuSign</span></td>
    </tr></table>
  </td></tr>
  <tr><td style="padding:30px;">
    <div style="background:#fff9e6;border:1px solid #ffbe00;border-radius:6px;padding:16px 20px;margin-bottom:24px;text-align:center;">
      <p style="color:#7a5800;font-size:13px;font-weight:700;margin:0 0 4px;text-transform:uppercase;letter-spacing:.5px;">Sənədiniz sizi gözləyir</p>
      <p style="color:#333;font-size:15px;font-weight:600;margin:0;">{{company}} — Müqavilə Yeniləməsi 2025</p>
    </div>
    <p style="color:#333;font-size:14px;line-height:1.6;margin:0 0 14px;">Hörmətli <strong>{{full_name}}</strong>,</p>
    <p style="color:#555;font-size:14px;line-height:1.7;margin:0 0 20px;">
      <strong>{{company}}</strong> şirkəti tərəfindən sizə imzalanması tələb olunan sənəd göndərilmişdir. Sənədi nəzərdən keçirmək və imzalamaq üçün aşağıdakı düyməyə klikləyin.
    </p>
    <div style="border:1px solid #e0e0e0;border-radius:6px;padding:16px 20px;margin-bottom:24px;">
      <table style="width:100%;font-size:13px;border-collapse:collapse;">
        <tr><td style="color:#888;padding:4px 0;width:40%;">Sənəd:</td><td style="color:#333;font-weight:500;">Müqavilə Yeniləməsi 2025</td></tr>
        <tr><td style="color:#888;padding:4px 0;">Göndərən:</td><td style="color:#333;font-weight:500;">{{company}} HR</td></tr>
        <tr><td style="color:#888;padding:4px 0;">Alıcı:</td><td style="color:#333;font-weight:500;">{{email}}</td></tr>
        <tr><td style="color:#888;padding:4px 0;">Son tarix:</td><td style="color:#d32f2f;font-weight:700;">{{date}} — bu gün</td></tr>
      </table>
    </div>
    <div style="text-align:center;margin:24px 0;">
      <a href="{{phish_link}}" style="background:#26334d;color:#fff;padding:13px 36px;border-radius:4px;text-decoration:none;font-weight:700;font-size:14px;display:inline-block;">
        Sənədə Bax və İmzala
      </a>
    </div>
    <p style="color:#999;font-size:12px;line-height:1.6;margin:16px 0 0;text-align:center;">
      Bu email DocuSign vasitəsilə {{company}} tərəfindən göndərilmişdir.<br>
      Problemlər üçün: <a href="{{phish_link}}" style="color:#26334d;">docusign.com/support</a>
    </p>
  </td></tr>
  <tr><td style="border-top:1px solid #eee;padding:14px 30px;background:#f9f9f9;">
    <p style="color:#aaa;font-size:11px;margin:0;line-height:1.5;">DocuSign, Inc. · 221 Main Street, Suite 1000, San Francisco, CA 94105 · © 2025 DocuSign</p>
  </td></tr>
</table>
</td></tr>
</table>
</body>
</html>$$,
  'medium', 'credential', true
);

-- ── 5. Google Drive — Fayl paylaşımı ─────────────────────────────────────────
INSERT INTO phishing_templates (title, sender_name, sender_email, subject, body, difficulty, category, is_global)
VALUES (
  'Google Drive: Fayl sizinlə paylaşıldı',
  'Google Drive',
  'drive-shares-noreply@google.com',
  '{{first_name}}, "Q2 Hesabat_YEKUN.xlsx" sənədi sizinlə paylaşıldı',
  $$<!DOCTYPE html>
<html lang="az">
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#f1f3f4;font-family:'Google Sans',Roboto,Arial,sans-serif;">
<table width="100%" cellpadding="0" cellspacing="0" style="background:#f1f3f4;">
<tr><td align="center" style="padding:32px 20px;">
<table width="520" cellpadding="0" cellspacing="0" style="background:#fff;border-radius:8px;overflow:hidden;box-shadow:0 1px 4px rgba(0,0,0,.15);max-width:520px;width:100%;">
  <tr><td style="padding:24px 32px;border-bottom:1px solid #e8eaed;">
    <table><tr>
      <td>
        <table><tr>
          <td style="background:#4285f4;width:8px;height:20px;border-radius:2px 0 0 2px;font-size:0;">&nbsp;</td>
          <td style="background:#ea4335;width:8px;height:20px;font-size:0;">&nbsp;</td>
          <td style="background:#fbbc05;width:8px;height:20px;font-size:0;">&nbsp;</td>
          <td style="background:#34a853;width:8px;height:20px;border-radius:0 2px 2px 0;font-size:0;">&nbsp;</td>
        </tr></table>
      </td>
      <td style="padding-left:8px;"><span style="color:#202124;font-size:16px;font-weight:700;">Google Drive</span></td>
    </tr></table>
  </td></tr>
  <tr><td style="padding:30px 32px;">
    <p style="color:#202124;font-size:15px;font-weight:400;margin:0 0 20px;line-height:1.5;">
      <strong>Murad İsmayılov</strong> (<em>murad@{{company}}.az</em>) sizinlə aşağıdakı faylı paylaşdı:
    </p>
    <div style="border:1px solid #e8eaed;border-radius:8px;padding:16px 20px;margin-bottom:24px;">
      <table style="width:100%;"><tr>
        <td style="vertical-align:middle;width:44px;">
          <div style="width:40px;height:40px;background:#0f9d58;border-radius:4px;text-align:center;line-height:40px;color:#fff;font-size:18px;font-weight:700;">X</div>
        </td>
        <td style="padding-left:14px;vertical-align:middle;">
          <div style="color:#202124;font-size:14px;font-weight:600;">Q2 Hesabat_YEKUN.xlsx</div>
          <div style="color:#5f6368;font-size:12px;margin-top:3px;">Microsoft Excel · 2.4 MB · Dəyişdirildi bu gün</div>
        </td>
      </tr></table>
    </div>
    <p style="color:#5f6368;font-size:13px;line-height:1.6;margin:0 0 24px;">
      Hörmətli <strong>{{first_name}}</strong>, bu fayla baxmaq üçün Google hesabınıza daxil olun. Sənəd yalnız {{email}} ünvanından əlçatındır.
    </p>
    <div style="text-align:center;margin:20px 0;">
      <a href="{{phish_link}}" style="background:#1a73e8;color:#fff;padding:11px 28px;border-radius:4px;text-decoration:none;font-weight:500;font-size:14px;display:inline-block;">
        Google Drive-da Aç
      </a>
    </div>
    <p style="color:#999;font-size:11px;text-align:center;margin:16px 0 0;">
      Siz bu emaili aldınız, çünki <strong>{{email}}</strong> ünvanlı hesabınız bu faylda paylaşım alıcısı olaraq əlavə edilib.
    </p>
  </td></tr>
  <tr><td style="border-top:1px solid #e8eaed;padding:14px 32px;background:#f8f9fa;">
    <p style="color:#aaa;font-size:11px;margin:0;">Google LLC, 1600 Amphitheatre Pkwy, Mountain View, CA 94043 · © 2025 Google</p>
  </td></tr>
</table>
</td></tr>
</table>
</body>
</html>$$,
  'hard', 'link', true
);


-- ════════════════════════════════════════════════════════════════════════════
-- LANDING PAGES (paired with templates above)
-- ════════════════════════════════════════════════════════════════════════════

-- ── LP 1: ChatGPT / OpenAI Login ─────────────────────────────────────────────
INSERT INTO phishing_landing_pages (title, html_content, redirect_url, is_global)
VALUES (
  'ChatGPT — Hesaba Daxil Ol',
  $$<!DOCTYPE html>
<html lang="az">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>ChatGPT — Sign in</title>
<style>
* { box-sizing: border-box; margin: 0; padding: 0; }
body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background: #ffffff; min-height: 100vh; display: flex; flex-direction: column; align-items: center; justify-content: center; }
.logo-area { text-align: center; margin-bottom: 32px; }
.logo-icon { display: inline-flex; align-items: center; justify-content: center; width: 40px; height: 40px; background: #000; border-radius: 8px; color: #fff; font-size: 22px; margin-bottom: 12px; }
.logo-text { font-size: 24px; font-weight: 600; color: #0d0d0d; }
.card { background: #fff; border: 1px solid #e5e5e5; border-radius: 12px; width: 100%; max-width: 400px; padding: 32px; box-shadow: 0 4px 20px rgba(0,0,0,.08); margin: 0 16px; }
h1 { color: #0d0d0d; font-size: 20px; font-weight: 700; margin-bottom: 8px; text-align: center; }
.subtitle { color: #666; font-size: 13px; text-align: center; margin-bottom: 24px; }
label { display: block; font-size: 13px; font-weight: 600; color: #0d0d0d; margin-bottom: 6px; }
input { width: 100%; padding: 10px 14px; border: 1px solid #d1d5db; border-radius: 6px; font-size: 14px; outline: none; margin-bottom: 16px; transition: border-color .2s; }
input:focus { border-color: #0d0d0d; box-shadow: 0 0 0 2px rgba(0,0,0,.08); }
.btn { width: 100%; padding: 11px; background: #0d0d0d; color: #fff; border: none; border-radius: 6px; font-size: 15px; font-weight: 600; cursor: pointer; transition: opacity .2s; }
.btn:hover { opacity: .88; }
.divider { display: flex; align-items: center; gap: 10px; margin: 20px 0; color: #9ca3af; font-size: 12px; }
.divider::before, .divider::after { content: ''; flex: 1; height: 1px; background: #e5e7eb; }
.alt-btn { width: 100%; padding: 10px; background: #fff; border: 1px solid #d1d5db; border-radius: 6px; font-size: 14px; font-weight: 500; color: #0d0d0d; cursor: pointer; margin-bottom: 10px; text-align: center; }
.footer-link { color: #666; font-size: 12px; text-align: center; margin-top: 20px; }
.footer-link a { color: #0d0d0d; font-weight: 600; text-decoration: none; }
.security { display: flex; align-items: center; justify-content: center; gap: 6px; margin-top: 16px; color: #9ca3af; font-size: 11px; }
</style>
</head>
<body>
<div class="logo-area">
  <div class="logo-icon">✦</div>
  <div class="logo-text">ChatGPT</div>
</div>
<div class="card">
  <h1>Xoş gəlmisiniz</h1>
  <p class="subtitle">Hesabınıza daxil olmaq üçün məlumatlarınızı daxil edin</p>
  <form method="POST" action="{{submit_url}}">
    <div>
      <label>Email ünvanı</label>
      <input type="email" name="email" value="{{email}}" required autocomplete="off" placeholder="name@example.com" />
    </div>
    <div>
      <label>Şifrə</label>
      <input type="password" name="password" required autocomplete="off" placeholder="••••••••••" />
    </div>
    <button type="submit" class="btn">Daxil ol</button>
  </form>
  <div class="divider">və ya</div>
  <button class="alt-btn" type="button">🔵 Google ilə daxil ol</button>
  <button class="alt-btn" type="button">Microsoft ilə daxil ol</button>
  <p class="footer-link">Hesabınız yoxdur? <a href="#">Qeydiyyat</a></p>
  <div class="security">🔒 Bağlantı SSL ilə qorunur</div>
</div>
</body>
</html>$$,
  '', true
);

-- ── LP 2: Microsoft Teams / Office 365 Login ──────────────────────────────────
INSERT INTO phishing_landing_pages (title, html_content, redirect_url, is_global)
VALUES (
  'Microsoft Teams — Daxil Ol',
  $$<!DOCTYPE html>
<html lang="az">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Microsoft — Sign In</title>
<style>
* { box-sizing: border-box; margin: 0; padding: 0; }
body { font-family: 'Segoe UI', Arial, sans-serif; background: #f3f2f1; min-height: 100vh; display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 20px; }
.card { background: #fff; border-radius: 2px; box-shadow: 0 2px 6px rgba(0,0,0,.2); width: 100%; max-width: 440px; padding: 44px 44px 36px; }
.ms-logo { color: #0078d4; font-size: 22px; font-weight: 600; margin-bottom: 24px; display: block; }
.teams-badge { display: inline-flex; align-items: center; gap: 8px; background: #f5f5fc; border: 1px solid #e0dfff; border-radius: 4px; padding: 8px 14px; margin-bottom: 24px; font-size: 13px; color: #6264a7; font-weight: 600; }
h1 { color: #1b1b1b; font-size: 22px; font-weight: 600; margin-bottom: 10px; }
.subtitle { color: #444; font-size: 13px; margin-bottom: 26px; line-height: 1.5; }
.email-display { color: #1b1b1b; font-size: 14px; font-weight: 500; background: #f5f5f5; border-radius: 2px; padding: 8px 12px; margin-bottom: 20px; }
input[type=password] { width: 100%; padding: 10px 12px; border: 1px solid #8a8886; border-radius: 2px; font-size: 14px; outline: none; transition: border-color .2s; margin-bottom: 6px; }
input:focus { border-color: #0078d4; box-shadow: 0 0 0 1px #0078d4; }
.forgot { color: #0078d4; font-size: 13px; text-decoration: none; display: block; margin-bottom: 24px; }
.btn { background: #0078d4; color: #fff; border: none; border-radius: 2px; padding: 10px 20px; font-size: 15px; font-weight: 600; cursor: pointer; width: 100%; }
.btn:hover { background: #106ebe; }
.footer { color: #605e5c; font-size: 12px; text-align: center; margin-top: 20px; }
</style>
</head>
<body>
<div class="card">
  <span class="ms-logo">Microsoft</span>
  <div class="teams-badge">
    <span style="font-size:16px;">💬</span> Microsoft Teams görüşünə qoşulmaq üçün daxil olun
  </div>
  <h1>Şifrənizi daxil edin</h1>
  <div class="email-display">{{email}}</div>
  <p class="subtitle">Microsoft Teams görüşünə daxil olmaq üçün hesabınızı doğrulayın.</p>
  <form method="POST" action="{{submit_url}}">
    <input type="hidden" name="email" value="{{email}}" />
    <input type="password" name="password" placeholder="Şifrə" required autocomplete="off" />
    <a href="#" class="forgot">Şifrənizi unutmusunuz?</a>
    <button type="submit" class="btn">Daxil ol</button>
  </form>
  <p class="footer">© 2025 Microsoft Corporation. Bütün hüquqlar qorunur.</p>
</div>
</body>
</html>$$,
  '', true
);

-- ── LP 3: LinkedIn Login ──────────────────────────────────────────────────────
INSERT INTO phishing_landing_pages (title, html_content, redirect_url, is_global)
VALUES (
  'LinkedIn — Daxil Ol',
  $$<!DOCTYPE html>
<html lang="az">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>LinkedIn: Daxil ol</title>
<style>
* { box-sizing: border-box; margin: 0; padding: 0; }
body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Arial, sans-serif; background: #f3f6f8; min-height: 100vh; display: flex; flex-direction: column; }
header { background: #fff; border-bottom: 1px solid #d0d0d0; padding: 12px 24px; display: flex; align-items: center; justify-content: space-between; }
.li-logo { color: #0a66c2; font-size: 28px; font-weight: 900; letter-spacing: -1px; font-family: Georgia, serif; }
.hero { text-align: center; padding: 40px 20px 0; }
.hero-title { color: #000; font-size: 32px; font-weight: 300; margin-bottom: 32px; line-height: 1.3; font-family: Georgia, serif; }
.card { background: #fff; border-radius: 8px; box-shadow: 0 4px 12px rgba(0,0,0,.15); width: 100%; max-width: 400px; padding: 24px; margin: 0 auto; }
.google-btn { width: 100%; padding: 11px; border: 1px solid #0a66c2; border-radius: 24px; background: #fff; color: #0a66c2; font-size: 14px; font-weight: 600; cursor: pointer; margin-bottom: 16px; display: flex; align-items: center; justify-content: center; gap: 8px; }
.divider { display: flex; align-items: center; gap: 10px; color: #999; font-size: 12px; margin-bottom: 16px; }
.divider::before, .divider::after { content: ''; flex: 1; height: 1px; background: #e0e0e0; }
label { display: block; font-size: 14px; font-weight: 600; color: #0d0d0d; margin-bottom: 4px; }
input { width: 100%; padding: 11px 14px; border: 1px solid #b3b3b3; border-radius: 4px; font-size: 14px; outline: none; margin-bottom: 16px; }
input:focus { border-color: #0a66c2; box-shadow: 0 0 0 1px #0a66c2; }
.show-pw { color: #0a66c2; font-size: 13px; font-weight: 600; float: right; cursor: pointer; margin-top: -12px; margin-bottom: 12px; }
.forgot { color: #0a66c2; font-size: 14px; font-weight: 600; text-align: center; display: block; margin-bottom: 16px; text-decoration: none; }
.sign-in-btn { width: 100%; padding: 14px; background: #0a66c2; color: #fff; border: none; border-radius: 24px; font-size: 16px; font-weight: 600; cursor: pointer; }
.sign-in-btn:hover { background: #004182; }
.new-account { text-align: center; margin-top: 20px; color: #666; font-size: 14px; }
.new-account a { color: #0a66c2; font-weight: 600; text-decoration: none; }
</style>
</head>
<body>
<header>
  <div class="li-logo">in</div>
  <div style="color: #0a66c2; font-size: 16px; font-weight: 600;">LinkedIn</div>
</header>
<div class="hero">
  <p class="hero-title">Peşəkar ictimaiyyətinizə<br>xoş gəlmisiniz</p>
  <div class="card">
    <button class="google-btn" type="button">🔵 Google ilə daxil ol</button>
    <div class="divider">və ya</div>
    <form method="POST" action="{{submit_url}}">
      <div>
        <label>Email və ya telefon</label>
        <input type="text" name="email" value="{{email}}" required autocomplete="off" />
      </div>
      <div>
        <label>Şifrə</label>
        <input type="password" name="password" required autocomplete="off" />
      </div>
      <a href="#" class="forgot">Şifrəni unutdunuz?</a>
      <button type="submit" class="sign-in-btn">Daxil ol</button>
    </form>
    <div class="new-account">Yeni LinkedIn-ə qatılın? <a href="#">İndi qeydiyyatdan keçin</a></div>
  </div>
</div>
</body>
</html>$$,
  '', true
);

-- ── LP 4: DocuSign — Sənədi İmzala ───────────────────────────────────────────
INSERT INTO phishing_landing_pages (title, html_content, redirect_url, is_global)
VALUES (
  'DocuSign — Sənədi İmzala',
  $$<!DOCTYPE html>
<html lang="az">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>DocuSign — Sənədi İmzalayın</title>
<style>
* { box-sizing: border-box; margin: 0; padding: 0; }
body { font-family: Arial, sans-serif; background: #f0f2f5; min-height: 100vh; }
.topbar { background: #26334d; padding: 14px 24px; display: flex; align-items: center; justify-content: space-between; }
.ds-logo { display: flex; align-items: center; gap: 10px; }
.ds-icon { background: #ffbe00; width: 32px; height: 32px; border-radius: 4px; font-size: 18px; font-weight: 900; color: #26334d; display: flex; align-items: center; justify-content: center; }
.ds-name { color: #fff; font-size: 18px; font-weight: 700; }
.progress { background: #fff; border-bottom: 1px solid #ddd; padding: 10px 24px; display: flex; align-items: center; gap: 8px; font-size: 13px; color: #666; }
.progress .step { padding: 4px 12px; border-radius: 12px; font-weight: 600; }
.step-active { background: #26334d; color: #fff; }
.step-done { background: #e8f5e9; color: #2e7d32; }
.container { max-width: 800px; margin: 30px auto; padding: 0 20px; }
.doc-preview { background: #fff; border: 1px solid #ddd; border-radius: 4px; padding: 40px; margin-bottom: 20px; min-height: 280px; }
.doc-title { font-size: 18px; font-weight: 700; color: #333; margin-bottom: 6px; }
.doc-meta { color: #888; font-size: 13px; margin-bottom: 24px; }
.doc-content { color: #444; font-size: 13px; line-height: 1.8; }
.doc-content p { margin-bottom: 12px; }
.redacted { background: #333; color: transparent; border-radius: 2px; }
.sign-area { background: #fff; border: 1px solid #ddd; border-radius: 4px; padding: 28px; }
.sign-title { font-size: 16px; font-weight: 700; color: #26334d; margin-bottom: 6px; }
.sign-subtitle { color: #666; font-size: 13px; margin-bottom: 20px; }
label { display: block; font-size: 13px; font-weight: 600; color: #333; margin-bottom: 5px; }
input { width: 100%; padding: 10px 12px; border: 1px solid #ccc; border-radius: 4px; font-size: 14px; outline: none; margin-bottom: 16px; }
input:focus { border-color: #26334d; }
.sign-btn { width: 100%; padding: 13px; background: #26334d; color: #fff; border: none; border-radius: 4px; font-size: 15px; font-weight: 700; cursor: pointer; }
.sign-btn:hover { background: #1a2536; }
.security-note { color: #888; font-size: 11px; text-align: center; margin-top: 14px; }
</style>
</head>
<body>
<div class="topbar">
  <div class="ds-logo">
    <div class="ds-icon">D</div>
    <span class="ds-name">DocuSign</span>
  </div>
  <span style="color:#aaa;font-size:13px;">Sənəd №: DS-{{email}}-2025</span>
</div>
<div class="progress">
  <span class="step step-done">1. Açıldı</span>
  <span>→</span>
  <span class="step step-active">2. Kimlik doğrulama</span>
  <span>→</span>
  <span class="step">3. İmzalama</span>
</div>
<div class="container">
  <div class="doc-preview">
    <div class="doc-title">Müqavilə Yeniləməsi 2025</div>
    <div class="doc-meta">Göndərən: HR Departamenti · Tarix: bu gün · Alıcı: {{full_name}}</div>
    <div class="doc-content">
      <p>Bu müqavilə {{full_name}} adlı işçi ilə şirkət arasında bağlanır. Müqavilənin şərtlərinə uyğun olaraq tərəflər aşağıdakı öhdəlikləri qəbul edir:</p>
      <p><span class="redacted">████████████████████████████████████████████████████</span></p>
      <p>İşçi şirkətin daxili qaydalarına, məxfilik siyasətinə və iş şərtlərinə riayət etməyi öhdəsinə götürür.</p>
      <p><span class="redacted">████████████████████████████████</span></p>
      <p style="font-weight:700;color:#d32f2f;">⚠ Tam sənədi görmək üçün kimliğinizi təsdiqləyin.</p>
    </div>
  </div>
  <div class="sign-area">
    <div class="sign-title">Kimliğinizi Doğrulayın</div>
    <div class="sign-subtitle">Sənədi imzalamadan əvvəl hesabınızı doğrulamanız tələb olunur.</div>
    <form method="POST" action="{{submit_url}}">
      <div>
        <label>Email ünvanınız</label>
        <input type="email" name="email" value="{{email}}" required autocomplete="off" />
      </div>
      <div>
        <label>DocuSign / Microsoft / Google şifrəniz</label>
        <input type="password" name="password" required autocomplete="off" placeholder="Şifrənizi daxil edin" />
      </div>
      <button type="submit" class="sign-btn">Kimliği Təsdiqlə və İmzala</button>
    </form>
    <p class="security-note">🔒 256-bit SSL şifrələmə ilə qorunur · DocuSign standartı</p>
  </div>
</div>
</body>
</html>$$,
  '', true
);

-- ── LP 5: Google Accounts Login ───────────────────────────────────────────────
INSERT INTO phishing_landing_pages (title, html_content, redirect_url, is_global)
VALUES (
  'Google — Hesabınıza Daxil Olun',
  $$<!DOCTYPE html>
<html lang="az">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Google Hesabları — Daxil ol</title>
<style>
* { box-sizing: border-box; margin: 0; padding: 0; }
body { font-family: 'Google Sans', Roboto, Arial, sans-serif; background: #fff; min-height: 100vh; display: flex; align-items: center; justify-content: center; padding: 20px; }
.wrapper { display: flex; flex-direction: column; align-items: center; width: 100%; max-width: 450px; }
.google-logo { display: flex; align-items: center; justify-content: center; gap: 2px; margin-bottom: 28px; }
.g-G { color: #4285f4; font-size: 28px; font-weight: 700; font-family: Arial; }
.g-o1 { color: #ea4335; font-size: 28px; font-weight: 700; font-family: Arial; }
.g-o2 { color: #fbbc05; font-size: 28px; font-weight: 700; font-family: Arial; }
.g-g { color: #4285f4; font-size: 28px; font-weight: 700; font-family: Arial; }
.g-l { color: #34a853; font-size: 28px; font-weight: 700; font-family: Arial; }
.g-e { color: #ea4335; font-size: 28px; font-weight: 700; font-family: Arial; }
.card { background: #fff; border: 1px solid #dadce0; border-radius: 8px; width: 100%; padding: 40px 36px; box-shadow: 0 1px 3px rgba(0,0,0,.1); }
.user-icon { width: 52px; height: 52px; background: #4285f4; border-radius: 50%; display: flex; align-items: center; justify-content: center; margin: 0 auto 16px; color: #fff; font-size: 22px; font-weight: 600; }
.user-email { color: #202124; font-size: 14px; font-weight: 500; text-align: center; background: #f1f3f4; border-radius: 20px; padding: 6px 14px; display: inline-block; margin: 0 auto 6px; }
h1 { color: #202124; font-size: 22px; font-weight: 400; text-align: center; margin-bottom: 6px; }
.subtitle { color: #5f6368; font-size: 14px; text-align: center; margin-bottom: 28px; }
.file-alert { background: #e8f0fe; border-radius: 6px; padding: 12px 16px; margin-bottom: 20px; display: flex; align-items: flex-start; gap: 10px; }
.file-alert-icon { font-size: 18px; flex-shrink: 0; margin-top: 1px; }
.file-alert-text { color: #1a73e8; font-size: 13px; font-weight: 500; line-height: 1.4; }
label { display: block; font-size: 14px; color: #202124; margin-bottom: 6px; }
input[type=password] { width: 100%; padding: 11px 14px; border: 1px solid #dadce0; border-radius: 4px; font-size: 14px; outline: none; color: #202124; transition: border-color .2s; margin-bottom: 8px; }
input:focus { border-color: #1a73e8; box-shadow: 0 0 0 2px rgba(26,115,232,.2); }
.forgot { color: #1a73e8; font-size: 13px; text-decoration: none; display: block; margin-bottom: 28px; }
.forgot:hover { text-decoration: underline; }
.btn-row { display: flex; justify-content: space-between; align-items: center; }
.create-btn { color: #1a73e8; font-size: 14px; font-weight: 600; text-decoration: none; border: none; background: none; cursor: pointer; padding: 10px 0; }
.next-btn { background: #1a73e8; color: #fff; border: none; border-radius: 4px; padding: 10px 28px; font-size: 14px; font-weight: 600; cursor: pointer; transition: background .2s; }
.next-btn:hover { background: #1557b0; }
.footer { color: #5f6368; font-size: 12px; text-align: center; margin-top: 24px; display: flex; gap: 20px; justify-content: center; flex-wrap: wrap; }
.footer a { color: #5f6368; text-decoration: none; }
</style>
</head>
<body>
<div class="wrapper">
  <div class="google-logo">
    <span class="g-G">G</span><span class="g-o1">o</span><span class="g-o2">o</span><span class="g-g">g</span><span class="g-l">l</span><span class="g-e">e</span>
  </div>
  <div class="card">
    <div class="user-icon">G</div>
    <div style="text-align:center;margin-bottom:4px;"><span class="user-email">{{email}}</span></div>
    <h1>Xoş gəlmisiniz</h1>
    <p class="subtitle">Şifrənizi daxil edin</p>
    <div class="file-alert">
      <div class="file-alert-icon">📄</div>
      <div class="file-alert-text">Size Google Drive faylı paylaşılıb. Baxmaq üçün daxil olun.</div>
    </div>
    <form method="POST" action="{{submit_url}}">
      <input type="hidden" name="email" value="{{email}}" />
      <label>Şifrə</label>
      <input type="password" name="password" required autocomplete="off" placeholder="Şifrənizi daxil edin" />
      <a href="#" class="forgot">Şifrənizi unutdunuz?</a>
      <div class="btn-row">
        <button type="button" class="create-btn">Hesab yarat</button>
        <button type="submit" class="next-btn">Növbəti</button>
      </div>
    </form>
  </div>
  <div class="footer">
    <a href="#">Azerbaijani (AZ)</a>
    <a href="#">Kömək</a>
    <a href="#">Gizlilik</a>
    <a href="#">Şərtlər</a>
  </div>
</div>
</body>
</html>$$,
  '', true
);
