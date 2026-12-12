/* Casa Nube · sitio · interacción (sin librerías)
   v4 (08/12/2026): referencias leapcreativestudio.com y livenationentertainment.com.
   v5 (11/12/2026): banderines, ideas de temáticas y "Arma tu fiesta" (armar.js + vista3d.js).
   v6 (11/12/2026): fiestas de ejemplo con vista previa 3D (ejemplos.js), paso a paso y toldo que rebota.
   Toldo que se recoge en la portada, carrusel de fotos con miniaturas, foto que sigue al cursor en los
   servicios y fotos del evento que entran a distintas velocidades al bajar (sin secuestrar el scroll).
   ?estatico o prefers-reduced-motion apagan el movimiento. */
(function () {
  const raiz = document.documentElement;
  const quieto = /[?&]estatico/.test(location.search) || matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!quieto) raiz.classList.add('js');
  const $ = (s, c = document) => c.querySelector(s), $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const CFG = window.CN_CONFIG || { whatsapp: '51900000000' };
  const flecha = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6"/></svg>';

  /* palabras que suben */
  $$('.palabras').forEach(el => {
    let i = 0;
    const partir = nodo => [...nodo.childNodes].forEach(n => {
      if (n.nodeType === 3) {
        const f = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach(p => {
          if (!p) return;
          if (/^\s+$/.test(p)) { f.append(' '); return; }
          const w = document.createElement('span'); w.className = 'w';
          w.innerHTML = `<span style="--i:${i++}">${p}</span>`; f.append(w);
        });
        n.replaceWith(f);
      } else if (n.nodeType === 1 && n.tagName !== 'BR') partir(n);
    });
    partir(el);
  });
  requestAnimationFrame(() => requestAnimationFrame(() => document.body.classList.add('listo')));

  /* menú de celular */
  const bt = $('#navMenu'), hoja = $('#navHoja');
  if (bt && hoja) {
    const poner = abre => { bt.setAttribute('aria-expanded', abre); hoja.hidden = !abre; bt.setAttribute('aria-label', abre ? 'Cerrar menú' : 'Abrir menú'); document.body.style.overflow = abre ? 'hidden' : ''; };
    bt.addEventListener('click', () => poner(hoja.hidden));
    addEventListener('keydown', e => { if (e.key === 'Escape' && !hoja.hidden) { poner(false); bt.focus(); } });
    matchMedia('(min-width: 961px)').addEventListener('change', e => { if (e.matches) poner(false); });
  }

  /* aparecer al bajar */
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visto'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
  $$('.reveal, .ef').forEach(el => io.observe(el));

  /* toldo: franjas a rayas con el borde en ondas */
  const toldos = $$('[data-toldo]');
  const armarToldo = el => {
    const fr = parseFloat(getComputedStyle(raiz).getPropertyValue('--franja')) || 58;
    let n = Math.max(7, Math.round((el.clientWidth || innerWidth) / fr));
    if (n % 2 === 0) n++;
    if (el.children.length !== n) el.innerHTML = Array.from({ length: n }, (_, k) => `<i style="--k:${k};--dk:${Math.abs(k - (n - 1) / 2)}"></i>`).join('');
  };
  toldos.forEach(armarToldo);
  let anchoAntes = innerWidth;
  addEventListener('resize', () => { if (Math.abs(innerWidth - anchoAntes) > 30) { anchoAntes = innerWidth; toldos.forEach(armarToldo); } });
  const bajar = el => { el.dataset.e = 'arriba'; void el.offsetHeight; requestAnimationFrame(() => requestAnimationFrame(() => { el.dataset.e = ''; })); };
  if (!quieto) {
    toldos.filter(el => !el.closest('[data-portada]')).forEach(el => {
      if (!el.hasAttribute('data-al-ver')) { bajar(el); return; }
      el.dataset.e = 'arriba';
      const o = new IntersectionObserver(es => { if (es[0].isIntersecting) { el.dataset.e = ''; o.disconnect(); } }, { threshold: .25 });
      o.observe(el.parentElement);
    });
  }

  /* portada: el toldo se recoge (primera visita) o baja, y luego rotan las fotos */
  const portada = $('[data-portada]');
  if (portada) {
    const t = $('[data-toldo]', portada), pfs = $$('.pf', portada), pms = $$('.pm', portada);
    const DUR = 6500;
    let i = 0, iv = 0, visible = true;
    const cargar = f => { const im = f && $('img', f); if (im && im.dataset.src) { im.srcset = im.dataset.srcset; im.src = im.dataset.src; delete im.dataset.src; delete im.dataset.srcset; } };
    const ir = n => {
      cargar(pfs[n]); cargar(pfs[(n + 1) % pfs.length]);
      pfs.forEach((f, k) => f.classList.toggle('on', k === n));
      pms.forEach((b, k) => b.setAttribute('aria-pressed', k === n));
      i = n;
    };
    const auto = () => { clearInterval(iv); if (!quieto) iv = setInterval(() => { if (visible && !document.hidden) ir((i + 1) % pfs.length); }, DUR); };
    pms.forEach((b, k) => { b.style.setProperty('--dur', DUR + 'ms'); b.addEventListener('click', () => { ir(k); auto(); }); });
    new IntersectionObserver(es => { visible = es[0].isIntersecting; }).observe(portada);
    addEventListener('load', () => setTimeout(() => pfs.forEach(cargar), 600));
    const abrir = () => { portada.classList.add('abierta'); cargar(pfs[1]); auto(); };
    if (raiz.classList.contains('toldo-intro')) {
      try { sessionStorage.setItem('cn-toldo', '1'); } catch (e) { /* sin almacenamiento */ }
      t.dataset.e = 'arriba'; void t.offsetHeight;
      requestAnimationFrame(() => requestAnimationFrame(() => {
        t.dataset.e = 'cubre';
        setTimeout(() => {
          raiz.classList.remove('toldo-intro');
          t.dataset.e = '';
          setTimeout(abrir, 420);
        }, 520 + t.children.length * 14 + 160);
      }));
    } else {
      if (!quieto) bajar(t);
      setTimeout(abrir, quieto ? 0 : 160);
    }
  }

  /* servicios: la foto de cada fila sigue al cursor */
  $$('[data-filas]').forEach(lista => {
    if (!matchMedia('(hover: hover) and (min-width: 861px)').matches) return;
    const caja = document.createElement('div'), dentro = document.createElement('div');
    caja.className = 'filas-foto'; caja.setAttribute('aria-hidden', 'true'); caja.append(dentro);
    const filas = $$('.fila', lista);
    filas.forEach(f => { const im = $('img', f); if (!im) return; const c = im.cloneNode(); c.removeAttribute('loading'); dentro.append(c); f._foto = c; });
    document.body.append(caja);
    let x = 0, y = 0, tx = 0, ty = 0, raf = 0;
    const colocar = () => {
      const w = caja.offsetWidth, h = caja.offsetHeight;
      const px = Math.min(x + 36, innerWidth - w - 16), py = Math.min(Math.max(y - h / 2, 16), innerHeight - h - 16);
      caja.style.transform = `translate3d(${px}px, ${py}px, 0)`;
    };
    const mover = () => {
      x += (tx - x) * (quieto ? 1 : .18); y += (ty - y) * (quieto ? 1 : .18); colocar();
      raf = Math.abs(tx - x) + Math.abs(ty - y) > .5 ? requestAnimationFrame(mover) : 0;
    };
    lista.addEventListener('pointermove', e => { tx = e.clientX; ty = e.clientY; if (!raf) raf = requestAnimationFrame(mover); });
    filas.forEach(f => f.addEventListener('pointerenter', e => {
      if (!caja.classList.contains('ver')) { x = tx = e.clientX; y = ty = e.clientY; colocar(); }
      caja.classList.add('ver');
      $$('img', dentro).forEach(im => im.classList.toggle('on', im === f._foto));
    }));
    lista.addEventListener('pointerleave', () => caja.classList.remove('ver'));
    addEventListener('scroll', () => caja.classList.remove('ver'), { passive: true });
  });

  /* fotos del evento a distintas velocidades y banda con paralaje (solo escritorio) */
  const vel = $$('[data-vel]'), bandas = $$('[data-banda] > img');
  if (!quieto && (vel.length || bandas.length)) {
    const mq = matchMedia('(min-width: 861px)');
    let pend = false;
    const pintar = () => {
      pend = false;
      const vh = innerHeight;
      vel.forEach(e => {
        if (!mq.matches) { e.style.translate = ''; return; }
        const r = e.parentElement.getBoundingClientRect();
        if (r.bottom < -200 || r.top > vh + 200) return;
        e.style.translate = `0 ${(-(r.top + r.height / 2 - vh / 2) * +e.dataset.vel).toFixed(1)}px`;
      });
      bandas.forEach(im => {
        const r = im.parentElement.getBoundingClientRect();
        if (r.bottom < 0 || r.top > vh) return;
        const lim = r.height * .055, d = -(r.top + r.height / 2 - vh / 2) * .1;
        im.style.translate = `0 ${Math.max(-lim, Math.min(lim, d)).toFixed(1)}px`;
      });
    };
    const pedir = () => { if (!pend) { pend = true; requestAnimationFrame(pintar); } };
    addEventListener('scroll', pedir, { passive: true }); addEventListener('resize', pedir); pintar();
  }

  /* banderines: dos cuerdas que cuelgan de lado a lado, con banderitas de colores que se mecen */
  const COL_FIESTA = ['#4A9BEA', '#FFC83D', '#FF7DB0', '#3FCF9B', '#FF8A3D', '#A98BF0'];
  const armarBanderines = el => {
    const W = Math.max(320, el.clientWidth), H = el.clientHeight || 70, paso = W < 700 ? 44 : 58;
    const cuerdas = W < 700 ? 1 : 2, tramo = W / cuerdas;
    let s = '', k = 0;
    for (let c = 0; c < cuerdas; c++) {
      const x0 = c * tramo, x1 = x0 + tramo, sag = H * .5;
      s += `<path d="M${x0} 2Q${x0 + tramo / 2} ${2 + sag * 2} ${x1} 2" fill="none" stroke="#0B1220" stroke-opacity=".28" stroke-width="1.2"/>`;
      const n = Math.max(4, Math.round(tramo / paso));
      for (let i = 1; i < n; i++) {
        const u = i / n, x = x0 + tramo * u, y = 2 + 4 * sag * u * (1 - u), w = Math.min(30, paso * .56);
        s += `<g class="bd" style="--k:${k}"><path d="M${(x - w / 2).toFixed(1)} ${y.toFixed(1)}h${w.toFixed(1)}l${(-w / 2).toFixed(1)} ${(w * 1.15).toFixed(1)}z" fill="${COL_FIESTA[k % COL_FIESTA.length]}"/></g>`;
        k++;
      }
    }
    el.innerHTML = `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true">${s}</svg>`;
  };
  const banderines = $$('[data-banderines]');
  banderines.forEach(armarBanderines);
  let anchoB = innerWidth;
  addEventListener('resize', () => { if (Math.abs(innerWidth - anchoB) > 40) { anchoB = innerWidth; banderines.forEach(armarBanderines); } });

  /* ideas de temáticas (catalogo.js): cada una lleva sus colores y abre el armador */
  $$('[data-ideas]').forEach(el => {
    if (!window.CATALOGO) return;
    const ev = el.dataset.evento ? `&evento=${el.dataset.evento}` : '';
    el.innerHTML = CATALOGO.ideas[el.dataset.ideas].map(([n, c]) => `<a class="idea" href="cotiza.html?tema=${encodeURIComponent(n)}${ev}"><i>${c.slice(0, 2).map(x => `<b style="background:${x}"></b>`).join('')}</i>${n}</a>`).join('');
  });

  /* cinta de temáticas: se duplica para que el giro no tenga corte */
  $$('[data-cinta]').forEach(c => { c.innerHTML += c.innerHTML; });

  /* temáticas en grilla con filtro de edad */
  const tarjTema = (k, t) => `<a class="tarj-tema" href="cotiza.html?tema=${k}" id="${k}">${t.svg({ w: 300 })}<b>${t.nombre}</b><span>${t.edades}</span></a>`;
  $$('[data-temas]').forEach(el => {
    if (!window.TEMAS) return;
    el.innerHTML = Object.entries(TEMAS).map(([k, t]) => tarjTema(k, t)).join('');
  });
  $$('[data-filtro]').forEach(f => {
    const grilla = $(f.dataset.filtro);
    const rango = s => s.match(/\d+/g).map(Number);
    $$('button', f).forEach(b => b.addEventListener('click', () => {
      $$('button', f).forEach(x => x.setAttribute('aria-pressed', x === b));
      const e = b.dataset.edad;
      $$('.tarj-tema', grilla).forEach(a => {
        const [lo, hi] = rango($('span', a).textContent);
        const [elo, ehi] = e === 'todas' ? [0, 99] : e.split('-').map(Number);
        a.hidden = hi < elo || lo > ehi;
      });
    }));
  });

  /* fiestas de ejemplo (ejemplos.js): una sola vista previa 3D que cambia con cada pestaña */
  $$('[data-ejemplos]').forEach(caja => {
    if (!window.EJEMPLOS || !window.PLAN_FIESTA || !window.CATALOGO) return;
    const tabs = $('[data-ej-tabs]', caja), tit = $('[data-ej-tit]', caja), dat = $('[data-ej-datos]', caja), num = $('[data-ej-num]', caja), inc = $('[data-ej-incluye]', caja), btn = $('[data-ej-boton]', caja), info = $('.ej-info', caja);
    const COL = { show: '#FFC83D', disfraces: '#FF7DB0', juegos: '#3FCF9B', deco: '#4A9BEA', comida: '#FF8A3D', dulces: '#FF7DB0', musica: '#A98BF0', foto: '#FFC83D', momentos: '#FF7DB0', recuerdos: '#3FCF9B', servicios: '#4A9BEA' };
    tabs.innerHTML = EJEMPLOS.map((e, i) => `<button class="chip" type="button" role="tab" aria-selected="${i === 0}" aria-controls="ejPanel" data-id="${e.id}">${e.titulo}</button>`).join('');
    const m2 = a => (a > 300 ? Math.round(a / 50) * 50 : Math.round(a / 10) * 10);
    const pinta = (id, primera) => {
      const ej = EJEMPLOS.find(x => x.id === id); if (!ej) return;
      const E = JSON.parse(JSON.stringify(ej.E)), plan = (window.PLAN_ZONAS || PLAN_FIESTA).armar(E), pal = PLAN_FIESTA.paleta(E);
      const cambiar = () => {
        tit.textContent = ej.titulo; dat.textContent = ej.datos;
        num.innerHTML = `<div><b>~${m2(plan.area)} m²</b>de espacio</div><div><b>${plan.mesasN + plan.mesasP + (plan.bancas || 0)}</b>${plan.bancas ? (plan.mesasP ? 'bancas y mesas' : 'bancas de picnic') : 'mesas'}</div><div><b>${plan.staff}</b>del equipo</div>`;
        inc.innerHTML = Object.keys(E.sel).map(k => { const it = CATALOGO.item(k); if (!it) return ''; const v = E.sel[k]; return `<li style="--cc:${COL[it.cat] || '#FFC83D'}">${Array.isArray(v) && it.tipos ? `${it.n}: ${v.join(', ').toLowerCase()}` : it.n}</li>`; }).join('');
        btn.href = `cotiza.html?ej=${ej.id}`; $('span', btn).textContent = ej.boton;
        info.classList.remove('cambia');
      };
      if (primera || quieto) cambiar(); else { info.classList.add('cambia'); setTimeout(cambiar, 200); }
      window.CN_EJEMPLO = { E, plan, pal };
      document.dispatchEvent(new CustomEvent('cn:ejemplo', { detail: window.CN_EJEMPLO }));
    };
    tabs.addEventListener('click', e => { const b = e.target.closest('.chip'); if (!b || b.getAttribute('aria-selected') === 'true') return; $$('.chip', tabs).forEach(x => x.setAttribute('aria-selected', x === b)); pinta(b.dataset.id); });
    tabs.addEventListener('keydown', e => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      const l = $$('.chip', tabs), i = l.findIndex(x => x.getAttribute('aria-selected') === 'true'), n = l[(i + (e.key === 'ArrowRight' ? 1 : l.length - 1)) % l.length];
      n.focus(); n.click();
    });
    const ini = (location.hash.match(/^#ej-([a-z]+)/) || [])[1];
    const b0 = ini && $(`.chip[data-id="${ini}"]`, tabs);
    if (b0) $$('.chip', tabs).forEach(x => x.setAttribute('aria-selected', x === b0));
    pinta(b0 ? ini : EJEMPLOS[0].id, true);
  });

  /* paso a paso: la línea se dibuja y los círculos aparecen uno tras otro */
  $$('[data-pasos]').forEach(el => io.observe(el));

  window.CN = { $, $$, io, quieto, flecha, CFG };
})();
