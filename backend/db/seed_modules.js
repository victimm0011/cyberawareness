import pg from 'pg';
const { Pool } = pg;

const pool = new Pool({
  host:     process.env.DB_HOST     || 'localhost',
  port:     parseInt(process.env.DB_PORT || '5432'),
  database: process.env.DB_NAME     || 'cyberawareness',
  user:     process.env.DB_USER     || 'cyberuser',
  password: process.env.DB_PASSWORD || 'cyberpass123',
});
const query = (t, p) => pool.query(t, p);

// ─── Shared CSS ───────────────────────────────────────────────────────────────
const CSS = `
*{margin:0;padding:0;box-sizing:border-box}
body{font-family:'Segoe UI',system-ui,sans-serif;background:#0d0f18;color:#e2e8f0;padding:20px 16px 40px;line-height:1.6;min-height:100vh}
.wrap{max-width:700px;margin:0 auto}
/* progress */
.prog-bar{height:5px;background:#1e2235;border-radius:9px;margin-bottom:20px;overflow:hidden}
.prog-fill{height:100%;background:linear-gradient(90deg,#6366f1,#38bdf8);border-radius:9px;transition:width .5s ease}
/* step dots */
.dots{display:flex;justify-content:center;gap:7px;margin-bottom:24px}
.dot{width:8px;height:8px;border-radius:50%;background:#252840;transition:all .3s}
.dot.active{width:22px;border-radius:4px;background:#6366f1}
.dot.done{background:#22c55e}
/* screen */
.screen{display:none}
.screen.active{display:block}
/* section card */
.card{background:#141626;border:1px solid #252840;border-radius:18px;padding:26px;margin-bottom:16px}
.sec-head{display:flex;align-items:center;gap:16px;margin-bottom:20px}
.sec-icon{width:54px;height:54px;border-radius:14px;background:#1e2235;display:flex;align-items:center;justify-content:center;font-size:1.8rem;flex-shrink:0}
.sec-title{font-size:1.25rem;font-weight:700;color:#fff}
.sec-sub{color:#64748b;font-size:.85rem;margin-top:3px}
.body-text{color:#94a3b8;line-height:1.8;margin-bottom:14px;font-size:.95rem}
/* key points */
.kp{list-style:none;margin-top:4px}
.kp li{display:flex;gap:12px;padding:9px 0;border-bottom:1px solid #1e2235;color:#94a3b8;font-size:.9rem}
.kp li:last-child{border:none}
.kp .ic{color:#6366f1;min-width:20px;font-size:1rem}
/* boxes */
.box{border-radius:12px;padding:15px 18px;margin-top:14px;font-size:.88rem;line-height:1.7}
.box-blue{background:#0f1631;border:1px solid #1e3a5f}
.box-blue .bt{color:#60a5fa;font-weight:600;margin-bottom:6px}
.box-blue .bb{color:#7aa6c8}
.box-warn{background:#1a1200;border:1px solid #713f00}
.box-warn .bt{color:#f59e0b;font-weight:600;margin-bottom:6px}
.box-warn .bb{color:#a8760c}
.box-green{background:#051710;border:1px solid #14532d}
.box-green .bt{color:#4ade80;font-weight:600;margin-bottom:6px}
.box-green .bb{color:#4a7a5a}
/* nav */
.nav{display:flex;gap:10px;margin-top:22px}
.btn{padding:12px 26px;border-radius:10px;border:none;cursor:pointer;font-size:.92rem;font-weight:600;transition:all .2s}
.btn-p{background:linear-gradient(135deg,#6366f1,#4f46e5);color:#fff;flex:1}
.btn-p:hover{opacity:.9;transform:translateY(-1px)}
.btn-p:disabled{opacity:.45;cursor:not-allowed;transform:none}
.btn-s{background:#141626;border:1px solid #2d3148;color:#94a3b8}
.btn-s:hover{border-color:#6366f1;color:#e2e8f0}
/* quiz header */
.qhdr{text-align:center;margin-bottom:24px}
.qhdr .qi{font-size:3rem;margin-bottom:8px}
.qhdr h2{font-size:1.3rem;font-weight:700;color:#fff;margin-bottom:4px}
.qhdr p{color:#64748b;font-size:.85rem}
/* question */
.qcard{background:#141626;border:1px solid #252840;border-radius:14px;padding:20px;margin-bottom:12px}
.qnum{color:#6366f1;font-size:.8rem;font-weight:700;margin-bottom:6px;text-transform:uppercase;letter-spacing:.05em}
.qtext{color:#fff;font-weight:600;line-height:1.6;margin-bottom:14px}
.opt{display:block;width:100%;text-align:left;padding:11px 16px;border-radius:9px;border:1px solid #252840;background:#0d0f18;color:#94a3b8;cursor:pointer;margin-bottom:7px;transition:all .15s;font-size:.88rem}
.opt:hover:not(:disabled){border-color:#6366f1;color:#e2e8f0;background:#181a2e}
.opt.sel{border-color:#6366f1;background:#1e1b4b;color:#a5b4fc}
.opt.ok{border-color:#16a34a!important;background:#052e16!important;color:#86efac!important}
.opt.bad{border-color:#dc2626!important;background:#1c0505!important;color:#fca5a5!important}
.opt:disabled{cursor:default}
.exp{display:none;margin-top:10px;padding:10px 14px;border-radius:9px;background:#0f1631;border:1px solid #1e3a5f;color:#7aa6c8;font-size:.83rem;line-height:1.6}
/* result */
.res{text-align:center;padding:36px 16px}
.res-ic{font-size:4rem;margin-bottom:12px}
.res-score{font-size:3.5rem;font-weight:800;margin-bottom:8px}
.res-score.pass{color:#22c55e}
.res-score.fail{color:#ef4444}
.res-title{font-size:1.3rem;font-weight:700;color:#fff;margin-bottom:6px}
.res-sub{color:#64748b;font-size:.9rem;margin-bottom:28px}
.res-detail{display:flex;justify-content:center;gap:28px;margin-bottom:28px}
.res-stat{background:#141626;border:1px solid #252840;border-radius:12px;padding:14px 22px;text-align:center}
.rs-val{font-size:1.6rem;font-weight:800;color:#fff}
.rs-lbl{font-size:.75rem;color:#64748b;margin-top:2px}
/* topic intro */
.intro{text-align:center;padding:24px 0 16px}
.intro-ic{font-size:3.5rem;margin-bottom:12px}
.intro h1{font-size:1.4rem;font-weight:800;color:#fff;margin-bottom:8px}
.intro p{color:#64748b;font-size:.9rem;max-width:480px;margin:0 auto}
`;

