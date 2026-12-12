/* Casa Nube · toldo (v9, 12/12/2026) — sin librerías.
   El dueño pidió que las burbujas queden en el inicio y que las otras páginas tengan "otra cosa": el toldo de rayas con
   sus medios círculos (festones), pero con actividad. Cada festón cuelga de la franja como un péndulo unido a sus vecinos:
   - la brisa los mece en ola cada tanto;
   - el cursor los empuja al pasar (y la ola corre hacia los lados);
   - al bajar o subir la página se balancean todos;
   - al tocar uno, salta y suelta un poco de confeti (confeti.js).
   Nada lo anuncia: se descubre solo. Con ?estatico o movimiento reducido queda quieto.
   <div class="toldo" data-toldo="cielo|rosa|menta|sol|pastel" aria-hidden="true"></div> */
(function () {
  const cajas = [...document.querySelectorAll('[data-toldo]')];
  if (!cajas.length) return;
  const quieto = /[?&]estatico/.test(location.search) || matchMedia('(prefers-reduced-motion: reduce)').matches;
  const B = '#FFFFFF';
  const PAL = {
    cielo: ['#4A9BEA', B],
    rosa: ['#FF7DB0', B],
    menta: ['#3FCF9B', B],
    sol: ['#FFC83D', B],
    pastel: ['#F9A8C9', B, '#FFD873', B, '#8FDCC0', B, '#9CCBFF', B, '#C9B6FF', B],
  };

  cajas.forEach(caja => {
    const pal = PAL[caja.dataset.toldo] || PAL.cielo;
    const banda = document.createElement('div'); banda.className = 'toldo-banda';
    const fila = document.createElement('div'); fila.className = 'toldo-fila';
    caja.append(banda, fila);
    let w = 64, fs = [], ang = [], vel = [], n = 0;

    const armar = () => {
      w = parseFloat(getComputedStyle(caja).getPropertyValue('--w')) || 64;
      const paradas = pal.map((c, i) => `${c} ${i * w}px ${(i + 1) * w}px`).join(', ');
      banda.style.background = `repeating-linear-gradient(90deg, ${paradas})`;
      n = Math.ceil(caja.clientWidth / w) + 1;
      fila.innerHTML = '';
      fs = []; ang = []; vel = [];
      for (let i = 0; i < n; i++) {
        const f = document.createElement('i');
        f.style.setProperty('--c', pal[i % pal.length]);
        fila.append(f); fs.push(f);
        // al llegar, el toldo se acomoda con una ola que se apaga
        ang.push(quieto ? 0 : Math.sin(i * .62) * 9); vel.push(0);
      }
      pintar();
    };
    const pintar = () => { for (let i = 0; i < n; i++) fs[i].style.transform = `rotate(${ang[i].toFixed(2)}deg) scaleY(${(1 + Math.min(.18, Math.abs(vel[i]) * .0016)).toFixed(3)})`; };
    armar();
    let ancho = caja.clientWidth;
    addEventListener('resize', () => { if (Math.abs(caja.clientWidth - ancho) > 4) { ancho = caja.clientWidth; armar(); } });
    if (quieto) return;

    /* física: resorte hacia abajo, roce, unión con los vecinos y brisa */
    let raf = 0, antes = 0, t = 0, visible = true, racha = 0, proxRacha = 2.5;
    const paso = ahora => {
      const dt = Math.min(.033, (ahora - antes) / 1000 || .016); antes = ahora; t += dt;
      if (t > proxRacha) { racha = 1; proxRacha = t + 5 + Math.random() * 5; }
      racha *= Math.exp(-dt * .7);
      let energia = 0;
      for (let i = 0; i < n; i++) {
        const izq = i ? ang[i - 1] : 0, der = i < n - 1 ? ang[i + 1] : 0;
        const brisa = racha * 26 * Math.sin(t * 2.2 - i * .45);
        const acc = -70 * ang[i] - 2.6 * vel[i] + 34 * (izq + der - 2 * ang[i]) + brisa;
        vel[i] += acc * dt;
        ang[i] = Math.max(-28, Math.min(28, ang[i] + vel[i] * dt));
        energia += Math.abs(vel[i]) + Math.abs(ang[i]);
      }
      pintar();
      raf = visible && (energia > .4 || racha > .02 || t < proxRacha) ? requestAnimationFrame(paso) : 0;
    };
    const arrancar = () => { if (!raf && visible) { antes = performance.now(); raf = requestAnimationFrame(paso); } };
    new IntersectionObserver(es => { visible = es[0].isIntersecting; if (visible) arrancar(); }).observe(caja);
    arrancar();

    /* el cursor empuja los festones cercanos */
    let px = null, pt = 0;
    addEventListener('pointermove', e => {
      if (e.pointerType === 'touch') return;
      const r = fila.getBoundingClientRect();
      const dentro = e.clientY > r.top - 30 && e.clientY < r.top + w * .5 + 40;
      if (!dentro) { px = null; return; }
      const ahora = performance.now();
      if (px !== null) {
        const vx = (e.clientX - px) / Math.max(8, ahora - pt) * 1000;
        const i0 = Math.floor((e.clientX - r.left) / w);
        for (let k = -2; k <= 2; k++) { const i = i0 + k; if (i >= 0 && i < n) vel[i] += vx * .05 * (1 - Math.abs(k) * .3); }
        arrancar();
      }
      px = e.clientX; pt = ahora;
    }, { passive: true });

    /* al mover la página, el toldo se balancea */
    let ultY = scrollY;
    addEventListener('scroll', () => {
      const d = scrollY - ultY; ultY = scrollY;
      if (!visible || !d) return;
      const f = Math.max(-60, Math.min(60, d * 1.6));
      for (let i = 0; i < n; i++) vel[i] += f * (i % 2 ? 1 : .8);
      arrancar();
    }, { passive: true });

    /* al tocar uno: salta y suelta confeti de sus colores */
    fila.addEventListener('pointerdown', e => {
      const f = e.target.closest('i'); if (!f) return;
      const i = fs.indexOf(f), r = f.getBoundingClientRect();
      vel[i] += (Math.random() < .5 ? -1 : 1) * 420;
      arrancar();
      if (window.CNConfeti) CNConfeti.lanzar(r.left + r.width / 2, r.bottom - 6, { n: 26, fuerza: .6, angulo: -Math.PI / 2, abre: Math.PI * .8, colores: [pal[i % pal.length] === B ? pal[(i + 1) % pal.length] : pal[i % pal.length], '#FFFFFF', '#FFC83D', '#4A9BEA', '#FF7DB0'] });
    });
  });
})();
