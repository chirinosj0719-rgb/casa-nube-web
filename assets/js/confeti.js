/* Casa Nube · confeti (v8, 12/12/2026) — sin librerías.
   CNConfeti.lanzar(x, y, { n, fuerza, angulo, abre }) → explosión desde un punto (coordenadas de la pantalla).
   CNConfeti.lluvia(n) → cae desde arriba (al llegar a "Arma tu fiesta").
   Papelitos que giran y se dan vuelta (se ven de canto), con resistencia del aire. Un solo lienzo fijo que se
   apaga solo cuando no queda nada. Con ?estatico o movimiento reducido no hace nada. */
(function () {
  const quieto = /[?&]estatico/.test(location.search) || matchMedia('(prefers-reduced-motion: reduce)').matches;
  const COL = ['#4A9BEA', '#FFC83D', '#FF7DB0', '#3FCF9B', '#FF8A3D', '#FFFFFF', '#2E6BA8', '#84C4FF'];
  let cv = null, ctx = null, W = 0, H = 0, dpr = 1, ps = [], raf = 0, antes = 0;

  const medir = () => { dpr = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight; cv.width = W * dpr; cv.height = H * dpr; };
  const asegurar = () => {
    if (cv) return;
    cv = document.createElement('canvas'); cv.className = 'confeti-cv'; cv.setAttribute('aria-hidden', 'true');
    document.body.append(cv); ctx = cv.getContext('2d'); medir();
    addEventListener('resize', medir);
  };
  const papel = (x, y, vx, vy, c) => ({
    x, y, vx, vy, c,
    w: 6 + Math.random() * 6, h: 9 + Math.random() * 9,
    rot: Math.random() * 6.283, vr: (Math.random() - .5) * 14,
    giro: Math.random() * 6.283, vg: 5 + Math.random() * 9,
    redondo: Math.random() < .3, t: 0, vida: 2.4 + Math.random() * 1.6, ondea: Math.random() * 6.283,
  });
  const arrancar = () => { if (!raf) { antes = performance.now(); raf = requestAnimationFrame(paso); } };

  function paso(ahora) {
    const dt = Math.min(.034, (ahora - antes) / 1000); antes = ahora;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
    const roce = Math.exp(-2.5 * dt);
    ps = ps.filter(p => {
      p.t += dt;
      p.vx = p.vx * roce + Math.sin(p.t * 3 + p.ondea) * 26 * dt;
      p.vy = (p.vy + 760 * dt) * roce;
      p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt; p.giro += p.vg * dt;
      if (p.t > p.vida || p.y > H + 40) return false;
      const a = Math.min(1, (p.vida - p.t) / .45);
      ctx.save(); ctx.globalAlpha = a; ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.scale(1, Math.cos(p.giro));
      ctx.fillStyle = p.c;
      if (p.redondo) { ctx.beginPath(); ctx.arc(0, 0, p.w * .5, 0, 6.283); ctx.fill(); }
      else ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      // el papel brilla cuando se pone de frente
      if (!p.redondo && Math.cos(p.giro) > .8) { ctx.globalAlpha = a * .35; ctx.fillStyle = '#fff'; ctx.fillRect(-p.w / 2, -p.h / 2, p.w * .45, p.h); }
      ctx.restore();
      return true;
    });
    if (ps.length) raf = requestAnimationFrame(paso);
    else { raf = 0; ctx.clearRect(0, 0, W, H); }
  }

  function lanzar(x, y, o = {}) {
    if (quieto) return;
    asegurar();
    const n = o.n || 60, f = o.fuerza || 1, ang = o.angulo ?? -Math.PI / 2, abre = o.abre ?? Math.PI * .95, col = o.colores || COL;
    for (let i = 0; i < n; i++) {
      const a = ang + (Math.random() - .5) * abre, v = (380 + Math.random() * 620) * f;
      ps.push(papel(x, y, Math.cos(a) * v, Math.sin(a) * v, col[i % col.length]));
    }
    if (ps.length > 700) ps.splice(0, ps.length - 700);
    arrancar();
  }
  function lluvia(n = 140) {
    if (quieto) return;
    asegurar();
    for (let i = 0; i < n; i++) {
      const p = papel(Math.random() * W, -14 - Math.random() * H * .32, (Math.random() - .5) * 120, 150 + Math.random() * 190, COL[i % COL.length]);
      p.vida = 3.4 + Math.random() * 2; ps.push(p);
    }
    arrancar();
  }
  window.CNConfeti = { lanzar, lluvia, quieto };
})();