// ─── JS logic (shared, templated) ────────────────────────────────────────────
function buildJS(numSections, numQ) {
  return `
var cur=0,total=${numSections},answers={},submitted=false,_score=0,_correct=0;
function show(id){document.querySelectorAll('.screen').forEach(s=>s.classList.remove('active'));document.getElementById(id).classList.add('active');try{window.scrollTo(0,0)}catch(e){}}
function updProg(extra){var pct=((cur+(extra?1:0))/(total+1))*100;document.querySelector('.prog-fill').style.width=pct+'%'}
function updDots(){document.querySelectorAll('.dot').forEach(function(d,i){d.className='dot'+(i<cur?' done':i===cur?' active':'')})}
function next(){cur++;if(cur<total){show('s'+cur)}else{show('quiz')}updProg();updDots()}
function prev(){if(cur>0){cur--;show('s'+cur);updProg();updDots()}}
function sel(qi,idx){
  if(submitted)return;
  answers[qi]=idx;
  document.querySelectorAll('[data-q="'+qi+'"]').forEach(function(o,i){o.className='opt'+(i===idx?' sel':'')});
  var ans=Object.keys(answers).length;
  var btn=document.getElementById('sbtn');
  btn.disabled=ans<${numQ};
  btn.textContent='Cavabları təsdiqlə ('+ans+'/${numQ})';
}
function submitQ(){
  submitted=true;
  var correct=0;
  var qs=window._questions;
  qs.forEach(function(q,qi){
    var ua=answers[qi];
    document.querySelectorAll('[data-q="'+qi+'"]').forEach(function(o,i){
      o.disabled=true;
      if(i===q.c)o.classList.add('ok');
      else if(i===ua&&ua!==q.c)o.classList.add('bad');
    });
    var ex=document.getElementById('ex'+qi);
    if(ex)ex.style.display='block';
    if(ua===q.c)correct++;
  });
  _score=Math.round(correct/${numQ}*100);
  _correct=correct;
  document.getElementById('sbtn').style.display='none';
  document.getElementById('rbtn').style.display='block';
}
function showRes(){
  var passed=_score>=70;
  document.getElementById('ri').textContent=passed?'🏆':'📚';
  var sc=document.getElementById('rs');
  sc.textContent=_score+'%';
  sc.className='res-score '+(passed?'pass':'fail');
  document.getElementById('rt').textContent=passed?'Təbriklər! Keçdiniz!':'Nəticə kifayət etmədi';
  document.getElementById('rsub').textContent=passed?_correct+'/${numQ} sual düzgün cavablandırıldı':_correct+'/${numQ} düzgün · Keçid balı: 70%';
  document.getElementById('rv1').textContent=_score+'%';
  document.getElementById('rv2').textContent=_correct+'/${numQ}';
  var rbt=document.getElementById('retry');
  if(!passed)rbt.style.display='inline-block';
  show('result');
  document.querySelector('.prog-fill').style.width='100%';
  if(passed)setTimeout(function(){try{CA.complete(_score)}catch(e){}},1200);
}
function retry(){
  answers={};submitted=false;
  document.querySelectorAll('.opt').forEach(function(o){o.className='opt';o.disabled=false});
  document.querySelectorAll('.exp').forEach(function(e){e.style.display='none'});
  var btn=document.getElementById('sbtn');
  btn.style.display='block';btn.disabled=true;btn.textContent='Cavabları təsdiqlə (0/${numQ})';
  document.getElementById('rbtn').style.display='none';
  document.getElementById('retry').style.display='none';
  show('quiz');
}
updProg();updDots();
`;
}

// ─── HTML builder ─────────────────────────────────────────────────────────────
function buildHTML({ title, icon, introText, sections, questions }) {
  const secsHtml = sections.map((s, i) => `
<div id="s${i}" class="screen${i === 0 ? ' active' : ''}">
  <div class="card">
    <div class="sec-head">
      <div class="sec-icon">${s.icon}</div>
      <div><div class="sec-title">${s.title}</div><div class="sec-sub">${s.sub || ''}</div></div>
    </div>
    ${s.html}
  </div>
  <div class="nav">
    ${i > 0 ? `<button class="btn btn-s" onclick="prev()">← Əvvəlki</button>` : ''}
    <button class="btn btn-p" onclick="next()">${i === sections.length - 1 ? '📝 Testi Başla' : 'Növbəti →'}</button>
  </div>
</div>`).join('');

  const qsHtml = questions.map((q, i) => `
<div class="qcard">
  <div class="qnum">Sual ${i + 1} / ${questions.length}</div>
  <div class="qtext">${q.text}</div>
  ${q.opts.map((o, idx) => `<button class="opt" data-q="${i}" onclick="sel(${i},${idx})">${o}</button>`).join('')}
  <div id="ex${i}" class="exp">💡 ${q.exp}</div>
</div>`).join('');

  const qData = JSON.stringify(questions.map(q => ({ c: q.correct })));

  return `<!DOCTYPE html>
<html lang="az"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>${CSS}</style></head>
<body><div class="wrap">
<div class="prog-bar"><div class="prog-fill"></div></div>
<div class="dots">${sections.map((_, i) => `<div class="dot${i === 0 ? ' active' : ''}"></div>`).join('')}<div class="dot"></div></div>

${secsHtml}

<div id="quiz" class="screen">
  <div class="qhdr"><div class="qi">${icon}</div><h2>Bilik Yoxlaması</h2><p>Bütün sualları cavablandırın, sonra göndərin</p></div>
  ${qsHtml}
  <button id="sbtn" class="btn btn-p" onclick="submitQ()" disabled style="width:100%;margin-top:8px">Cavabları təsdiqlə (0/${questions.length})</button>
  <button id="rbtn" class="btn btn-p" onclick="showRes()" style="display:none;width:100%;margin-top:8px">Nəticəyə bax →</button>
</div>

<div id="result" class="screen">
  <div class="res">
    <div id="ri" class="res-ic"></div>
    <div id="rs" class="res-score"></div>
    <div id="rt" class="res-title"></div>
    <div id="rsub" class="res-sub"></div>
    <div class="res-detail">
      <div class="res-stat"><div id="rv1" class="rs-val"></div><div class="rs-lbl">Bal</div></div>
      <div class="res-stat"><div id="rv2" class="rs-val"></div><div class="rs-lbl">Düzgün cavab</div></div>
    </div>
    <button id="retry" class="btn btn-s" onclick="retry()" style="display:none;margin:0 auto">🔄 Yenidən cəhd et</button>
  </div>
</div>

</div>
<script>window._questions=${qData};${buildJS(sections.length, questions.length)}</script>
</body></html>`;
}

