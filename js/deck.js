/* Dinamik web sayfaları sunumu — slayt davranışları (ÖYG213 destesinden uyarlandı): tema, yakınlaştırma, quiz, video. */
(function () {
  var EN = document.documentElement.lang === 'en';
  var ALT = document.querySelector('link[rel="alternate"][hreflang]');
  function t(tr, en) { return EN ? en : tr; }
  var root = document.documentElement;
  var store = {
    get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  };

  // --- Tema ---
  var theme = store.get('yza-theme') || (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  function applyTheme() {
    root.setAttribute('data-theme', theme);
    var b = document.getElementById('b-theme');
    if (b) b.textContent = theme === 'dark' ? '☀' : '☾';
  }
  applyTheme();

  // --- Yakınlaştırma ---
  // Reveal slaytı sabit bir mantıksal boyuta (BASE_W x BASE_H) sığdırıp ölçekler; bu yüzden
  // tarayıcı yakınlaştırması (Ctrl +) yazıyı büyütmez. Çözüm: mantıksal boyutu yakınlaştırma
  // oranına bölüyoruz. Boyut küçülünce Reveal içeriği daha büyük ölçekler; sığmayan slayt kayar.
  // Dar ekranda (telefon) dikey bir mantıksal boyut kullan: yazı okunur kalır, sütunlar alt alta dizilir.
  var narrow = window.matchMedia('(max-width: 700px)').matches;
  var BASE_W = narrow ? 460 : 1280, BASE_H = narrow ? 860 : 720;
  var userZoom = parseFloat(store.get('yza-zoom')) || 1;
  var baseDpr = window.devicePixelRatio || 1;
  function zoom() {
    var browser = (window.devicePixelRatio || 1) / baseDpr;
    return Math.max(0.6, Math.min(3, userZoom * browser));
  }
  function applyZoom() {
    var z = zoom();
    if (window.Reveal && Reveal.isReady()) {
      Reveal.configure({ width: Math.round(BASE_W / z), height: Math.round(BASE_H / z) });
      Reveal.layout();
    }
    var v = document.getElementById('zoomv');
    if (v) v.textContent = Math.round(z * 100) + '%';
  }
  function setZoom(z) {
    userZoom = Math.max(0.6, Math.min(2.5, Math.round(z * 10) / 10));
    store.set('yza-zoom', String(userZoom));
    applyZoom();
  }
  window.addEventListener('resize', applyZoom);

  // --- Araç çubuğu ---
  function buildBar() {
    var bar = document.createElement('div');
    bar.id = 'bar';
    bar.innerHTML =
      '<a href="https://gusanmaz.github.io/yz-destekli-kodlama/tr/" target="_blank" rel="noopener" title="Kitap: Yapay Zekâ Destekli Yazılım Geliştirme" aria-label="Kitabı aç">Kitap</a>' +
      '<button id="b-minus" title="' + t('Yazıyı küçült (-)', 'Smaller text (-)') + '" aria-label="' + t('Yazıyı küçült', 'Smaller text') + '">A−</button>' +
      '<span id="zoomv">100%</span>' +
      '<button id="b-plus" title="' + t('Yazıyı büyüt (+)', 'Larger text (+)') + '" aria-label="' + t('Yazıyı büyüt', 'Larger text') + '">A+</button>' +
      '<button id="b-theme" title="' + t('Koyu / açık tema (T)', 'Dark / light theme (T)') + '" aria-label="' + t('Tema değiştir', 'Toggle theme') + '"></button>' +
      '<button id="b-full" title="' + t('Tam ekran (F)', 'Full screen (F)') + '" aria-label="' + t('Tam ekran', 'Full screen') + '">⛶</button>' +
      (ALT ? '<a id="b-lang" href="' + ALT.getAttribute('href') + '" title="' + t('English version', 'Türkçe sürüm') + '">' + t('EN', 'TR') + '</a>' : '');
    document.body.appendChild(bar);
    var lb = document.getElementById('b-lang');
    if (lb) lb.addEventListener('click', function () { lb.href = ALT.getAttribute('href') + location.hash; });
    var foot = document.createElement('div');
    foot.id = 'foot';
    foot.innerHTML = 'Anadolu Üniversitesi Yapay Zekâ Akademisi 2026 · Dinamik web sayfaları · <b>Güvenç Usanmaz</b> · <a href="https://github.com/gusanmaz">github.com/gusanmaz</a>';
    document.body.appendChild(foot);
    document.getElementById('b-minus').onclick = function () { setZoom(userZoom - 0.1); };
    document.getElementById('b-plus').onclick = function () { setZoom(userZoom + 0.1); };
    document.getElementById('zoomv').ondblclick = function () { setZoom(1); };
    document.getElementById('b-theme').onclick = toggleTheme;
    document.getElementById('b-full').onclick = function () {
      if (document.fullscreenElement) document.exitFullscreen();
      else if (root.requestFullscreen) root.requestFullscreen();
    };
    applyTheme();
  }
  function toggleTheme() {
    theme = theme === 'dark' ? 'light' : 'dark';
    store.set('yza-theme', theme);
    applyTheme();
  }

  // --- Quiz: data-a doğru şıkkın sırası (1'den başlar) ---
  function initQuiz() {
    document.querySelectorAll('.quiz').forEach(function (q) {
      var answer = parseInt(q.getAttribute('data-a'), 10);
      var buttons = q.querySelectorAll('button');
      buttons.forEach(function (b, i) {
        b.setAttribute('data-k', 'ABCDEF'.charAt(i));
        b.addEventListener('click', function (ev) {
          ev.stopPropagation();
          if (q.classList.contains('done')) return;
          q.classList.add('done');
          if (answer) {
            buttons[answer - 1].classList.add('ok');
            if (i !== answer - 1) b.classList.add('no');
          } else {
            b.classList.add('ok'); // tek doğrusu olmayan anket sorusu
          }
          var exp = q.parentElement.querySelector('.exp');
          if (exp) exp.classList.add('show');
          if (window.Reveal) Reveal.layout();
        });
      });
    });
  }

  // --- YouTube: tıklanana kadar yalnızca küçük resim ---
  // Kutunun içine yazılan başlık, küçük resmin üstüne binmesin diye videonun altına taşınır.
  function initYt() {
    document.querySelectorAll('.yt').forEach(function (el) {
      var id = el.getAttribute('data-id'), t = el.getAttribute('data-t') || 0;
      var cap = el.innerHTML.trim();
      if (cap) {
        var wrap = document.createElement('div');
        wrap.className = 'ytw';
        el.parentNode.insertBefore(wrap, el);
        wrap.appendChild(el);
        var p = document.createElement('p');
        p.className = 'ytcap';
        p.innerHTML = cap;
        wrap.appendChild(p);
        el.innerHTML = '';
        el.setAttribute('title', p.textContent);
      }
      el.style.backgroundImage = 'url(assets/img/yt/' + id + '.jpg)';
      el.setAttribute('role', 'button');
      el.setAttribute('tabindex', '0');
      el.setAttribute('aria-label', 'Videoyu oynat');
      function play() {
        if (el.classList.contains('on')) return;
        el.classList.add('on');
        el.innerHTML = '<iframe allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen ' +
          'src="https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1&start=' + t + '"></iframe>';
      }
      el.addEventListener('click', play);
      el.addEventListener('keydown', function (e) { if (e.key === 'Enter') play(); });
    });
  }

  // --- Kod blokları: satır numarası, sığdır, yakınlaştır ---
  // Varsayılan "sığdır": yazı, kod yatay kaydırma olmadan kutuya sığana kadar küçülür (en az %45).
  // − / + elle büyütür ya da küçültür (o zaman taşan kod kayar); ⤢ yeniden sığdırır.
  var FIT_MIN = 0.45;
  function initCode() {
    document.querySelectorAll('.reveal .code').forEach(function (el) {
      if (el.classList.contains('prop')) return;
      var lines = el.textContent.replace(/\s+$/, '').split('\n').length;
      if (lines >= 3 && !el.querySelector(':scope > span.l')) {
        var src = document.createElement('span');
        src.className = 'codesrc';
        while (el.firstChild) src.appendChild(el.firstChild);
        var gut = document.createElement('span');
        gut.className = 'codegut';
        gut.setAttribute('aria-hidden', 'true');
        var nums = [];
        for (var i = 1; i <= lines; i++) nums.push(i);
        gut.textContent = nums.join('\n');
        el.appendChild(gut);
        el.appendChild(src);
        el.classList.add('numbered');
      }
      var wrap = document.createElement('div');
      wrap.className = 'codew';
      el.parentNode.insertBefore(wrap, el);
      wrap.appendChild(el);
      var tools = document.createElement('div');
      tools.className = 'codetools';
      tools.innerHTML =
        '<button data-z="-" title="' + t('Kodu küçült', 'Smaller code') + '" aria-label="' + t('Kodu küçült', 'Smaller code') + '">−</button>' +
        '<button data-z="fit" title="' + t('Kaydırmadan sığdır', 'Fit without scrolling') + '" aria-label="' + t('Kodu kutuya sığdır', 'Fit code to box') + '">⤢</button>' +
        '<button data-z="+" title="' + t('Kodu büyüt', 'Larger code') + '" aria-label="' + t('Kodu büyüt', 'Larger code') + '">+</button>';
      wrap.appendChild(tools);
      el._k = 1;
      el._fit = true;
      tools.addEventListener('click', function (ev) {
        var z = ev.target.getAttribute('data-z');
        if (!z) return;
        ev.stopPropagation();
        if (z === 'fit') { el._fit = true; fitCode(el); }
        else { el._fit = false; setCodeScale(el, el._k * (z === '+' ? 1.15 : 1 / 1.15)); }
      });
    });
  }
  function setCodeScale(el, k) {
    if (el._base === undefined) {
      el.style.fontSize = '';
      el._base = parseFloat(getComputedStyle(el).fontSize);
    }
    el._k = Math.max(0.3, Math.min(2.5, k));
    el.style.fontSize = (el._base * el._k) + 'px';
  }
  function fitCode(el) {
    if (!el.clientWidth) return; // görünmeyen slayt: gösterilince sığdırılır
    setCodeScale(el, 1);
    for (var i = 0; i < 4 && el.scrollWidth > el.clientWidth + 1; i++) {
      setCodeScale(el, Math.max(FIT_MIN, el._k * (el.clientWidth / el.scrollWidth) * 0.99));
      if (el._k <= FIT_MIN) break;
    }
  }
  function fitSlide(slide) {
    if (!slide) return;
    slide.querySelectorAll('.code').forEach(function (el) { if (el._fit) fitCode(el); });
    fitBoxes(slide);
  }
  // Slayt taşıyorsa en uzun kutu (prompt, kod, terminal, tablo) slayta sığacak kadar kısalır ve
  // içinde kaydırılır; slayt büyütüldüğünde (A+) ya da pencere küçüldüğünde de geçerli.
  function fitBoxes(slide) {
    var boxes = [].slice.call(slide.querySelectorAll('.prompt, .code, .term, pre, .tscroll'));
    boxes.forEach(function (k) { if (k._kisa) { k.style.maxHeight = ''; k.classList.remove('kaydir'); k._kisa = false; } });
    slide.classList.remove('tasar');
    for (var t = 0; t < 4; t++) {
      var over = slide.scrollHeight - slide.clientHeight;
      if (over <= 4) return;
      var best = null;
      boxes.forEach(function (k) { if (k.offsetHeight > 140 && (!best || k.offsetHeight > best.offsetHeight)) best = k; });
      if (!best) break;
      var h = Math.max(120, best.offsetHeight - over - 8);
      if (h >= best.offsetHeight) break;
      best.style.maxHeight = h + 'px';
      best.classList.add('kaydir');
      best._kisa = true;
    }
    // Kutular yetmediyse (ör. büyütülmüş düz metin) slaytın kendisi dikeyde kaydırılır
    if (slide.scrollHeight - slide.clientHeight > 4) slide.classList.add('tasar');
  }

  // --- Tartışma süresi: <button class="timer" data-s="120"></button> tıklayınca geri sayar ---
  function fmt(s) { return Math.floor(s / 60) + ':' + ('0' + (s % 60)).slice(-2); }
  function initTimers() {
    document.querySelectorAll('.reveal .timer').forEach(function (b) {
      var total = parseInt(b.getAttribute('data-s'), 10) || 120, left = total, iv = null;
      function show() { b.innerHTML = '<i>⏱</i>' + fmt(left); }
      show();
      b.title = t('Tartışma süresi: başlat / durdur (çift tık: sıfırla)', 'Discussion timer: start / stop (double-click: reset)');
      b.addEventListener('click', function (ev) {
        ev.stopPropagation();
        if (iv) { clearInterval(iv); iv = null; b.classList.remove('run'); return; }
        if (left === 0) { left = total; b.classList.remove('end'); }
        b.classList.add('run');
        iv = setInterval(function () {
          left--; show();
          if (left <= 0) { clearInterval(iv); iv = null; b.classList.remove('run'); b.classList.add('end'); }
        }, 1000);
      });
      b.addEventListener('dblclick', function (ev) {
        ev.stopPropagation();
        clearInterval(iv); iv = null; left = total; b.classList.remove('run', 'end'); show();
      });
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    buildBar();
    initQuiz();
    initYt();
    initCode();
    initTimers();
    Reveal.initialize({
      width: BASE_W, height: BASE_H, margin: 0.04, minScale: 0.2, maxScale: 4,
      hash: true, slideNumber: 'c/t', progress: true, controls: true, controlsTutorial: false,
      center: true, transition: 'fade', transitionSpeed: 'fast', backgroundTransition: 'none',
      scrollActivationWidth: 700,
      plugins: [window.RevealNotes, window.RevealZoom].filter(Boolean),
      keyboard: {
        84: toggleTheme,                                   // T
        187: function () { setZoom(userZoom + 0.1); },     // +
        107: function () { setZoom(userZoom + 0.1); },
        189: function () { setZoom(userZoom - 0.1); },     // -
        109: function () { setZoom(userZoom - 0.1); },
        48: function () { setZoom(1); }                    // 0
      }
    }).then(function () {
      applyZoom();
      fitSlide(Reveal.getCurrentSlide());
      Reveal.on('slidechanged', function (e) { fitSlide(e.currentSlide); document.dispatchEvent(new CustomEvent('k9:slide', { detail: e.currentSlide })); });
      Reveal.on('resize', function () { fitSlide(Reveal.getCurrentSlide()); });
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { fitSlide(Reveal.getCurrentSlide()); });
    });
  });
})();
(function () {
  var EN = document.documentElement.lang === 'en';
  var ALT = document.querySelector('link[rel="alternate"][hreflang]');
  function t(tr, en) { return EN ? en : tr; }
  // Kopyala düğmesi: kod blokları, prompt'lar, terminal kutuları (terminalde yalnızca komutlar kopyalanır)
  (function () {
    function metin(el) {
      if (el.classList.contains('term')) {
        // $ işaretinden sonra gelen metni bir sonraki $ ya da çıktı (.o) başlayana kadar topla
        var cmds = [], cur = null;
        el.childNodes.forEach(function (n) {
          if (n.nodeType === 1 && n.classList.contains('p')) { if (cur !== null) cmds.push(cur); cur = ''; return; }
          if (n.nodeType === 1 && (n.classList.contains('o') || n.classList.contains('e') || n.classList.contains('c'))) { if (cur !== null) cmds.push(cur); cur = null; return; }
          if (cur !== null) cur += n.textContent;
        });
        if (cur !== null) cmds.push(cur);
        cmds = cmds.map(function (t) { return t.replace(/\s+$/, '').replace(/^\s+/, ''); }).filter(Boolean);
        if (cmds.length) return cmds.join('\n');
      }
      var c = el.cloneNode(true);
      c.querySelectorAll('.kopyala').forEach(function (b) { b.remove(); });
      return (c.innerText || c.textContent).replace(/\s+$/, '');
    }
    function kopyala(t) {
      if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(t);
      return new Promise(function (ok, no) {
        var a = document.createElement('textarea'); a.value = t; a.style.position = 'fixed'; a.style.opacity = '0';
        document.body.appendChild(a); a.select();
        try { document.execCommand('copy') ? ok() : no(); } catch (e) { no(e); } a.remove();
      });
    }
    var hedef = '.reveal .prompt, .reveal pre, .reveal .code, .reveal .term';
    document.querySelectorAll(hedef).forEach(function (el) {
      if (el.querySelector(':scope > .kopyala') || el.closest('.kopyala-yok')) return;
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'kopyala'; b.textContent = t('Kopyala', 'Copy');
      b.setAttribute('aria-label', t('Panoya kopyala', 'Copy to clipboard'));
      b.addEventListener('click', function (e) {
        e.preventDefault(); e.stopPropagation();
        kopyala(metin(el)).then(function () {
          b.textContent = t('Kopyalandı ✓', 'Copied ✓'); b.classList.add('ok');
          setTimeout(function () { b.textContent = t('Kopyala', 'Copy'); b.classList.remove('ok'); }, 1600);
        }, function () { b.textContent = t('Kopyalanamadı', 'Copy failed'); });
      });
      el.appendChild(b);
    });
  })();
})();
