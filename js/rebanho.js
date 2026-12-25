(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function rnd(a, b) { return a + Math.random() * (b - a); }

  function palco(tela, cena) {
    var c = tela.getContext('2d'), ligado = false, rodando = false, ult = 0;
    function medir() {
      var r = tela.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2);
      tela.width = r.width * d; tela.height = r.height * d; cena.d = d; cena.L = r.width; cena.A = r.height; cena.medir();
      c.setTransform(d, 0, 0, d, 0, 0); cena.desenha(c);
    }
    function quadro(t) {
      if (!ligado) { rodando = false; return; }
      var dt = Math.min(2.5, (t - ult) / 16.67 || 1); ult = t;
      cena.passo(dt, t); cena.desenha(c); requestAnimationFrame(quadro);
    }
    medir();
    var w = innerWidth, e; addEventListener('resize', function () { if (innerWidth === w) return; w = innerWidth; clearTimeout(e); e = setTimeout(medir, 120); });
    if (calmo) return;
    if (!('IntersectionObserver' in window)) { ligado = rodando = true; requestAnimationFrame(quadro); return; }
    new IntersectionObserver(function (x) {
      ligado = x[x.length - 1].isIntersecting;
      if (ligado && cena.entrou) cena.entrou();
      if (ligado && !rodando) { rodando = true; ult = performance.now(); requestAnimationFrame(quadro); }
    }, { threshold: .15 }).observe(tela);
  }

  /* ---------- desenhos ---------- */
  function ovelha(c, x, y, s, dir, p, cor, traco, cabeca) {
    c.save(); c.translate(x, y); c.scale(s * dir, s);
    c.strokeStyle = cabeca; c.lineWidth = 1.7; c.lineCap = 'round'; c.beginPath();
    [-5.5, -2.5, 3, 6].forEach(function (lx, i) { c.moveTo(lx, 4); c.lineTo(lx + Math.sin(p + i * 1.9) * 2, 11.5); }); c.stroke();
    c.fillStyle = cor; c.strokeStyle = traco; c.lineWidth = 1; c.beginPath();
    [[-7, 0, 4.6], [-3.5, -3.8, 4.8], [2, -4.2, 5], [6.2, -.8, 4.6], [2.5, 3, 4.6], [-3.5, 3, 4.8], [0, 0, 6]].forEach(function (b) { c.moveTo(b[0] + b[2], b[1]); c.arc(b[0], b[1], b[2], 0, 6.284); });
    if (traco) c.stroke(); c.fill();
    c.fillStyle = cabeca; c.beginPath(); c.ellipse(11.5, -3, 4.2, 2.9, .5, 0, 6.284); c.fill();
    c.beginPath(); c.ellipse(8.3, -5.2, 2.6, 1.2, -.5, 0, 6.284); c.fill();
    c.restore();
  }
  function pessoa(c, x, y, s, p, cor, an) {
    c.save(); c.translate(x, y); c.scale(s, s); c.strokeStyle = c.fillStyle = cor; c.lineCap = 'round'; c.lineJoin = 'round';
    c.beginPath(); c.arc(0, -17, 4, 0, 6.284); c.fill();
    c.beginPath(); c.moveTo(-5, -8); c.quadraticCurveTo(-5, -12, 0, -12); c.quadraticCurveTo(5, -12, 5, -8); c.lineTo(4, 3); c.lineTo(-4, 3); c.closePath(); c.fill();
    var k = Math.sin(p) * 3.4 * an; c.lineWidth = 3.3; c.beginPath(); c.moveTo(-1.7, 2); c.lineTo(-2 + k, 13); c.moveTo(1.7, 2); c.lineTo(2 - k, 13); c.stroke();
    c.lineWidth = 2.3; c.beginPath(); c.moveTo(-5.3, -8); c.lineTo(-6.6 - k * .6, 1); c.moveTo(5.3, -8); c.lineTo(6.6 + k * .6, 1); c.stroke();
    c.restore();
  }

  /* ---------- 1. Escrita cuneiforme no barro ---------- */
  (function () {
    var s = '', x, y;
    function cunha(x, y, g, t) { return '<g transform="translate(' + x + ' ' + y + ') rotate(' + g + ') scale(' + t + ')"><path d="M0 -7Q2.500 0 0 7Q6 2.200 30 0Q6 -2.200 0 -7Z" fill="#6B3218"/><path d="M0 7Q6 2.200 30 0Q7 3.400 1 8Z" fill="#CC7C50"/></g>'; }
    for (y = 30; y < 900; y += 96) for (x = 20 + (y % 3) * 8; x < 1600; x += rnd(84, 124)) {
      var n = 1 + Math.floor(rnd(0, 3.6)), g = [0, 90, 90, 0, 45][Math.floor(rnd(0, 5))];
      for (var i = 0; i < n; i++) s += cunha(g === 0 ? x : x + i * 20, g === 0 ? y + i * 18 : y - 10, g, rnd(1.6, 2));
    }
    $('barro').innerHTML = '<svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">' + s + '</svg>';
  })();

  /* ---------- 2. Vinte e três segundos ---------- */
  (function () {
    var b = $('contar'), cx = $('relogio'), seg = $('seg'), li = $('linhas').children, dep = $('depois'), quando = [2, 7, 12, 17, 23], id;
    cx.classList.add('conta');
    b.addEventListener('click', function () {
      clearInterval(id); var t0 = performance.now();
      [].forEach.call(li, function (l) { l.classList.remove('sim'); }); dep.classList.remove('sim');
      b.disabled = true; b.textContent = 'Contando'; seg.textContent = '0';
      id = setInterval(function () {
        var t = (performance.now() - t0) / 1000; seg.textContent = Math.min(23, Math.floor(t));
        quando.forEach(function (q, i) { if (t >= q) li[i].classList.add('sim'); });
        if (t >= 25) { clearInterval(id); dep.classList.add('sim'); b.disabled = false; b.textContent = 'Contar de novo'; }
      }, 100);
    });
  })();

  /* ---------- 3. O rebanho vira povo ---------- */
  var cena2 = {
    v: [], m: calmo ? 1 : 0, t0: 0,
    medir: function () {
      this.esc = this.L < 700 ? 1.25 : 1.75; var n = this.L < 700 ? 30 : 66, L = this.L, A = this.A;
      this.v = []; for (var i = 0; i < n; i++) this.v.push({ x: rnd(20, L - 20), y: rnd(A * .2, A * .88), vx: 0, vy: 0, p: rnd(0, 6), dir: Math.random() < .5 ? -1 : 1, r: rnd(.86, 1.12), z: rnd(0, 1), cor: i % 9 === 0 ? '#E3120B' : '#0B0B0B', ate: 0, par: true });
    },
    entrou: function () { if (!this.t0) this.t0 = performance.now(); },
    passo: function (dt, t) {
      var eu = this, L = this.L, A = this.A, q = (t - this.t0) / 1000;
      this.m = Math.min(1.6, Math.max(0, (q - 1.6) / 2));
      this.v.forEach(function (a) {
        if (t > a.ate) {
          a.par = !a.par; a.ate = t + (a.par ? rnd(2500, 6500) : rnd(2500, 5500));
          if (!a.par) { var am = eu.v[Math.floor(rnd(0, eu.v.length))], junto = Math.random() < .6; a.ax = junto ? am.x + rnd(-1, 1) * 46 : rnd(20, L - 20); a.ay = junto ? am.y + rnd(-10, 10) : rnd(A * .2, A * .88); a.ax = Math.max(20, Math.min(L - 20, a.ax)); }
        }
        var fx = 0, fy = 0;
        if (!a.par) { var dx = a.ax - a.x, dy = a.ay - a.y, d = Math.sqrt(dx * dx + dy * dy); if (d < 6) { a.par = true; a.ate = t + rnd(2500, 6500); } else { fx = dx / d * .05; fy = dy / d * .05; } }
        eu.v.forEach(function (b) { if (b === a) return; var ex = a.x - b.x, ey = (a.y - b.y) * 1.8, s = Math.sqrt(ex * ex + ey * ey) || 1, m = 21 * eu.esc; if (s < m) { fx += ex / s * (1 - s / m) * .12; fy += ey / s * (1 - s / m) * .06; } });
        a.vx = (a.vx + fx * dt) * .93; a.vy = (a.vy + fy * dt) * .93; a.x += a.vx * dt; a.y += a.vy * dt;
        a.x = Math.max(14, Math.min(L - 14, a.x)); a.y = Math.max(A * .16, Math.min(A - 28, a.y));
        a.v = Math.sqrt(a.vx * a.vx + a.vy * a.vy); a.p += a.v * .2 * dt; if (Math.abs(a.vx) > .1) a.dir = a.vx > 0 ? 1 : -1;
      });
    },
    desenha: function (c) {
      var eu = this; c.clearRect(0, 0, this.L, this.A);
      this.v.slice().sort(function (a, b) { return a.y - b.y; }).forEach(function (a) {
        var k = Math.min(1, Math.max(0, (eu.m - a.z * .55) / .4)), s = eu.esc * a.r;
        if (k < 1) { c.globalAlpha = 1 - k; ovelha(c, a.x, a.y, s * .8, a.dir, a.p, '#fff', '#0B0B0B', '#0B0B0B'); }
        if (k > 0) { c.globalAlpha = k; pessoa(c, a.x, a.y, s * (.8 + .2 * k), a.p, a.cor, Math.min(1, (a.v || 0) * 2.2)); }
        c.globalAlpha = 1;
      });
    }
  };
  palco($('gente'), cena2);

  /* ---------- Menu: destaca a parte que está na tela ---------- */
  (function () {
    if (!('IntersectionObserver' in window)) return;
    var ls = document.querySelectorAll('.partes a');
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        ls.forEach(function (l) { if (l.getAttribute('href') === '#' + e.target.id) { if (e.isIntersecting) l.setAttribute('aria-current', 'true'); else l.removeAttribute('aria-current'); } });
      });
    }, { rootMargin: '-45% 0px -54% 0px' });
    ['origem', 'brasil', 'queda', 'libertacao'].forEach(function (i) { io.observe($(i)); });
  })();

  /* ---------- 4. Pix ---------- */
  $('copiar').addEventListener('click', function () {
    var b = this, cod = b.dataset.pix;
    function ok() { b.textContent = 'Código copiado'; setTimeout(function () { b.textContent = 'Copiar código Pix'; }, 3000); }
    function velho() { var t = document.createElement('textarea'); t.value = cod; document.body.appendChild(t); t.select(); var foi = document.execCommand('copy'); t.remove(); if (foi) ok(); else window.prompt('Copie o código Pix:', cod); }
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(cod).then(ok, velho); else velho();
  });
})();