// ─── Module definitions ───────────────────────────────────────────────────────
const MODULES = [
  {
    title: '🛡️ Əsas Kibertəhlükəsizlik Qaydaları',
    description: 'Kibertəhlükəsizliyin əsas prinsipləri, şübhəli məzmunla davranış qaydaları, cihaz və şəbəkə mühafizəsi.',
    icon: '🛡️',
    introText: 'Hər 39 saniyədə bir kiber hücum baş verir. Bu təlim sizi qorumaq üçün lazım olan bilikləri verir.',
    sections: [
      {
        icon: '⚠️', title: 'Niyə Kibertəhlükəsizlik Vacibdir?', sub: 'Rəqəmlər danışır',
        html: `
<p class="body-text">Kiberhücumlar artıq nadir hadisə deyil — hər gün milyonlarla şirkət və fərd hücuma məruz qalır. İnsan faktoru isə ən böyük zəif nöqtədir.</p>
<ul class="kp">
  <li><span class="ic">📊</span>Kiberhücumların <strong>95%-i</strong> insan səhvindən qaynaqlanır</li>
  <li><span class="ic">⏱️</span>Hər <strong>39 saniyədə</strong> bir kiber hücum baş verir</li>
  <li><span class="ic">💸</span>Orta məlumat pozuntusu zərəri: <strong>4.45 milyon dollar</strong> (IBM 2023)</li>
  <li><span class="ic">🎯</span>Hücumların <strong>82%-i</strong> fişinq, parol oğurluğu və ya sosial mühəndislikdir</li>
</ul>
<div class="box box-warn"><div class="bt">⚠️ Unutmayın</div><div class="bb">Kibertəhlükəsizlik yalnız IT şöbəsinin işi deyil. Hər əməkdaş qoruma zəncirinin bir halqasıdır.</div></div>`
      },
      {
        icon: '🔑', title: 'Güclü Autentifikasiya', sub: 'Birinci qoruma xətti',
        html: `
<p class="body-text">Hesablarınıza giriş nəzarəti kibertəhlükəsizliyin əsasıdır. Zəif parol açıq qapıya bərabərdir.</p>
<ul class="kp">
  <li><span class="ic">🔐</span>Hər hesab üçün <strong>fərqli, güclü parol</strong> istifadə edin</li>
  <li><span class="ic">📱</span><strong>İki faktorlu doğrulama (2FA)</strong> aktiv edin — əlavə qoruma qatı</li>
  <li><span class="ic">🗄️</span><strong>Parol meneceri</strong> istifadə edin (Bitwarden, 1Password)</li>
  <li><span class="ic">🔄</span>Sızma şübhəsi olduqda parolları <strong>dərhal dəyişin</strong></li>
  <li><span class="ic">🚫</span>Parolunuzu heç kimlə <strong>paylaşmayın</strong> — hətta IT şöbəsi belə tələb etməz</li>
</ul>
<div class="box box-blue"><div class="bt">💡 Güclü parol nümunəsi</div><div class="bb">Tr@kt0r!B@ku#2024$ — böyük/kiçik hərf, rəqəm və simvol birlikdə, ən az 12 simvol</div></div>`
      },
      {
        icon: '🖱️', title: 'Şübhəli Məzmunla Davranış', sub: 'Tıklamadan əvvəl düşün',
        html: `
<p class="body-text">Şübhəli linklər və qoşmalar ən çox istifadə edilən hücum vektorlarıdır. Bir tıklama bütün şirkəti riskə ata bilər.</p>
<ul class="kp">
  <li><span class="ic">🔍</span>Linkin üzərinə hover edib <strong>real URL-i yoxlayın</strong></li>
  <li><span class="ic">📎</span>Gözlənilməz qoşmaları <strong>açmayın</strong>, göndərəni zəng edib soruşun</li>
  <li><span class="ic">📞</span>Şübhəli zənglər gəldikdə şəxsi/iş məlumatı <strong>verməyin</strong></li>
  <li><span class="ic">🏢</span>İT şöbəsi heç vaxt email ilə <strong>parol tələb etməz</strong></li>
  <li><span class="ic">⚡</span>Acil hərəkət tələb edən emaillərdə <strong>xüsusi ehtiyatlı olun</strong></li>
</ul>
<div class="box box-warn"><div class="bt">🚩 Qırmızı bayraqlar</div><div class="bb">Qrammatika səhvləri · Şübhəli göndərici ünvanı · Acil/təhlükə dili · Şəxsi məlumat tələbi · Saxta link</div></div>`
      },
      {
        icon: '💻', title: 'Cihaz Təhlükəsizliyi', sub: 'Cihazlarınızı qoruyun',
        html: `
<p class="body-text">İş cihazlarınız — kompüter, telefon, planşet — şirkət məlumatına giriş nöqtəsidir. Onları qorumaq sizin məsuliyyətinizdədir.</p>
<ul class="kp">
  <li><span class="ic">🔒</span>Ekran kilidini <strong>həmişə aktiv</strong> saxlayın (avtomatik kilidlənmə: 5 dəq)</li>
  <li><span class="ic">🔄</span>Əməliyyat sistemi və proqramları <strong>vaxtında yeniləyin</strong></li>
  <li><span class="ic">📡</span>İctimai WiFi-da həssas əməliyyatlar (bank, iş sistemi) <strong>etməyin</strong></li>
  <li><span class="ic">🔌</span>Naməlum USB cihazları <strong>qoşmayın</strong></li>
  <li><span class="ic">🏠</span>Cihazı nəzarətsiz <strong>qoymayın</strong>, xüsusən ictimai yerlərdə</li>
</ul>
<div class="box box-green"><div class="bt">✅ Yaxşı vərdiş</div><div class="bb">VPN istifadə edin · Ekranı başqalarından gizlədən ekran filtrı qoyun · Cihazı şifrəli edin</div></div>`
      },
      {
        icon: '📋', title: 'Məlumat Paylaşımında Ehtiyat', sub: 'Lazım olandan çox paylaşma',
        html: `
<p class="body-text">Şirkət məlumatı dəyərli aktivdir. Onu nə zaman, kiminlə və necə paylaşdığınız böyük önəm daşıyır.</p>
<ul class="kp">
  <li><span class="ic">🎯</span><strong>Need-to-know</strong> prinsipi: məlumatı yalnız ehtiyacı olan şəxsə verin</li>
  <li><span class="ic">🖨️</span>Çap edilmiş sənədləri <strong>nəzarətsiz qoymayın</strong> (clean desk policy)</li>
  <li><span class="ic">📱</span>Sosial şəbəkədə iş məlumatı <strong>paylaşmayın</strong></li>
  <li><span class="ic">☁️</span>Şirkət məlumatını şəxsi bulud (Google Drive, Dropbox) hesabına <strong>yükləməyin</strong></li>
  <li><span class="ic">🗑️</span>Həssas sənədləri adi zibil yerinə <strong>xırdalayın</strong></li>
</ul>
<div class="box box-blue"><div class="bt">📌 Xatırlayın</div><div class="bb">Söhbətləriniz — hətta ofis dışında — eşidilə bilər. Həssas məlumatı ictimai yerlərdə müzakirə etməyin.</div></div>`
      }
    ],
    questions: [
      { text: 'Kiberhücumların neçə faizi insan səhvindən qaynaqlanır?', opts: ['95%', '45%', '70%', '20%'], correct: 0, exp: 'IBM tədqiqatına görə kiberhücumların 95%-i insan faktoru — səhv klik, zəif parol, aldanma — ilə bağlıdır.' },
      { text: 'İki faktorlu doğrulama (2FA) nə üçün vacibdir?', opts: ['Parolun oğurlanması halında ikinci qoruma qatı yaradır', 'Parolu daha güclü edir', 'Giriş sürətini artırır', 'Parol xatırlamağı asanlaşdırır'], correct: 0, exp: '2FA parolunuz oğurlansa belə, ikinci faktor olmadan hesabınıza girişi maneə törədir.' },
      { text: 'Şübhəli email linkinə tıklamadan əvvəl nə etməli?', opts: ['Linkin üzərinə hover edib real URL-i yoxlamaq', 'İnkognito pəncərəsində açmaq', 'Antivirusla skan etmək', 'Linkdə "https" yazıbsa güvənli saymaq'], correct: 0, exp: 'Hover etmək real URL-i brauzer alt hissəsində göstərir — fişinq saytları adətən orada aşkar olur.' },
      { text: 'İctimai WiFi-da hansı əməliyyat TƏHLÜKƏLİDİR?', opts: ['Korporativ sistemə və ya banka giriş', 'Hava proqnozuna baxmaq', 'YouTube izləmək', 'Vaxtı yoxlamaq'], correct: 0, exp: 'İctimai WiFi şifrəsiz və ya zəif şifrəli olduğundan "man-in-the-middle" hücumuna açıqdır.' },
      { text: '"Clean desk policy" nə deməkdir?', opts: ['İş yeri masasını məxfi sənədlərdən təmiz saxlamaq', 'Masanı hər gün silib-süpürmək', 'Kompüteri söndürüb getmək', 'Sənədləri qıfıllamaq'], correct: 0, exp: 'Clean desk policy — iş bitəndə həssas sənəd, qeyd və parolları masada açıq qoymamaq qaydası.' },
      { text: 'Naməlum USB cihazı tapıldıqda nə etmək lazımdır?', opts: ['IT şöbəsinə təhvil vermək', 'Kompüterə qoşub yoxlamaq', 'Atmaq', 'Evə aparmaq'], correct: 0, exp: 'Naməlum USB-lər zərərli proqram daşıya bilər ("USB drop attack"). IT-ə verin, özünüz qoşmayın.' },
      { text: 'Parolunuzu kim tələb edə bilər?', opts: ['Heç kim — parolunuzu heç kimlə paylaşmamalısınız', 'IT şöbəsi', 'Müdiriniz', 'Texniki dəstək'], correct: 0, exp: 'Legitim IT şöbəsi heç vaxt parolunuzu tələb etməz — bu sosial mühəndislik hücumunun əlamətidir.' },
      { text: 'Hansı parol ən güclüdür?', opts: ['Tr@kt0r!B@ku#24$', 'Baku2024', '12345678', 'ad.soyad'], correct: 0, exp: 'Güclü parol: ≥12 simvol, böyük+kiçik hərf, rəqəm, simvol — şəxsi məlumat (ad, tarix) olmamalıdır.' }
    ]
  },

  {
    title: '🎣 Phishing Hücumlarından Qorunma',
    description: 'Phishing, smishing və vishing hücumlarını tanımaq, real ssenarilər və hücuma məruz qaldıqda addımlar.',
    icon: '🎣',
    introText: 'Phishing ən geniş yayılmış kiber hücum növüdür. Bu təlim sizi aldanmadan qoruyacaq.',
    sections: [
      {
        icon: '🎣', title: 'Phishing Nədir?', sub: 'Rəqəmsal aldatma sənəti',
        html: `
<p class="body-text">Phishing — təcavüzkarın etibarlı mənbə kimi görünərək hədəfdən həssas məlumat oğurlamaq cəhdidir. Ad "balıq ovu"ndan gəlir — yem atılır, qurban ısırır.</p>
<ul class="kp">
  <li><span class="ic">📧</span><strong>Email phishing</strong> — ən çox yayılmış növ, saxta email vasitəsilə</li>
  <li><span class="ic">📱</span><strong>Smishing</strong> — SMS vasitəsilə phishing</li>
  <li><span class="ic">📞</span><strong>Vishing</strong> — telefon zəngi ilə aldatma</li>
  <li><span class="ic">🎯</span><strong>Spear phishing</strong> — konkret şəxsə/şirkətə hədəflənmiş hücum</li>
  <li><span class="ic">🐋</span><strong>Whaling</strong> — yüksək vəzifəli rəhbərləri hədəf alan hücum</li>
</ul>
<div class="box box-warn"><div class="bt">📊 Statistika</div><div class="bb">2023-cü ildə qeydə alınan kiberhücumların 36%-i phishing idi. Hər gün 3.4 milyard phishing emaili göndərilir.</div></div>`
      },
      {
        icon: '🔍', title: 'Email Phishing Əlamətləri', sub: 'Bunları görəndə dayanan',
        html: `
<p class="body-text">Phishing emaillərini tanımağı öyrənmək ən güclü müdafiənizdir. Bu əlamətlərə diqqət yetirin:</p>
<ul class="kp">
  <li><span class="ic">📮</span><strong>Şübhəli göndərici</strong>: support@bank-az-secure.net (saxta) vs info@kapitalbank.az (real)</li>
  <li><span class="ic">⚡</span><strong>Süni təcillik</strong>: "Hesabınız 24 saat ərzində bağlanacaq!" — təzyiq yaratma taktikası</li>
  <li><span class="ic">✏️</span><strong>Yazı/qrammatika səhvləri</strong>: etibarlı şirkətlər professional email göndərir</li>
  <li><span class="ic">🔗</span><strong>Uyuşmayan link</strong>: görünən URL ilə faktiki URL fərqlidir (hover edin!)</li>
  <li><span class="ic">🔑</span><strong>Şəxsi məlumat tələbi</strong>: parol, kart nömrəsi, şəxsiyyət məlumatı</li>
  <li><span class="ic">🎁</span><strong>Əsassız mükafat</strong>: "Uduşlu oldunuz! Dərhal tıklayın"</li>
</ul>
<div class="box box-blue"><div class="bt">🔍 Link yoxlama üsulu</div><div class="bb">Linkin üzərinə siçanı sürün (tıklamadan) — brauzer alt hissəsində real URL görünəcək. Fərqlidirsə — phishing!</div></div>`
      },
      {
        icon: '📱', title: 'Smishing, Vishing və Spear Phishing', sub: 'Çoxkanal hücumlar',
        html: `
<p class="body-text">Phishing yalnız email vasitəsilə deyil. Hücumçular SMS, telefon və hatta sosial şəbəkələrdən istifadə edir.</p>
<ul class="kp">
  <li><span class="ic">📱</span><strong>Smishing</strong>: "Paketiniz tutulub, ödəniş edin" tipli SMS-lər. Keçid linki saxta sayta aparır.</li>
  <li><span class="ic">📞</span><strong>Vishing</strong>: "Bank təhlükəsizlik şöbəsi"ndən zəng. Kartı bloklamaqla hədələyib məlumat alırlar.</li>
  <li><span class="ic">🎯</span><strong>Spear phishing</strong>: LinkedIn-dən adınızı, vəzifənizi, müdirinizin adını öyrənib hədəflənmiş email göndərirlər.</li>
  <li><span class="ic">🐋</span><strong>Whaling</strong>: CEO/CFO-ya yönəlmiş hücum — "CEO fraud" adlanır, bank köçürməsi tələb edir.</li>
</ul>
<div class="box box-warn"><div class="bt">⚠️ Sosial mühəndislik</div><div class="bb">Hücumçular sizi tanır — adınızı, şirkətinizi, müdirinizi bilirlər. Bu məlumat sizi güvənli hiss etdirir. Şübhəli qalın!</div></div>`
      },
      {
        icon: '🎭', title: 'Real Hücum Ssenariləri', sub: 'Bunlar həqiqətən baş verir',
        html: `
<p class="body-text">Real phishing ssenarilərini bilmək onları tanımağı asanlaşdırır:</p>
<ul class="kp">
  <li><span class="ic">🏦</span><strong>Saxta bank emaili</strong>: "Hesabınız şübhəli fəaliyyətə görə bloklanıb. Bərpa üçün tıklayın" — link saxta sayta aparır.</li>
  <li><span class="ic">💼</span><strong>IT şöbəsi qiyafəsində</strong>: "Parolunuz vaxtı keçib, yeniləmək üçün giriş edin" — IT parol tələb etməz!</li>
  <li><span class="ic">👔</span><strong>CEO fraud</strong>: Müdirinizin adından email — "Bu ödənişi bu gün edin, mən danışıqlardayam."</li>
  <li><span class="ic">📦</span><strong>Çatdırılma SMS-i</strong>: "Paketiniz saxlanılıb, 2 AZN ödəyin" — link bank məlumatı oğurlayır.</li>
  <li><span class="ic">🎓</span><strong>HR emaili</strong>: "Maaş artımı siyahısı" qoşması — açdıqda zərərli proqram yüklənir.</li>
</ul>
<div class="box box-blue"><div class="bt">💡 Qaydanı xatırlayın</div><div class="bb">Şübhəli görünsə — tıklama. Şirkəti rəsmi nömrəsinə zəng edib yoxlayın. Acillik hissi hücum taktiğidir.</div></div>`
      },
      {
        icon: '🆘', title: 'Hücuma Məruz Qaldıqda Addımlar', sub: 'Səhv etdiniz — nə etməli?',
        html: `
<p class="body-text">Phishing linkliyə tıklandıqda ya da məlumat verildiykə dərhal hərəkət etmək zərəri minimuma endirə bilər.</p>
<ul class="kp">
  <li><span class="ic">1️⃣</span><strong>Sakit olun</strong> — panikaya düşməyin, sürətli hərəkət etmək daha vacibdir.</li>
  <li><span class="ic">2️⃣</span><strong>Parolları dəyişin</strong> — əlaqəli bütün hesabların parollarını dərhal yeniləyin.</li>
  <li><span class="ic">3️⃣</span><strong>IT/Kibertəhlükəsizlik komandasını xəbərdar edin</strong> — nə baş verdiyini bildirin.</li>
  <li><span class="ic">4️⃣</span><strong>Şübhəli linki/emaili saxlayın</strong> — araşdırma üçün IT-ə göndərin.</li>
  <li><span class="ic">5️⃣</span><strong>Gizlətməyin</strong> — xəbər verməmək zərəri böyüdür. Şirkətlər öyrənmək üçün bu məlumata ehtiyac duyur.</li>
</ul>
<div class="box box-green"><div class="bt">✅ Unutmayın</div><div class="bb">Phishinqə düşmək utancverici deyil — dünyada ən yaxşı mütəxəssislər də aldanıb. Vacib olan xəbər verməkdir.</div></div>`
      }
    ],
    questions: [
      { text: 'Phishing hücumunun əsas məqsədi nədir?', opts: ['Şəxsi/gizli məlumat oğurlamaq', 'Kompüteri yavaşlatmaq', 'İnterneti kəsmək', 'Faylları silmək'], correct: 0, exp: 'Phishing sosial mühəndislik yolu ilə parol, kart nömrəsi, şəxsi məlumat kimi həssas informasiya oğurlamağı hədəfləyir.' },
      { text: 'Aşağıdakılardan hansı phishing emailinin əlamətidir?', opts: ['Acil hərəkət tələb edir', 'Şirkətin logosu var', 'Azərbaycan dilindədir', 'Uzun mətn var'], correct: 0, exp: 'Süni təcillik phishinqin əsas taktiğidir — sizi düşünmədən hərəkət etdirməyə məcbur edir.' },
      { text: 'SMS vasitəsilə phishing necə adlanır?', opts: ['Smishing', 'Vishing', 'Spear phishing', 'Whaling'], correct: 0, exp: 'Smishing = SMS + phishing. Saxta SMS-lər adətən saxta sayt linkləri və ya telefon nömrələri ehtiva edir.' },
      { text: '"Spear phishing" nədir?', opts: ['Konkret şəxsə/şirkətə yönəlmiş hədəfli hücum', 'Kütləvi email kampaniyası', 'Bank kartı fırıldaqçılığı', 'Virus növü'], correct: 0, exp: 'Spear phishing hədəfi haqqında əvvəlcədən məlumat toplayıb (ad, vəzifə, müdir) fərdi hücum həyata keçirir.' },
      { text: 'Şübhəli email linkini yoxlamaq üçün nə etmək lazımdır?', opts: ['Siçanı linkin üzərinə hover etmək', 'Dərhal tıklamaq', 'Emaili bağlamaq', 'Antivirusu açmaq'], correct: 0, exp: 'Hover etdikdə brauzer alt hissəsində real URL görünür. Göründən fərqlidirsə — phishing!' },
      { text: 'IT şöbəsi email vasitəsilə nə tələb edə BİLƏR?', opts: ['Heç nə — IT parol və ya şəxsi məlumat tələb etməz', 'Parolunuzu', 'Kart məlumatınızı', 'Şəxsiyyət nömrənizi'], correct: 0, exp: 'Legitim IT şöbəsi heç vaxt email ilə parol, kart nömrəsi və ya şəxsi məlumat tələb etməz.' },
      { text: 'Phishing linkliyə tıkladıqdan sonra ilk addım nədir?', opts: ['IT/Kibertəhlükəsizlik komandasını xəbərdar etmək', 'Kompüteri söndürmək', 'Gizlətmək', 'Antivirusu açmaq'], correct: 0, exp: 'IT komandası dərhal təhlili edib zərəri minimuma endirə bilər. Gizlətmək vəziyyəti daha da pisləşdirir.' },
      { text: 'Hansı email ünvanı phishing göstəricisidir?', opts: ['support@kapitalbank-az-online.net', 'info@kapitalbank.az', 'noreply@google.com', 'support@microsoft.com'], correct: 0, exp: 'Rəsmi domendən fərqli subdomain/domain phishinqin əlamətidir. Göndərici ünvanını həmişə yoxlayın.' }
    ]
  },

  {
    title: '🔑 Parol Təhlükəsizliyi',
    description: 'Güclü parol yaratma metodları, parol menecerləri, iki faktorlu doğrulama və parol sızması halında addımlar.',
    icon: '🔑',
    introText: '"123456" hələ də dünyada ən çox istifadə olunan paroldur. Bu təlim sizi rəqəmsal dünyada güclü edir.',
    sections: [
      {
        icon: '🚨', title: 'Zəif Parolların Təhlükəsi', sub: 'Açıq qapı effekti',
        html: `
<p class="body-text">Zəif parol ən əlçatan giriş nöqtəsidir. Hücumçular saniyələr ərzində sadə parolları sınaqdan keçirə bilər.</p>
<ul class="kp">
  <li><span class="ic">📊</span>"<strong>123456</strong>" 2023-cü ildə ən çox istifadə olunan paroldur</li>
  <li><span class="ic">⏱️</span>"password" kimi zəif parolu sındırmaq <strong>1 saniyədən az</strong> çəkir</li>
  <li><span class="ic">🔓</span><strong>Credential stuffing</strong>: bir saytdan oğurlanan parol digər saytlarda sınanır</li>
  <li><span class="ic">🤖</span><strong>Brute force</strong>: bütün kombinasiyaları avtomatik sınamaq — qısa parollarda işləyir</li>
  <li><span class="ic">📖</span><strong>Dictionary attack</strong>: ümumi söz və ifadələri sınamaq</li>
</ul>
<div class="box box-warn"><div class="bt">⚠️ Ən çox istifadə olunan zəif parollar</div><div class="bb">123456 · password · 123456789 · qwerty · abc123 · 111111 · adınız · ilyaz1234<br>Bunlardan birini istifadə edirsinizsə — <strong>dərhal dəyişin</strong></div></div>`
      },
      {
        icon: '💪', title: 'Güclü Parol Necə Yaratmalı?', sub: 'Formul sadədir',
        html: `
<p class="body-text">Güclü parol yaratmaq çətin deyil — sadə qaydaları bilmək kifayətdir.</p>
<ul class="kp">
  <li><span class="ic">📏</span>Ən az <strong>12 simvol</strong> — uzunluq ən vacib faktordu</li>
  <li><span class="ic">🔤</span><strong>Böyük hərf</strong> + <strong>kiçik hərf</strong> + <strong>rəqəm</strong> + <strong>simvol</strong> (@#$!%)</li>
  <li><span class="ic">🚫</span>Adınız, doğum tarixi, şirkət adı — <strong>əsla istifadə etməyin</strong></li>
  <li><span class="ic">📝</span><strong>Passphrase</strong> texnikası: "Mənim!İtim3Yaşındadır" — xatırlamaq asan, sındırmaq çətin</li>
  <li><span class="ic">🔁</span>Hər hesab üçün <strong>fərqli parol</strong> — biri sızsa digərləri qalır</li>
</ul>
<div class="box box-green"><div class="bt">✅ Test edin: Hansı güclüdür?</div><div class="bb">❌ Baki2024 — zəif (şəhər + il)<br>❌ P@ssw0rd — zəif (ümumi pattern)<br>✅ K!br#T3hluk3siz — güclü<br>✅ M3nim@ItimUcYasinda! — güclü passphrase</div></div>`
      },
      {
        icon: '🗄️', title: 'Parol Menecerləri', sub: 'Bütün parolları xatırlamaq məcburiyyəti yoxdur',
        html: `
<p class="body-text">Parol meneceri bütün parollarınızı şifrəli saxlayan proqramdır. Siz yalnız bir master parol xatırlayırsınız.</p>
<ul class="kp">
  <li><span class="ic">🔐</span>Bütün parollar <strong>şifrəli (AES-256)</strong> saxlanılır</li>
  <li><span class="ic">⚡</span>Avtomatik <strong>güclü, unikal parol</strong> generasiyası</li>
  <li><span class="ic">🤖</span>Saytlara avtomatik <strong>doldurma</strong> — phishing saytlarında işləməz (qoruyucu xüsusiyyət)</li>
  <li><span class="ic">📱</span>Cihazlar arasında <strong>sinxronizasiya</strong></li>
</ul>
<div class="box box-blue"><div class="bt">💡 Tövsiyə edilən parol menecerləri</div><div class="bb">🟢 <strong>Bitwarden</strong> — açıq mənbəli, pulsuz, güvənilir<br>🔵 <strong>1Password</strong> — professional, ödənişli<br>🟡 <strong>KeePass</strong> — lokal saxlama, tam nəzarət sizin əlinizdə</div></div>`
      },
      {
        icon: '📱', title: 'İki Faktorlu Doğrulama (2FA)', sub: 'Parolun ötəsindəki qoruma',
        html: `
<p class="body-text">2FA parolunuzdan əlavə ikinci bir doğrulama tələb edir. Parolunuz oğurlansa belə hesabınız qorunur.</p>
<ul class="kp">
  <li><span class="ic">📲</span><strong>SMS kodu</strong> — ən asan, amma ən az güvənli (SIM swap hücumu mümkündür)</li>
  <li><span class="ic">🔐</span><strong>Authenticator app</strong> (Google Auth, Microsoft Auth) — SMS-dən daha güvənli, tövsiyə edilir</li>
  <li><span class="ic">🔑</span><strong>Hardware token</strong> (YubiKey) — ən güclü, fiziki açar tələb edir</li>
  <li><span class="ic">📧</span><strong>Email kodu</strong> — orta güvənli, email hesabınız da 2FA ilə qorunmalıdır</li>
</ul>
<div class="box box-green"><div class="bt">✅ 2FA-nı aktivləşdirin</div><div class="bb">Email · İş hesabı · Bank · Sosial şəbəkə — hamısında 2FA aktiv edin. Bir dəqiqəlik iş, həyatınızı qoruya bilər.</div></div>`
      },
      {
        icon: '🚨', title: 'Parol Sızması — Nə Etməli?', sub: 'Sızdıqda sürətli hərəkət vacibdir',
        html: `
<p class="body-text">Istifadə etdiyiniz sayt sındırılıbsa parolunuz dark web-də satışa çıxa bilər. Vaxtında reaksiya kritikdir.</p>
<ul class="kp">
  <li><span class="ic">1️⃣</span><strong>haveibeenpwned.com</strong> — email ünvanınızı daxil edib sızma yoxlayın (pulsuz)</li>
  <li><span class="ic">2️⃣</span>Sızma varsa — həmin saytın parolunu <strong>dərhal dəyişin</strong></li>
  <li><span class="ic">3️⃣</span>Eyni parolu başqa yerlərdə istifadə etmisinizsə — <strong>oralarda da dəyişin</strong></li>
  <li><span class="ic">4️⃣</span>Hesabda şübhəli <strong>fəaliyyəti yoxlayın</strong> (son girişlər, dəyişikliklər)</li>
  <li><span class="ic">5️⃣</span>2FA aktiv deyilsə — <strong>indi aktivləşdirin</strong></li>
</ul>
<div class="box box-warn"><div class="bt">⚠️ Nəyi yoxlamaq lazımdır?</div><div class="bb">haveibeenpwned.com saytına email daxil edin. Hər hansı sızma olubsa hansı saytların sızdığını göstərir.</div></div>`
      }
    ],
    questions: [
      { text: '2023-cü ildə ən çox istifadə olunan parol hansıdır?', opts: ['123456', 'password', 'qwerty', 'abc123'], correct: 0, exp: 'NordPass araşdırmasına görə "123456" hər il ən çox istifadə olunan parol siyahısında birinci yerdədir.' },
      { text: 'Güclü parol üçün minimum neçə simvol tövsiyə edilir?', opts: ['12', '6', '8', '10'], correct: 0, exp: 'Kibertəhlükəsizlik mütəxəssisləri minimum 12 simvol tövsiyə edir — uzunluq sındırmağı eksponensial çətinləşdirir.' },
      { text: 'Hansı parol ən güclüdür?', opts: ['K!br#T3hluk3siz24$', 'Baku2024', '12345678', 'adsoyad1990'], correct: 0, exp: 'Böyük/kiçik hərf, rəqəm, simvol birlikdə + 12+ simvol + şəxsi məlumat yoxdur — ən güclü kombinasiya budur.' },
      { text: 'Parol menecerinin əsas üstünlüyü nədir?', opts: ['Hər sayt üçün unikal güclü parol yaradıb şifrəli saxlayır', 'Parolları email-ə göndərir', 'Parolları sadələşdirir', 'Parolları avtomatik dəyişir'], correct: 0, exp: 'Parol meneceri hər sayt üçün ayrı, güclü parol generasiya edir və AES-256 şifrəsi ilə saxlayır.' },
      { text: '2FA-da authenticator app SMS-dən niyə daha güvənlidir?', opts: ['SIM swap hücumuna qarşı dayanıqlıdır', 'Daha sürətlidir', 'Pulsuz işləyir', 'İnternet tələb etmir'], correct: 0, exp: 'SIM swap — telefon nömrənizi oğurlayıb SMS-lərinizi yönləndirmə hücumudur. Authenticator app SIM-ə bağlı deyil.' },
      { text: 'Fərqli saytlar üçün eyni parol istifadə etmək niyə təhlükəlidir?', opts: ['Bir sayt sızarsa bütün digər hesablar da risk altına düşür', 'Qadağandır', 'Sistem qəbul etmir', 'Yavaşlıq yaradır'], correct: 0, exp: 'Credential stuffing: hücumçular oğurlanmış parol+email cütünü digər saytlarda avtomatik sınayır.' },
      { text: 'haveibeenpwned.com nə üçün istifadə edilir?', opts: ['Email ünvanınızın data sızmasında olub-olmadığını yoxlamaq', 'Güclü parol yaratmaq', 'Parol menecer almaq', '2FA qurmaq'], correct: 0, exp: 'haveibeenpwned.com Troy Huntun yaratdığı pulsuz servisdir — milyardlarla sızdırılmış hesabı axtarır.' },
      { text: 'Passphrase texnikası nədir?', opts: ['Bir neçə sözdən ibarət uzun, xatırlanması asan ifadə', 'Qısa şifrə toplusu', 'Rəqəmlərin ardıcıllığı', 'Adın şifrəli forması'], correct: 0, exp: '"Mənim!ItimUcYasindadir" — xatırlamaq asandır amma brute force üçün çox uzundur. Passphrase optimal seçimdir.' }
    ]
  },

  {
    title: '🔐 İnformasiya Təhlükəsizliyi: CIA Triyadası',
    description: 'Məxfilik, Bütövlük və Əlçatanlıq — informasiya təhlükəsizliyinin üç sütunu və gündəlik tətbiqi.',
    icon: '🔐',
    introText: 'CIA Triyadası informasiya təhlükəsizliyinin əsasıdır. Bu üç prinsip hər qorunma qərarının arxasındadır.',
    sections: [
      {
        icon: '🏛️', title: 'CIA Triyadası Nədir?', sub: 'İnformasiya təhlükəsizliyinin üç sütunu',
        html: `
<p class="body-text">CIA Triyadası — <strong>C</strong>onfidentiality (Məxfilik), <strong>I</strong>ntegrity (Bütövlük), <strong>A</strong>vailability (Əlçatanlıq) — informasiya təhlükəsizliyinin əsas çərçivəsidir.</p>
<ul class="kp">
  <li><span class="ic">🔒</span><strong>Məxfilik (Confidentiality)</strong>: Məlumat yalnız icazəli şəxslər tərəfindən görülə bilər</li>
  <li><span class="ic">✅</span><strong>Bütövlük (Integrity)</strong>: Məlumat dəqiq, tam və dəyişdirilmədən qalır</li>
  <li><span class="ic">🟢</span><strong>Əlçatanlıq (Availability)</strong>: Sistemlər lazım olduğu vaxt işlək olmalıdır</li>
</ul>
<div class="box box-blue"><div class="bt">📅 Tarix</div><div class="bb">CIA modeli 1970-ci illərdən etibarən kibertəhlükəsizlik sahəsinin əsası sayılır. Bütün müasir təhlükəsizlik standartları (ISO 27001, NIST) bu çərçivəyə əsaslanır.</div></div>`
      },
      {
        icon: '🔒', title: 'Məxfilik (Confidentiality)', sub: 'Doğru məlumat, doğru şəxs',
        html: `
<p class="body-text">Məxfilik məlumatın yalnız icazəli şəxslər tərəfindən əldə edilməsini təmin edir. Pozulma məlumat sızması deməkdir.</p>
<ul class="kp">
  <li><span class="ic">🔐</span><strong>Şifrələmə (Encryption)</strong>: Məlumatı oxunmaz hala gətirmək — AES, TLS, SSL</li>
  <li><span class="ic">👤</span><strong>Giriş nəzarəti (Access Control)</strong>: Kimlər nəyi görə bilər? Role-based access.</li>
  <li><span class="ic">🎯</span><strong>Need-to-know prinsipi</strong>: Hər əməkdaş yalnız işi üçün lazım olan məlumatı görür</li>
  <li><span class="ic">🔑</span><strong>Güclü autentifikasiya</strong>: Parol + 2FA — kimlik doğrulama</li>
  <li><span class="ic">🏷️</span><strong>Məlumat təsnifatı</strong>: Gizli / Məhdud / Açıq — hər kateqoriya fərqli qorunur</li>
</ul>
<div class="box box-warn"><div class="bt">🚨 Pozulma nümunəsi</div><div class="bb">Müştəri məlumat bazası sızdı → 50,000 nəfərin şəxsi məlumatı ictimaiyyətə açıldı → Hüquqi məsuliyyət + reputasiya zərəri</div></div>`
      },
      {
        icon: '✅', title: 'Bütövlük (Integrity)', sub: 'Məlumat olduğu kimi qalmalıdır',
        html: `
<p class="body-text">Bütövlük məlumatın dəyişdirilmədən, tam və dəqiq qalmasını təmin edir. İcazəsiz dəyişiklik bütövlüyü pozur.</p>
<ul class="kp">
  <li><span class="ic">#️⃣</span><strong>Hash funksiyaları</strong>: Faylın "barmaq izi" — hər hansı dəyişiklik hash-i dəyişdirir (SHA-256)</li>
  <li><span class="ic">✍️</span><strong>Rəqəmsal imza</strong>: Sənədin kim tərəfindən imzalandığını və dəyişdirilmədiyini sübut edir</li>
  <li><span class="ic">📋</span><strong>Audit log</strong>: Kim, nə vaxt, hansı məlumatı dəyişdi — tam iz qeydiyyatı</li>
  <li><span class="ic">🔄</span><strong>Versiya nəzarəti</strong>: Hər dəyişikliyin tarixi saxlanılır, geri dönmək mümkündür</li>
  <li><span class="ic">✔️</span><strong>Checksum</strong>: Fayl ötürülməsinin düzgünlüyünü yoxlamaq</li>
</ul>
<div class="box box-warn"><div class="bt">🚨 Pozulma nümunəsi</div><div class="bb">Maliyyə hesabatında rəqəmlər dəyişdirildi → Yanlış qərar qəbulu → Milyonluq itki. Audit log olmadan kimliyini tapmaq qeyri-mümkün.</div></div>`
      },
      {
        icon: '🟢', title: 'Əlçatanlıq (Availability)', sub: 'Sistem lazım olanda işlək olmalıdır',
        html: `
<p class="body-text">Əlçatanlıq icazəli istifadəçilərin lazım olduqda məlumata və sistemlərə çata bilməsini təmin edir.</p>
<ul class="kp">
  <li><span class="ic">💾</span><strong>Backup (Ehtiyat nüsxə)</strong>: Məlumat itkisinə qarşı — 3-2-1 qaydası (3 nüsxə, 2 format, 1 off-site)</li>
  <li><span class="ic">⚡</span><strong>Redundancy</strong>: Kritik sistemlər üçün yedək server/şəbəkə</li>
  <li><span class="ic">🛡️</span><strong>DDoS mühafizəsi</strong>: Kütləvi trafik hücumlarına qarşı</li>
  <li><span class="ic">📋</span><strong>Disaster Recovery Plan</strong>: Hücum/nasazlıq halında sistemləri nə qədərə bərpa etmək olar?</li>
  <li><span class="ic">📊</span><strong>SLA (Uptime)</strong>: "99.9% uptime" = ildə 8.7 saat dayanma vaxtı</li>
</ul>
<div class="box box-warn"><div class="bt">🚨 Pozulma nümunəsi</div><div class="bb">Ransomware bütün serverləri şifrələdi → Şirkət 3 gün işləyə bilmədi → Günlük 500,000 AZN itki. Backup olsaydı — 4 saatda bərpa mümkün idi.</div></div>`
      },
      {
        icon: '💼', title: 'CIA-nı İşdə Tətbiq Etmək', sub: 'Gündəlik həyatda CIA',
        html: `
<p class="body-text">CIA Triyadası yalnız nəzəri konsept deyil — hər gün iş yerindəki hərəkətləriniz bu üç prinsipə əsaslanmalıdır.</p>
<ul class="kp">
  <li><span class="ic">📧</span><strong>Email şifrələmə</strong> → Məxfilik (Confidentiality) qoruyur</li>
  <li><span class="ic">📝</span><strong>Sənəd versiyalandırma</strong> → Bütövlük (Integrity) qoruyur</li>
  <li><span class="ic">☁️</span><strong>Bulud yedəkləmə</strong> → Əlçatanlıq (Availability) qoruyur</li>
  <li><span class="ic">🔑</span><strong>Güclü parol + 2FA</strong> → Məxfiliy (C) + Bütövlük (I)</li>
  <li><span class="ic">📋</span><strong>Giriş icazələri</strong> → Need-to-know → Məxlilik (C)</li>
</ul>
<div class="box box-green"><div class="bt">⚖️ Balans vacibdir</div><div class="bb">Həddindən artıq məxlilik sistemi yavaşlada, həddindən artıq əlçatanlıq isə riski artıra bilər. CIA-nın üç elementi arasında tarazlıq qurmaq kibertəhlükəsizliyin əsasıdır.</div></div>`
      }
    ],
    questions: [
      { text: 'CIA triyadasında "I" nəyi bildirir?', opts: ['Integrity (Bütövlük)', 'Information (Məlumat)', 'Identity (Kimlik)', 'Intrusion (Müdaxilə)'], correct: 0, exp: 'CIA = Confidentiality (Məxlilik) + Integrity (Bütövlük) + Availability (Əlçatanlıq).' },
      { text: 'Müştəri məlumat bazasının sızması CIA-nın hansı sütununu pozur?', opts: ['Məxlilik (Confidentiality)', 'Bütövlük (Integrity)', 'Əlçatanlıq (Availability)', 'Hamısını bərabər'], correct: 0, exp: 'Məlumat sızması — icazəsiz şəxslərin həssas məlumata çatması — birbaşa Məxlilik (C) pozuntusudur.' },
      { text: 'Ransomware hücumu CIA-nın əsasən hansı sütununa hücumdur?', opts: ['Əlçatanlıq (Availability)', 'Məxlilik (Confidentiality)', 'Bütövlük (Integrity)', 'Heç birinə deyil'], correct: 0, exp: 'Ransomware sistemi şifrələyib əlçatmaz edir — əlçatanlıq (A) hücumunun klassik nümunəsidir.' },
      { text: 'Hash funksiyası hansı CIA sütunu ilə birbaşa əlaqəlidir?', opts: ['Bütövlük (Integrity)', 'Məxlilik (Confidentiality)', 'Əlçatanlıq (Availability)', 'Heç biri ilə deyil'], correct: 0, exp: 'Hash — faylın "barmaq izi". Hər hansı dəyişiklik hash-i dəyişdirir, bütövlük pozuntusunu aşkarlayır.' },
      { text: '"Need-to-know" prinsipi hansı CIA sütununu dəstəkləyir?', opts: ['Məxlilik (Confidentiality)', 'Bütövlük (Integrity)', 'Əlçatanlıq (Availability)', 'Hamısını bərabər'], correct: 0, exp: 'Need-to-know — yalnız lazım olan məlumata giriş. Bu, icazəsiz giriş riskini azaldır = Məxlilik.' },
      { text: 'Backup (ehtiyat nüsxə) hansı CIA sütununu birbaşa qoruyur?', opts: ['Əlçatanlıq (Availability)', 'Məxlilik (Confidentiality)', 'Bütövlük (Integrity)', 'Heç birini dəstəkləmir'], correct: 0, exp: 'Backup məlumat itkisi ya da sistemin çökməsi halında bərpanı təmin edir — əlçatanlıq (A) sütunu.' },
      { text: 'Rəqəmsal imza hansı məqsədə xidmət edir?', opts: ['Sənədin kim tərəfindən göndərildiyini və dəyişdirilmədiyini doğrulamaq', 'Faylı şifrələmək', 'Faylı sıxışdırmaq', 'Girişi bloklamaq'], correct: 0, exp: 'Rəqəmsal imza kimlik doğrulaması + bütövlük təminatı verir — həm C, həm I sütunlarını dəstəkləyir.' },
      { text: 'DDoS hücumu CIA-nın hansı sütununa hücumdur?', opts: ['Əlçatanlıq (Availability)', 'Məxlilik (Confidentiality)', 'Bütövlük (Integrity)', 'Heç birinə deyil'], correct: 0, exp: 'DDoS (Distributed Denial of Service) sistemi trafiklə boğub istifadəçilərin girişini kəsir — əlçatanlıq (A) hücumu.' }
    ]
  }
];

// ─── Seed ─────────────────────────────────────────────────────────────────────
async function seed() {
  console.log('🚀 Modullar əlavə edilir...\n');
  for (const m of MODULES) {
    const html = buildHTML(m);
    const { rows: [{ max }] } = await query('SELECT MAX(order_index) as max FROM modules');
    const order_index = (max ?? -1) + 1;
    const { rows: [mod] } = await query(
      `INSERT INTO modules (title, description, type, order_index, game_html, pass_score, xp_reward, is_active)
       VALUES ($1, $2, 'game', $3, $4, $5, $6, true) RETURNING id, title`,
      [m.title, m.description, order_index, html, 70, 200]
    );
    console.log(`✅ #${order_index} ${mod.title}`);
  }
  console.log('\n🎉 Bütün 4 modul uğurla əlavə edildi!');
  await pool.end();
}

seed().catch(e => { console.error('❌ Xəta:', e.message); pool.end(); });
