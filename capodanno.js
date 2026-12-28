/* Capodanno 2027: conto alla rovescia fino a mezzanotte, poi "Buon 2027" con i fuochi.
   Si spegne da solo dal 7 gennaio. In locale si puo provare con ?data=2027-01-01T00:00:05 */
(function () {
  var locale = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  var prova = locale && new URLSearchParams(location.search).get("data");
  var scarto = prova ? new Date(prova).getTime() - Date.now() : 0;
  function adesso() { return Date.now() + scarto; }

  var MEZZANOTTE = new Date(2027, 0, 1).getTime();
  var FINE = new Date(2027, 0, 7).getTime();
  var hero = document.getElementById("top");
  if (!hero || adesso() >= FINE) return;

  var stile = document.createElement("style");
  stile.textContent =
    "#top{--volt:#f5c542}#top .btn-volt{color:#1a1200}" +
    "#cd-barra{position:relative;z-index:2;text-align:center;padding:14px 12px 12px;color:#fff;" +
    "background:linear-gradient(90deg,#0b1020,#1b2450 50%,#0b1020);border-top:1px solid rgba(245,197,66,.45);border-bottom:1px solid rgba(245,197,66,.45)}" +
    "#cd-titolo{font-weight:800;font-size:13px;letter-spacing:.14em;text-transform:uppercase;color:#f5c542}" +
    "#cd-numeri{display:flex;justify-content:center;gap:10px;margin-top:8px}" +
    "#cd-numeri div{min-width:62px;padding:8px 6px;border-radius:12px;background:rgba(255,255,255,.07);border:1px solid rgba(245,197,66,.3)}" +
    "#cd-numeri b{display:block;font-size:24px;line-height:1;font-variant-numeric:tabular-nums}" +
    "#cd-numeri span{font-size:10px;letter-spacing:.1em;text-transform:uppercase;opacity:.7}" +
    "#cd-auguri{font-weight:800;font-size:16px;line-height:1.4}" +
    "#cd-cielo{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:1}";
  document.head.appendChild(stile);

  var barra = document.createElement("div");
  barra.id = "cd-barra";
  hero.parentNode.insertBefore(barra, hero);

  var festa = null, orologio;
  function aggiorna() {
    var manca = MEZZANOTTE - adesso();
    if (manca <= 0) {
      if (festa !== true) {
        festa = true;
        barra.innerHTML = '<div id="cd-auguri">🎆 Buon 2027! Grazie per aver scelto Completini Squadre Calcio 2.0</div>';
        for (var i = 0; i < 4; i++) setTimeout(scoppio, i * 350);
      }
      if (adesso() >= FINE) { clearInterval(orologio); barra.remove(); stile.remove(); cielo && cielo.remove(); }
      return;
    }
    if (festa !== false) {
      festa = false;
      barra.innerHTML = '<div id="cd-titolo">✨ Aspettando il 2027</div><div id="cd-numeri">' +
        ["giorni", "ore", "minuti", "secondi"].map(function (n) { return "<div><b></b><span>" + n + "</span></div>"; }).join("") + "</div>";
    }
    var s = Math.floor(manca / 1000);
    var v = [Math.floor(s / 86400), Math.floor(s / 3600) % 24, Math.floor(s / 60) % 60, s % 60];
    barra.querySelectorAll("b").forEach(function (b, i) { b.textContent = (i && v[i] < 10 ? "0" : "") + v[i]; });
  }

  /* fuochi d'artificio nella parte alta della home: non bloccano i clic e si fermano
     se il telefono chiede meno animazioni o se la home non e sullo schermo */
  var calmo = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var cielo = null, ctx, scintille = [], visibile = true, girando = false;
  var COLORI = ["#f5c542", "#ffe9a3", "#4f8cff", "#ffffff"];
  if (!calmo) {
    cielo = document.createElement("canvas");
    cielo.id = "cd-cielo";
    hero.appendChild(cielo);
    ctx = cielo.getContext("2d");
    new IntersectionObserver(function (e) { visibile = e[0].isIntersecting; }).observe(hero);
  }
  function scoppio() {
    if (!cielo || !visibile || document.hidden) return;
    var w = cielo.width = cielo.clientWidth, h = cielo.clientHeight;
    cielo.height = h;
    var x = w * (0.1 + Math.random() * 0.8), y = Math.min(h, 620) * (0.08 + Math.random() * 0.32);
    var colore = COLORI[Math.floor(Math.random() * COLORI.length)];
    var n = festa ? 70 : 36, forza = festa ? 3.6 : 2.4;
    for (var i = 0; i < n; i++) {
      var a = Math.PI * 2 * i / n, f = forza * (0.45 + Math.random() * 0.55);
      scintille.push({ x: x, y: y, vx: Math.cos(a) * f, vy: Math.sin(a) * f, vita: 1, c: colore });
    }
    if (!girando) { girando = true; requestAnimationFrame(disegna); }
  }
  function disegna() {
    ctx.clearRect(0, 0, cielo.width, cielo.height);
    scintille = scintille.filter(function (p) { return p.vita > 0; });
    scintille.forEach(function (p) {
      p.x += p.vx; p.y += p.vy; p.vx *= 0.975; p.vy = p.vy * 0.975 + 0.035; p.vita -= 0.014;
      ctx.globalAlpha = Math.max(p.vita, 0);
      ctx.fillStyle = p.c;
      ctx.beginPath(); ctx.arc(p.x, p.y, 1.8, 0, 7); ctx.fill();
    });
    ctx.globalAlpha = 1;
    if (scintille.length) requestAnimationFrame(disegna); else girando = false;
  }
  (function ripeti() {
    if (adesso() >= FINE) return;
    scoppio();
    setTimeout(ripeti, festa ? 1100 + Math.random() * 900 : 2800 + Math.random() * 2200);
  })();

  aggiorna();
  orologio = setInterval(aggiorna, 1000);
})();
