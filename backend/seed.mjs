import pg from 'pg';
import crypto from 'crypto';
const { Pool } = pg;
const pool = new Pool({ host:'localhost', port:5432, database:'cyberawareness', user:'cyberuser', password:'cyberpass123' });

// Admin ID tap
const { rows:[admin] } = await pool.query("SELECT id FROM admins LIMIT 1");
const aid = admin?.id;

// 1. Slide modulu
const { rows:[m1] } = await pool.query(`
  INSERT INTO modules (title,description,type,order_index,slide_content,xp_reward,pass_score,is_active,created_by)
  VALUES ($1,$2,'slide',0,$3,50,0,true,$4) RETURNING id`,
  ['Şifrə Təhlükəsizliyi', 'Güclü şifrə necə yaradılır', `
<h2>🔐 Güclü Şifrə Necə Yaradılır?</h2>
<p>Zəif şifrələr hesabınızı təhlükəyə atır. Güclü şifrə üçün:</p>
<ul>
  <li>Ən az <strong>12 simvol</strong> istifadə edin</li>
  <li>Böyük və kiçik hərflər, rəqəmlər və simvollar (<code>!@#$</code>) əlavə edin</li>
  <li>Şəxsi məlumatları (ad, doğum tarixi) istifadə etməyin</li>
  <li>Hər hesab üçün <strong>ayrı şifrə</strong> saxlayın</li>
</ul>
<h3>✅ Güclü şifrə nümunəsi:</h3>
<p><code>Tr@ktor2024!Baku</code> — uzun, mürəkkəb, yadda saxlanıla bilən</p>
<h3>❌ Zəif şifrə nümunələri:</h3>
<p><code>123456</code>, <code>qwerty</code>, <code>ad+doğumtarixi</code></p>
<blockquote>💡 <strong>Tövsiyə:</strong> Şifrə meneceri (Bitwarden, 1Password) istifadə edin.</blockquote>
  `.trim(), aid]
);

// 2. Quiz modulu
const { rows:[m2] } = await pool.query(`
  INSERT INTO modules (title,description,type,order_index,xp_reward,pass_score,is_active,created_by)
  VALUES ($1,$2,'quiz',1,100,70,true,$3) RETURNING id`,
  ['Fişinq Hücumları', 'E-poçt fişinqini tanıyın', aid]
);

// Quiz sualları
const questions = [
  { text: 'Fişinq e-poçtu hansı əlaməti ilə tanınır?',
    options: ['Göndərənin ünvanı tanış görünür','Şübhəli link və ya əlavə fayl var','Mövzu çox formal yazılıb','E-poçt ingilis dilindədir'],
    correct: 1, explanation: 'Fişinq e-poçtları adətən şübhəli linklər və ya zərərli fayllar ehtiva edir.' },
  { text: 'Naməlum göndərəndən sıxılmış fayl (.zip) gəldi. Nə etməlisiniz?',
    options: ['Dərhal açıb yoxlamaq','IT şöbəsinə bildirmək','Silmək','Yüklədikdən sonra antivirus yoxlamaq'],
    correct: 1, explanation: 'Naməlum faylları açmadan əvvəl mütləq IT şöbəsinə bildirin.' },
  { text: 'Hansı URL etibarsız görünür?',
    options: ['https://bank.az/login','https://bank-az.ru/login','https://www.bank.az','https://online.bank.az'],
    correct: 1, explanation: '.ru domenli bank saytı şübhəlidir — bu fişinq saytı ola bilər.' },
];

for (let i=0; i<questions.length; i++) {
  const q = questions[i];
  await pool.query(`INSERT INTO questions (module_id,text,options,correct_index,explanation,order_index) VALUES ($1,$2,$3,$4,$5,$6)`,
    [m2.id, q.text, JSON.stringify(q.options), q.correct, q.explanation, i]);
}

// 3. Video modulu
const { rows:[m3] } = await pool.query(`
  INSERT INTO modules (title,description,type,order_index,video_url,video_min_watch,xp_reward,pass_score,is_active,created_by)
  VALUES ($1,$2,'video',2,$3,80,75,0,true,$4) RETURNING id`,
  ['Sosial Mühəndislik', 'Sosial mühəndislik hücumlarından qorunun',
   'https://www.youtube.com/watch?v=lc7scxvKQOo', aid]
);

// Kampaniya
const token = crypto.randomBytes(8).toString('hex');
const { rows:[camp] } = await pool.query(`
  INSERT INTO campaigns (title,description,access_token,is_active,created_by)
  VALUES ($1,$2,$3,true,$4) RETURNING *`,
  ['RTH Əsas Təlim', 'RTH işçiləri üçün kibertəhlükəsizlik əsasları', token, aid]
);
for (const mid of [m1.id, m2.id, m3.id]) {
  const idx = [m1.id,m2.id,m3.id].indexOf(mid);
  await pool.query(`INSERT INTO campaign_modules (campaign_id,module_id,order_index) VALUES ($1,$2,$3) ON CONFLICT DO NOTHING`,
    [camp.id, mid, idx]);
}

console.log('✅ Test məlumatları yaradıldı:');
console.log(`   📚 3 modul: Şifrə Təhlükəsizliyi (slayd), Fişinq (quiz), Sosial Mühəndislik (video)`);
console.log(`   🎯 1 kampaniya: "${camp.title}"`);
console.log(`   🔗 Kampaniya linki: http://localhost:5173/join/${token}`);
console.log(`   🏢 Portal: http://localhost:5173/rth`);
await pool.end();
