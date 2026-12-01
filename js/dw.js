/* Dinamik web sayfaları sunumu: rota çubuğu, tıklanınca açılan kartlar ve canlı demolar (Kısım 9 destesinden uyarlandı). */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function relayout() { if (window.Reveal && Reveal.isReady && Reveal.isReady()) Reveal.layout(); }

  /* ---------- Rota: beş durak ---------- */
  var DURAK = [
    { id: 'dinamik', ad: 'Dinamik', ik: '🔄' },
    { id: 'veri', ad: 'Veri', ik: '🗄' },
    { id: 'supabase', ad: 'Supabase', ik: '⚡' },
    { id: 'kolay', ad: 'Kolay yollar', ik: '🧭' },
    { id: 'yayin', ad: 'Yayın', ik: '🚀' },
    { id: 'canli', ad: 'Canlıda', ik: '📈' }
  ];
  function rotaKur() {
    var r = document.createElement('nav');
    r.id = 'rota';
    r.setAttribute('aria-label', 'Sunumun rotası');
    DURAK.forEach(function (d, i) {
      if (i) { var c = document.createElement('span'); c.className = 'cizgi'; r.appendChild(c); }
      var a = document.createElement('a');
      a.setAttribute('data-d', d.id);
      a.title = d.id + ' · ' + d.ad;
      a.innerHTML = '<i>' + d.ik + '</i><b>' + d.ad + '</b>';
      a.addEventListener('click', function () {
        var s = $('.reveal .slides > section.bolum[data-ch="' + d.id + '"]');
        if (s && window.Reveal) Reveal.slide(Reveal.getIndices(s).h);
      });
      r.appendChild(a);
    });
    document.body.appendChild(r);
  }
  function rotaGuncelle(slide) {
    var r = $('#rota'); if (!r || !slide) return;
    var ch = slide.getAttribute('data-ch');
    r.classList.toggle('gizli', !ch || slide.classList.contains('t'));
    var idx = DURAK.findIndex(function (d) { return d.id === ch; });
    if (ch === 'son') idx = DURAK.length;
    $$('a', r).forEach(function (a, i) {
      a.classList.toggle('simdi', i === idx);
      a.classList.toggle('gecti', i < idx);
    });
    $$('.cizgi', r).forEach(function (c, i) { c.classList.toggle('gecti', i < idx); });
  }
  // Bölüm bilgisini (data-ch) bölüm ayırıcıdan sonraki slaytlara yay
  function bolumYay() {
    var cur = null;
    $$('.reveal .slides > section').forEach(function (s) {
      if (s.hasAttribute('data-ch')) cur = s.getAttribute('data-ch');
      else if (cur) s.setAttribute('data-ch', cur);
    });
  }

  /* ---------- Tıklanınca açılan kartlar ---------- */
  function flipKur() {
    $$('.reveal .flip').forEach(function (k) {
      k.setAttribute('tabindex', '0');
      k.setAttribute('role', 'button');
      function ac(e) { e.stopPropagation(); k.classList.toggle('acik'); relayout(); }
      k.addEventListener('click', ac);
      k.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); ac(e); } });
    });
  }

  /* ---------- 1. Üç katman: HTML, CSS, JS ---------- */
  function katmanKur() {
    var box = $('#katman'); if (!box) return;
    var mini = $('.mini', box), cCss = $('#k-css', box), cJs = $('#k-js', box), tes = $('.tesekkur', box);
    var fCss = $('[data-dosya="css"]', box), fJs = $('[data-dosya="js"]', box);
    function guncelle() {
      mini.classList.toggle('css', cCss.checked);
      fCss.querySelector('span:last-child').textContent = cCss.checked ? '200 OK' : '— yüklenmedi';
      fCss.querySelector('span:last-child').className = cCss.checked ? 'd200' : 'dyok';
      fJs.querySelector('span:last-child').textContent = cJs.checked ? '200 OK' : '— yüklenmedi';
      fJs.querySelector('span:last-child').className = cJs.checked ? 'd200' : 'dyok';
      tes.textContent = '';
    }
    [cCss, cJs].forEach(function (c) { c.addEventListener('change', guncelle); c.addEventListener('click', function (e) { e.stopPropagation(); }); });
    $('.mini button', box).addEventListener('click', function (e) {
      e.stopPropagation();
      tes.textContent = cJs.checked ? 'Teşekkürler! 🎉' : '';
      if (!cJs.checked) { tes.textContent = '(hiçbir şey olmadı: davranışı JavaScript belirler)'; tes.style.color = '#888'; } else tes.style.color = '';
    });
    guncelle();
  }

  /* ---------- 2. SQL enjeksiyonu tezgâhı: küçük bir SQL yorumlayıcı ---------- */
  var KULLANICILAR = [
    { id: 1, ad: 'Ayşe', soyad: 'Yılmaz', email: 'ayse@ornek.com' },
    { id: 2, ad: 'Mehmet', soyad: 'Yılmaz', email: 'mehmet@ornek.com' },
    { id: 3, ad: 'Zeynep', soyad: 'Kaya', email: 'zeynep@ornek.com' },
    { id: 4, ad: 'Liam', soyad: "O'Brien", email: 'liam@ornek.ie' },
    { id: 5, ad: 'Elif', soyad: 'Demir', email: 'elif@ornek.com' },
    { id: 6, ad: 'Can', soyad: 'Aksoy', email: 'can@ornek.com' }
  ];
  function lex(sql) {
    var t = [], i = 0;
    while (i < sql.length) {
      var ch = sql[i];
      if (/\s/.test(ch)) { i++; continue; }
      if (sql.substr(i, 2) === '--') break;                // yorum: satırın geri kalanı yok sayılır
      if (ch === "'") {
        var v = '', j = i + 1, kapali = false;
        while (j < sql.length) {
          if (sql[j] === "'") { if (sql[j + 1] === "'") { v += "'"; j += 2; continue; } kapali = true; j++; break; }
          v += sql[j++];
        }
        if (!kapali) throw { msg: 'unrecognized token: "' + sql.slice(i) + '"' };
        t.push({ k: 'str', v: v }); i = j; continue;
      }
      if (/[0-9]/.test(ch)) { var m = /^[0-9]+/.exec(sql.slice(i))[0]; t.push({ k: 'num', v: Number(m) }); i += m.length; continue; }
      if (/[A-Za-zÇĞİÖŞÜçğıöşü_]/.test(ch)) { var w = /^[A-Za-zÇĞİÖŞÜçğıöşü_0-9]+/.exec(sql.slice(i))[0]; t.push({ k: 'id', v: w }); i += w.length; continue; }
      if (ch === '=' || ch === ';' || ch === '*' || ch === '(' || ch === ')') { t.push({ k: ch }); i++; continue; }
      if (ch === '<' && sql[i + 1] === '>') { t.push({ k: '<>' }); i += 2; continue; }
      throw { msg: 'unrecognized token: "' + ch + '"' };
    }
    return t;
  }
  function calistir(sql) {
    var t = lex(sql), p = 0;
    function bak() { return t[p]; }
    function kw(w) { var x = t[p]; return x && x.k === 'id' && x.v.toUpperCase() === w; }
    function bekle(w) { if (!kw(w)) throw { msg: 'near "' + tokStr(t[p]) + '": syntax error' }; p++; }
    function tokStr(x) { return !x ? '' : x.k === 'str' ? "'" + x.v + "'" : x.k === 'id' || x.k === 'num' ? String(x.v) : x.k; }
    bekle('SELECT');
    if (!bak() || bak().k !== '*') throw { msg: 'near "' + tokStr(bak()) + '": syntax error' }; p++;
    bekle('FROM'); if (!bak() || bak().k !== 'id') throw { msg: 'syntax error' }; p++;
    bekle('WHERE');
    function operand() {
      var x = t[p];
      if (!x) throw { msg: 'incomplete input' };
      if (x.k === 'str' || x.k === 'num') { p++; return function () { return x.v; }; }
      if (x.k === 'id' && ['id', 'ad', 'soyad', 'email'].indexOf(x.v) >= 0) { p++; return function (r) { return r[x.v]; }; }
      throw { msg: 'near "' + tokStr(x) + '": syntax error' };
    }
    function faktor() {
      var a = operand(), x = t[p];
      if (!x || (x.k !== '=' && x.k !== '<>')) throw { msg: 'near "' + tokStr(x) + '": syntax error' };
      p++; var b = operand(), op = x.k;
      return function (r) { var va = a(r), vb = b(r); return op === '=' ? String(va) === String(vb) : String(va) !== String(vb); };
    }
    function terim() { var f = faktor(); while (kw('AND')) { p++; var g = faktor(), f0 = f; f = (function (f1, g1) { return function (r) { return f1(r) && g1(r); }; })(f0, g); } return f; }
    function ifade() { var f = terim(); while (kw('OR')) { p++; var g = terim(), f0 = f; f = (function (f1, g1) { return function (r) { return f1(r) || g1(r); }; })(f0, g); } return f; }
    var kosul = ifade();
    if (bak() && bak().k === ';') { p++; if (p < t.length) throw { msg: 'You can only execute one statement at a time.', ikinci: true }; }
    if (p < t.length) throw { msg: 'near "' + tokStr(t[p]) + '": syntax error' };
    return KULLANICILAR.filter(kosul);
  }
  function tablo(rows) {
    if (!rows.length) return '<div class="bos">0 satır döndü</div>';
    return '<table><tr><th>id</th><th>ad</th><th>soyad</th><th>email</th></tr>' + rows.map(function (r) {
      return '<tr class="yeni"><td>' + r.id + '</td><td>' + esc(r.ad) + '</td><td>' + esc(r.soyad) + '</td><td>' + esc(r.email) + '</td></tr>';
    }).join('') + '</table>';
  }
  function sqliKur() {
    var box = $('#sqli'); if (!box) return;
    var inp = $('input', box), qU = $('.q.u', box), qS = $('.q.g', box), rU = $('.r.u', box), rS = $('.r.g', box), sU = $('.sonuc.u', box), sS = $('.sonuc.g', box);
    function guncelle() {
      var v = inp.value;
      var sql = "SELECT * FROM kullanicilar WHERE soyad = '" + v + "'";
      qU.innerHTML = esc("SELECT * FROM kullanicilar WHERE soyad = '") + '<span class="inj">' + esc(v) + '</span>' + esc("'");
      qS.innerHTML = esc('SELECT * FROM kullanicilar WHERE soyad = ?') + '\n<span class="c">-- değer ayrı gider:</span> <span class="par">' + esc(JSON.stringify([v])) + '</span>';
      try {
        var rows = calistir(sql);
        var hepsi = rows.length === KULLANICILAR.length && KULLANICILAR.filter(function (r) { return r.soyad === v; }).length !== rows.length;
        sU.textContent = rows.length + ' satır' + (hepsi ? ' · bütün tablo açığa çıktı!' : '');
        sU.className = 'sonuc u ' + (hepsi ? 'bad' : '');
        rU.innerHTML = tablo(rows);
      } catch (e) {
        sU.textContent = e.ikinci ? 'Sürücü ikinci komutu reddetti' : 'SQL hatası: sorgu bozuldu';
        sU.className = 'sonuc u bad';
        rU.innerHTML = '<div class="hata">' + esc(e.msg || 'syntax error') + '</div>' + (e.ikinci ? '<p class="xs" style="margin-top:6px">Python\'un sqlite3 modülü tek komut çalıştırır; ama başka sürücüler ve <code>executescript</code> ikinci komutu da çalıştırabilir.</p>' : '');
      }
      var g = KULLANICILAR.filter(function (r) { return r.soyad === v; });
      sS.textContent = g.length + ' satır';
      sS.className = 'sonuc g good';
      rS.innerHTML = tablo(g);
      relayout();
    }
    inp.addEventListener('input', guncelle);
    inp.addEventListener('keydown', function (e) { e.stopPropagation(); });
    $$('[data-v]', box).forEach(function (b) {
      b.addEventListener('click', function (e) { e.stopPropagation(); inp.value = b.getAttribute('data-v'); guncelle(); });
    });
    guncelle();
  }

  /* ---------- 3. RLS simülatörü ---------- */
  var NOTLAR = [
    { id: 1, metin: 'Ödevi teslim et', sahip: 'ayse' },
    { id: 2, metin: 'Docker notlarını tekrar et', sahip: 'ayse' },
    { id: 3, metin: 'Proje toplantısı 14.00', sahip: 'mehmet' },
    { id: 4, metin: 'Süt, ekmek, yumurta', sahip: 'mehmet' }
  ];
  var KIM = {
    ayse: { ad: 'Ayşe (giriş yaptı)', jwt: 'Bearer eyJ…(Ayşe)', anahtar: 'sb_publishable_…', uid: 'ayse' },
    mehmet: { ad: 'Mehmet (giriş yaptı)', jwt: 'Bearer eyJ…(Mehmet)', anahtar: 'sb_publishable_…', uid: 'mehmet' },
    meraklı: { ad: 'Meraklı biri (oturum yok)', jwt: '(yok)', anahtar: 'sb_publishable_…', uid: null },
    sunucu: { ad: 'Sunucu (secret anahtar)', jwt: '(yok)', anahtar: 'sb_secret_…', uid: null, gizli: true }
  };
  function rlsKur() {
    var box = $('#rls'); if (!box) return;
    var st = { rls: true, kural: true, kim: 'ayse' };
    function guncelle() {
      $$('[data-rls]', box).forEach(function (b) { b.classList.toggle('on', String(st.rls) === b.getAttribute('data-rls')); });
      $$('[data-kural]', box).forEach(function (b) { b.classList.toggle('on', String(st.kural) === b.getAttribute('data-kural')); b.disabled = !st.rls; b.style.opacity = st.rls ? 1 : .4; });
      $$('[data-kim]', box).forEach(function (b) { b.classList.toggle('on', st.kim === b.getAttribute('data-kim')); });
      var k = KIM[st.kim];
      $('.istek', box).innerHTML = esc('GET https://projeniz.supabase.co/rest/v1/notlar?select=*') + '\n' +
        esc('apikey: ') + '<span class="par">' + esc(k.anahtar) + '</span>\n' + esc('Authorization: ') + '<span class="par">' + esc(k.jwt) + '</span>';
      var rows, neden;
      if (k.gizli) { rows = NOTLAR; neden = 'Secret anahtar RLS\'i atlar: her şeyi görür. Bu yüzden yalnızca sunucuda durur.'; }
      else if (!st.rls) { rows = NOTLAR; neden = 'RLS kapalı: adresi ve herkese açık anahtarı bilen herkes bütün tabloyu okur.'; }
      else if (!st.kural) { rows = []; neden = 'RLS açık ama hiç kural yok: güvenli ama işe yaramaz, herkes boş dizi alır.'; }
      else if (!k.uid) { rows = []; neden = 'auth.uid() boş: hiçbir satır kurala uymaz.'; }
      else { rows = NOTLAR.filter(function (n) { return n.sahip === k.uid; }); neden = 'Kural: using ( auth.uid() = user_id ). Herkes yalnızca kendi satırlarını görür.'; }
      var tehlike = (rows.length === NOTLAR.length && !k.gizli);
      $('.sonuc', box).textContent = rows.length + ' satır döndü';
      $('.sonuc', box).className = 'sonuc ' + (tehlike ? 'bad' : 'good');
      $('.neden', box).textContent = neden;
      $('.r', box).innerHTML = rows.length ? '<table><tr><th>id</th><th>metin</th><th>user_id</th></tr>' + rows.map(function (n) {
        return '<tr class="yeni"><td>' + n.id + '</td><td>' + esc(n.metin) + '</td><td>' + (n.sahip === 'ayse' ? '31f6…(Ayşe)' : '8a02…(Mehmet)') + '</td></tr>';
      }).join('') + '</table>' : '<div class="bos">[ ]  boş dizi</div>';
      relayout();
    }
    box.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b || b.disabled) return;
      e.stopPropagation();
      if (b.hasAttribute('data-rls')) st.rls = b.getAttribute('data-rls') === 'true';
      if (b.hasAttribute('data-kural')) st.kural = b.getAttribute('data-kural') === 'true';
      if (b.hasAttribute('data-kim')) st.kim = b.getAttribute('data-kim');
      guncelle();
    });
    guncelle();
  }

  /* ---------- 4. Şifre kırma süresi (kitaptaki ölçümler) ---------- */
  // Bir dizüstü bilgisayarın tek çekirdeğinde: 1 milyon aday MD5'te 0,3 s, Argon2id'de ~6 saat.
  var ALG = {
    md5: { ad: 'MD5', t: 0.3 / 1e6, tuz: false },
    md5t: { ad: 'MD5 + tuz', t: 0.3 / 1e6, tuz: true },
    argon: { ad: 'Argon2id (tuzlu)', t: 6 * 3600 / 1e6, tuz: true }
  };
  function insanca(s) {
    if (s < 1) return (s * 1000).toLocaleString('tr-TR', { maximumFractionDigits: 0 }) + ' ms';
    if (s < 60) return s.toLocaleString('tr-TR', { maximumFractionDigits: 1 }) + ' saniye';
    if (s < 3600) return (s / 60).toLocaleString('tr-TR', { maximumFractionDigits: 1 }) + ' dakika';
    if (s < 86400) return (s / 3600).toLocaleString('tr-TR', { maximumFractionDigits: 1 }) + ' saat';
    if (s < 86400 * 365) return (s / 86400).toLocaleString('tr-TR', { maximumFractionDigits: s < 86400 * 10 ? 1 : 0 }) + ' gün';
    return (s / 86400 / 365).toLocaleString('tr-TR', { maximumFractionDigits: 0 }) + ' yıl';
  }
  function hashKur() {
    var box = $('#hash'); if (!box) return;
    var st = { alg: 'argon', kul: 1000 };
    var sl = $('input[type=range]', box), kv = $('.kul', box);
    var KUL = [1, 10, 100, 1000, 10000, 100000, 1000000];
    function guncelle() {
      st.kul = KUL[+sl.value];
      kv.textContent = st.kul.toLocaleString('tr-TR');
      $$('[data-alg]', box).forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-alg') === st.alg); });
      var a = ALG[st.alg], aday = 1e6;
      var sure = a.tuz ? a.t * aday * st.kul : a.t * aday;
      var el = $('.sure', box);
      el.textContent = insanca(sure);
      el.className = 'sure ' + (sure > 86400 * 30 ? 'good' : 'bad');
      $('.aciklama', box).innerHTML = a.tuz
        ? 'Tuz her kullanıcıda farklı: 1 milyonluk liste <b>her kullanıcı için ayrı</b> özetlenir → ' + insanca(a.t * aday) + ' × ' + st.kul.toLocaleString('tr-TR') + ' kullanıcı.'
        : 'Tuz yok: liste <b>bir kez</b> özetlenir, bütün kullanıcıların özetleriyle karşılaştırılır. Kullanıcı sayısı süreyi değiştirmez.';
      relayout();
    }
    sl.addEventListener('input', guncelle);
    sl.addEventListener('keydown', function (e) { e.stopPropagation(); });
    box.addEventListener('click', function (e) { var b = e.target.closest('[data-alg]'); if (!b) return; e.stopPropagation(); st.alg = b.getAttribute('data-alg'); guncelle(); });
    guncelle();
  }

  /* ---------- 5. Kontrast tezgâhı (WCAG bağıl parlaklık) ---------- */
  function hex2rgb(h) { h = h.replace('#', ''); if (h.length === 3) h = h.split('').map(function (c) { return c + c; }).join(''); return [0, 2, 4].map(function (i) { return parseInt(h.substr(i, 2), 16); }); }
  function lum(rgb) { var a = rgb.map(function (v) { v /= 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); return 0.2126 * a[0] + 0.7152 * a[1] + 0.0722 * a[2]; }
  function oran(a, b) { var l1 = lum(hex2rgb(a)), l2 = lum(hex2rgb(b)); var hi = Math.max(l1, l2), lo = Math.min(l1, l2); return (hi + 0.05) / (lo + 0.05); }
  function rgb2hsl(r, g, b) { r /= 255; g /= 255; b /= 255; var mx = Math.max(r, g, b), mn = Math.min(r, g, b), h, s, l = (mx + mn) / 2; if (mx === mn) { h = s = 0; } else { var d = mx - mn; s = l > .5 ? d / (2 - mx - mn) : d / (mx + mn); h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h /= 6; } return [h, s, l]; }
  function hsl2hex(h, s, l) { function f(p, q, t) { if (t < 0) t += 1; if (t > 1) t -= 1; if (t < 1 / 6) return p + (q - p) * 6 * t; if (t < 1 / 2) return q; if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6; return p; } var r, g, b; if (s === 0) { r = g = b = l; } else { var q = l < .5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q; r = f(p, q, h + 1 / 3); g = f(p, q, h); b = f(p, q, h - 1 / 3); } return '#' + [r, g, b].map(function (v) { return ('0' + Math.round(v * 255).toString(16)).slice(-2); }).join(''); }
  function kontrastKur() {
    var box = $('#kontrast'); if (!box) return;
    var on = $('#k-on', box), arka = $('#k-arka', box), ac = $('#k-acik', box), ornek = $('.ornekmetin', box);
    var hsl = null;
    function ciz() {
      var r = oran(on.value, arka.value);
      var kes = Math.floor(r * 100) / 100;            // WebAIM gibi iki basamağa kes
      $('.oran', box).textContent = kes.toLocaleString('tr-TR', { minimumFractionDigits: 2 }) + ' : 1';
      ornek.style.color = on.value; ornek.style.background = arka.value;
      $('.hexler', box).textContent = on.value.toUpperCase() + ' / ' + arka.value.toUpperCase();
      [['.e1', 4.5], ['.e2', 3], ['.e3', 7]].forEach(function (e) { var d = $(e[0], box); var ok = r >= e[1]; d.className = e[0].slice(1) + ' ' + (ok ? 'ok' : 'no'); d.querySelector('i').textContent = ok ? '✓ geçer' : '✗ kalır'; });
      relayout();
    }
    function onDegisti() { var c = hex2rgb(on.value); hsl = rgb2hsl(c[0], c[1], c[2]); ac.value = Math.round(hsl[2] * 100); ciz(); }
    on.addEventListener('input', onDegisti);
    arka.addEventListener('input', ciz);
    ac.addEventListener('input', function () { if (!hsl) onDegisti(); on.value = hsl2hex(hsl[0], hsl[1], ac.value / 100); ciz(); });
    [on, arka, ac].forEach(function (i) { i.addEventListener('keydown', function (e) { e.stopPropagation(); }); });
    $$('[data-on]', box).forEach(function (b) {
      b.addEventListener('click', function (e) { e.stopPropagation(); on.value = b.getAttribute('data-on'); arka.value = b.getAttribute('data-arka'); onDegisti(); });
    });
    onDegisti();
  }

  /* ---------- 6. Tip ölçeği ---------- */
  function olcekKur() {
    var box = $('#olcek'); if (!box) return;
    var taban = $('#o-taban', box), orn = $('#o-oran', box), liste = $('.olcek', box);
    var ADLAR = ['gövde', 'ara başlık', 'h3', 'h2', 'h1', 'büyük başlık'];
    function ciz() {
      var b = +taban.value, r = +orn.value;
      $('.tv', box).textContent = b + ' px';
      liste.innerHTML = ADLAR.map(function (ad, i) {
        var px = Math.round(b * Math.pow(r, i));
        return '<div><span>' + px + ' px</span><span style="font-size:' + px + 'px">' + (i ? 'Pijamalı hasta yağız şoföre' : 'Pijamalı hasta yağız şoföre çabucak güvendi. (' + ad + ')') + '</span></div>';
      }).reverse().join('');
      $('.dizi', box).textContent = ADLAR.map(function (_, i) { return Math.round(b * Math.pow(r, i)); }).join(' · ');
      relayout();
    }
    [taban, orn].forEach(function (i) { i.addEventListener('input', ciz); i.addEventListener('change', ciz); i.addEventListener('keydown', function (e) { e.stopPropagation(); }); });
    ciz();
  }

  /* ---------- 7. Yayın yolu seçici ---------- */
  /* ---------- Yol seçici: kitabın 34.8 bölümündeki üç soru ---------- */
  var YOL_SORU = ['program', 'veri', 'zaman'];
  var YOL_SONUC = {
    program: ['Docker imajı: Render ya da Fly.io', 'Programınız her istekte sunucuda çalışıyor. İmajı önce yerelde docker run ile deneyin. Ücretsiz planda uyuma, ücretli planda fatura var. Sırlar ortam değişkeninde mi, port ayarı doğru mu?'],
    veri: ['Statik sayfa + Supabase', 'Sunucu yazmanız gerekmez: sayfa Netlify, Vercel ya da Pages\'te; veri ve giriş Supabase\'te. Bedeli: yanlış bir RLS kuralı veriyi herkese açar. İkinci bir hesapla deneyin.'],
    zaman: ['Statik sayfa + GitHub Actions (zamanlanmış JSON)', 'Herkes aynı veriyi görüyor ama veri arada bir yenileniyor: Actions belli saatlerde betiği çalıştırır, JSON üretir, siteyi yeniden yayınlar. Veri anlık değil; zamanlama gecikebilir.'],
    yok: ['Yalnız statik sayfa: Netlify, Vercel, GitHub Pages', 'Sunucu, veritabanı, zamanlama yok. Klasörü yükleyin, adres hazır. Yeni sürümü siz yayımlarsınız.']
  };
  function yolKur() {
    var box = $('#yol'); if (!box) return;
    var st = { program: null, veri: null, zaman: null };
    function sonuc() {
      for (var i = 0; i < YOL_SORU.length; i++) {
        var k = YOL_SORU[i];
        if (st[k] === null) return null;
        if (st[k] === 'evet') return YOL_SONUC[k];
      }
      return YOL_SONUC.yok;
    }
    function guncelle() {
      $$('[data-s]', box).forEach(function (b) { var p = b.getAttribute('data-s').split(':'); b.classList.toggle('on', st[p[0]] === p[1]); });
      var acik = true;
      YOL_SORU.forEach(function (k) {
        var r = $('.soru-satir[data-k="' + k + '"]', box);
        r.style.opacity = acik ? 1 : .3; r.style.pointerEvents = acik ? '' : 'none';
        if (st[k] !== 'hayir') acik = false;
      });
      var o = sonuc(), el = $('.oneri', box);
      if (o) { el.style.display = ''; el.innerHTML = '<b class="bas">→ ' + esc(o[0]) + '</b>' + esc(o[1]); } else el.style.display = 'none';
      relayout();
    }
    box.addEventListener('click', function (e) {
      var b = e.target.closest('[data-s]'); if (!b) return; e.stopPropagation();
      var p = b.getAttribute('data-s').split(':'); st[p[0]] = p[1];
      var sonra = false;
      YOL_SORU.forEach(function (k) { if (sonra) st[k] = null; if (k === p[0]) sonra = true; });
      guncelle();
    });
    guncelle();
  }

  document.addEventListener('DOMContentLoaded', function () {
    bolumYay();
    rotaKur();
    flipKur();
    sqliKur(); rlsKur(); yolKur();
    (function bekle() {
      if (!(window.Reveal && Reveal.isReady && Reveal.isReady())) return setTimeout(bekle, 50);
      rotaGuncelle(Reveal.getCurrentSlide());
      Reveal.on('slidechanged', function (e) { rotaGuncelle(e.currentSlide); });
    })();
  });
})();
