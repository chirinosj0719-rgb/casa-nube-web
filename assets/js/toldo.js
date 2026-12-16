/* Casa Nube · toldo de las páginas interiores (v10, 15/12/2026) — sin librerías.
   El toldo ahora es parte del logo (marca v4). En la v9 cada festón giraba y se estiraba por su cuenta y el dueño vio que
   "los medios círculos se mueven mal": se separaban y se deformaban. Ahora el toldo es una sola tela:
   - la franja de rayas y los festones se dibujan en un SVG; cada festón cuelga de dos puntos del borde de la tela
     y comparte esos puntos con sus vecinos, así nunca se separan;
   - cada festón es siempre un medio círculo (no se estira): solo se inclina un poco con la tela;
   - el borde se mueve como una cuerda: la brisa le manda una ola suave cada tanto, el cursor la empuja al pasar
     y al bajar o subir la página se balancea entera;
   - al tocar un festón, la tela salta ahí y suelta un poco de confeti (confeti.js).
   Con ?estatico o movimiento reducido queda quieto.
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
  const NS = 'http://www.w3.org/2000/svg';
  const f1 = v => v.toFixed(1);

  cajas.forEach(caja => {
    const pal = PAL[caja.dataset.toldo] || PAL.cielo;
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('class', 'toldo-tela');
    caja.append(svg);
    let w = 64, banda = 90, n = 0, y = [], v = [], rayas = [], festones = [];

    const armar = () => {
      const cs = getComputedStyle(caja);
      w = parseFloat(cs.getPropertyValue('--w')) || 64;
      const ancho = caja.clientWidth, alto = caja.clientHeight;
      banda = alto - w / 2 - 22; // la caja mide franja + medio festón + 22 px (site.css, .toldo)
      svg.setAttribute('viewBox', `0 0 ${ancho} ${alto}`);
      svg.setAttribute('width', ancho); svg.setAttribute('height', alto);
      n = Math.ceil(ancho / w) + 1;
      svg.textContent = '';
      rayas = []; festones = [];
      y = new Array(n + 1).fill(0); v = new Array(n + 1).fill(0);
      // al llegar, la tela se acomoda con una ola que se apaga
      if (!quieto) for (let j = 0; j <= n; j++) y[j] = Math.sin(j * .55) * 5;
      for (let i = 0; i < n; i++) {
        const c = pal[i % pal.length];
        const r = document.createElementNS(NS, 'path'); r.setAttribute('fill', c);
        const f = document.createElementNS(NS, 'path'); f.setAttribute('fill', c); f.dataset.i = i;
        svg.append(r); rayas.push(r);
        festones.push(f);
      }
      festones.forEach(f => svg.append(f));
      pintar();
    };

    // la raya i va de arriba hasta el borde de la tela; su festón cuelga de los mismos dos puntos (medio círculo exacto)
    const pintar = () => {
      for (let i = 0; i < n; i++) {
        const x0 = i * w, x1 = x0 + w, y0 = banda + y[i], y1 = banda + y[i + 1];
        rayas[i].setAttribute('d', `M${f1(x0)} 0H${f1(x1 + .6)}V${f1(y1)}L${f1(x0)} ${f1(y0)}Z`);
        const r = Math.hypot(x1 - x0, y1 - y0) / 2;
        festones[i].setAttribute('d', `M${f1(x0)} ${f1(y0 - 3)}L${f1(x0)} ${f1(y0)}A${f1(r)} ${f1(r)} 0 0 0 ${f1(x1)} ${f1(y1)}L${f1(x1)} ${f1(y1 - 3)}Z`);
      }
    };
    armar();
    let ancho = caja.clientWidth;
    addEventListener('resize', () => { if (Math.abs(caja.clientWidth - ancho) > 4) { ancho = caja.clientWidth; armar(); } });
    if (quieto) return;

    /* física de cuerda: cada punto vuelve a su sitio, arrastra a sus vecinos (así la ola viaja) y pierde fuerza con el roce */
    let raf = 0, antes = 0, t = 0, visible = true, racha = 0, proxRacha = 2;
    const paso = ahora => {
      const dt = Math.min(.033, (ahora - antes) / 1000 || .016); antes = ahora; t += dt;
      if (t > proxRacha) { racha = 1; proxRacha = t + 5 + Math.random() * 5; }
      racha *= Math.exp(-dt * .8);
      let energia = 0;
      for (let k = 0; k < 2; k++) {
        const h = dt / 2;
        for (let j = 0; j <= n; j++) {
          const izq = j ? y[j - 1] : y[j], der = j < n ? y[j + 1] : y[j];
          const brisa = racha * 70 * Math.sin(t * 2 - j * .42);
          const acc = -38 * y[j] - 3.2 * v[j] + 260 * (izq + der - 2 * y[j]) + brisa;
          v[j] += acc * h;
        }
        for (let j = 0; j <= n; j++) { y[j] = Math.max(-16, Math.min(16, y[j] + v[j] * h)); }
      }
      for (let j = 0; j <= n; j++) energia += Math.abs(v[j]) + Math.abs(y[j]);
      pintar();
      raf = visible && (energia > .3 || racha > .02 || t < proxRacha) ? requestAnimationFrame(paso) : 0;
    };
    const arrancar = () => { if (!raf && visible) { antes = performance.now(); raf = requestAnimationFrame(paso); } };
    new IntersectionObserver(es => { visible = es[0].isIntersecting; if (visible) arrancar(); }).observe(caja);
    arrancar();

    /* el cursor empuja la tela cerca de donde pasa */
    let px = null, pt = 0;
    addEventListener('pointermove', e => {
      if (e.pointerType === 'touch') return;
      const r = caja.getBoundingClientRect();
      const dentro = e.clientY > r.top + banda - 40 && e.clientY < r.top + banda + w * .5 + 30;
      if (!dentro) { px = null; return; }
      const ahora = performance.now();
      if (px !== null) {
        const vx = (e.clientX - px) / Math.max(8, ahora - pt) * 1000;
        const j0 = Math.round((e.clientX - r.left) / w);
        for (let k = -2; k <= 2; k++) { const j = j0 + k; if (j >= 0 && j <= n) v[j] += Math.min(90, Math.abs(vx) * .05) * (1 - Math.abs(k) * .3); }
        arrancar();
      }
      px = e.clientX; pt = ahora;
    }, { passive: true });

    /* al mover la página, la tela se balancea entera */
    let ultY = scrollY;
    addEventListener('scroll', () => {
      const d = scrollY - ultY; ultY = scrollY;
      if (!visible || !d) return;
      const f = Math.max(-40, Math.min(40, d * 1.2));
      for (let j = 0; j <= n; j++) v[j] += f * (.8 + .2 * Math.sin(j * .9));
      arrancar();
    }, { passive: true });

    /* al tocar un festón: la tela salta ahí y suelta confeti de sus colores */
    svg.addEventListener('pointerdown', e => {
      const f = e.target.closest('path[data-i]'); if (!f) return;
      const i = +f.dataset.i, r = f.getBoundingClientRect();
      v[i] += 160; v[i + 1] += 160;
      arrancar();
      const c = pal[i % pal.length];
      if (window.CNConfeti) CNConfeti.lanzar(r.left + r.width / 2, r.bottom - 6, { n: 26, fuerza: .6, angulo: -Math.PI / 2, abre: Math.PI * .8, colores: [c === B ? pal[(i + 1) % pal.length] : c, '#FFFFFF', '#FFC83D', '#4A9BEA', '#FF7DB0'] });
    });
  });
})();
