/* Casa Nube · sitio · interacción (v8, 12/12/2026 — «Vidrio»; sin librerías)
   - Menú de vidrio que cambia de tono según lo que tiene debajo (claro u oscuro).
   - Vidrio líquido: brillo que sigue al cursor y, en Chromium, refracción real en el borde (filtro SVG de desplazamiento
     generado para el tamaño de cada pieza, aplicado con backdrop-filter).
   - Transición entre páginas: la nueva entra en una burbuja que crece desde donde se tocó (View Transitions; ver cabeza.html).
   - Confeti (confeti.js): al llegar a "Arma tu fiesta", al reventar las burbujas del paso a paso y en [data-confeti].
   - Servicios: lista grande con la foto y sus opciones en vidrio. Ideas, temáticas y fiestas de ejemplo como en la v7.
   ?estatico o prefers-reduced-motion apagan el movimiento. */
(function () {
  const raiz = document.documentElement;
  const quieto = /[?&]estatico/.test(location.search) || matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!quieto) raiz.classList.add('js');
  const $ = (s, c = document) => c.querySelector(s), $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const CFG = window.CN_CONFIG || { whatsapp: '51900000000' };
  const flecha = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6"/></svg>';
  const escritorio = matchMedia('(hover: hover) and (min-width: 861px)');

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

  /* menú: tono según la sección que tiene debajo */
  const nav = $('#nav');
  const OSCURO = '.oscuro, .portada, .cab-foto, .cab-plana, .banda, .promesas, .pie, [data-nav="oscuro"]';
  const secciones = $$('main > section, .pie');
  const tono = () => {
    if (!nav) return;
    let t = 'claro';
    for (const s of secciones) { const r = s.getBoundingClientRect(); if (r.top <= 45 && r.bottom > 45) { const td = s.querySelector('.toldo'); t = td && td.getBoundingClientRect().top + td.offsetHeight * .7 > 45 ? 'claro' : s.matches(OSCURO) ? 'oscuro' : 'claro'; break; } }
    if (nav.dataset.tono !== t) nav.dataset.tono = t;
  };
  let pendTono = false;
  addEventListener('scroll', () => { if (!pendTono) { pendTono = true; requestAnimationFrame(() => { pendTono = false; tono(); }); } }, { passive: true });
  addEventListener('resize', tono); tono();

  /* menú de celular */
  const bt = $('#navMenu'), hoja = $('#navHoja');
  if (bt && hoja) {
    const poner = abre => { bt.setAttribute('aria-expanded', abre); hoja.hidden = !abre; nav.classList.toggle('abierto', abre); bt.setAttribute('aria-label', abre ? 'Cerrar menú' : 'Abrir menú'); document.body.style.overflow = abre ? 'hidden' : ''; };
    bt.addEventListener('click', () => poner(hoja.hidden));
    addEventListener('keydown', e => { if (e.key === 'Escape' && !hoja.hidden) { poner(false); bt.focus(); } });
    matchMedia('(min-width: 961px)').addEventListener('change', e => { if (e.matches) poner(false); });
  }

  /* portada (v10): la foto rota entre fiestas reales. Las siguientes se cargan cuando la página ya cargó (no compiten con la
     primera) y cambian con un fundido; burbujas.js escucha "cn:fondo" y hace el mismo fundido dentro de su vista. */
  $$('[data-rotar]').forEach(sec => {
    const fotos = $$(':scope > .fondo-rota', sec);
    if (!fotos.length || quieto) return;
    const cada = +sec.dataset.rotar || 6500, todas = [$(':scope > .fondo', sec), ...fotos];
    let i = 0, visible = true;
    new IntersectionObserver(es => { visible = es[0].isIntersecting; }).observe(sec);
    const siguiente = () => {
      if (document.hidden || !visible) return;
      i = (i + 1) % todas.length;
      fotos.forEach(f => f.classList.toggle('on', f === todas[i]));
      sec.dispatchEvent(new CustomEvent('cn:fondo', { detail: todas[i] }));
    };
    const empezar = () => Promise.all(fotos.map(f => { f.srcset = f.dataset.srcset; f.src = f.dataset.src; return f.decode().catch(() => {}); }))
      .then(() => setInterval(siguiente, cada));
    const luego = () => setTimeout(empezar, 2500);
    if (document.readyState === 'complete') luego(); else addEventListener('load', luego, { once: true });
  });

  /* aparecer al bajar */
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visto'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
  $$('.reveal').forEach(el => io.observe(el));

  /* fondo vivo (v9): manchas de los colores de la página que derivan despacio detrás de todo, se corren un poco con el
     cursor y con el scroll, y una luz suave sigue al cursor. Quieto con ?estatico o movimiento reducido. */
  const fondo = document.createElement('div');
  fondo.className = 'fondo-vivo'; fondo.setAttribute('aria-hidden', 'true');
  fondo.innerHTML = '<i></i><i></i><i></i><i></i><i></i><b></b>';
  document.body.prepend(fondo);
  {
    const manchas = [...fondo.children].slice(0, 5), luz = fondo.lastChild;
    // centro (fracción de ancho y alto), recorrido (fracción), velocidad (vueltas por minuto), cuánto lo mueve el cursor (px)
    // v12 (17/12, el dueño: "que el fondo que se mueve se note"): casi el doble de recorrido, dos veces y media más rápido,
    // y cada mancha además crece y se achica despacio
    const RUTA = [[.16, .18, .26, .2, 3, 140], [.86, .34, .22, .28, 2.4, -170], [.2, .82, .28, .18, 2, 120], [.6, .6, .24, .24, 2.7, -130], [.88, .88, .2, .22, 2.2, 150]];
    let cx = 0, cy = 0, ox = .5, oy = .5, lx = .5, ly = .5, ult = 0;
    const pinta = t => {
      const w = innerWidth, h = innerHeight, s = t / 60000;
      const sc = scrollY / Math.max(1, document.documentElement.scrollHeight - h);
      manchas.forEach((m, i) => {
        const [x, y, ax, ay, v, k] = RUTA[i], a = s * v * 6.283 + i * 1.7;
        const X = (x + ax * Math.sin(a)) * w + cx * k, Y = (y + ay * Math.cos(a * 1.3)) * h + cy * k - (sc - .5) * h * (.12 + i * .05);
        m.style.transform = `translate3d(${X.toFixed(1)}px, ${Y.toFixed(1)}px, 0) scale(${(1 + .16 * Math.sin(a * .7 + i)).toFixed(3)})`;
      });
      luz.style.transform = `translate3d(${(lx * w).toFixed(1)}px, ${(ly * h).toFixed(1)}px, 0)`;
    };
    if (quieto) pinta(0);
    else {
      if (matchMedia('(hover: hover)').matches) addEventListener('pointermove', e => {
        ox = e.clientX / innerWidth; oy = e.clientY / innerHeight; fondo.classList.add('cursor');
      }, { passive: true });
      const paso = t => {
        requestAnimationFrame(paso);
        if (t - ult < 40) return;
        ult = t;
        cx += (ox - .5 - cx) * .05; cy += (oy - .5 - cy) * .05;
        lx += (ox - lx) * .06; ly += (oy - ly) * .06;
        pinta(t);
      };
      requestAnimationFrame(paso);
    }
  }

  /* vidrio: el brillo sigue al cursor */
  document.addEventListener('pointermove', e => {
    const el = e.target.closest && e.target.closest('.vidrio, .btn');
    if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty('--mx', `${Math.round(e.clientX - r.left)}px`); el.style.setProperty('--my', `${Math.round(e.clientY - r.top)}px`);
  }, { passive: true });

  /* vidrio líquido de verdad (Chromium): el borde dobla lo que hay detrás */
  const marcas = navigator.userAgentData && navigator.userAgentData.brands || [];
  const chromium = marcas.some(b => /Chromium/.test(b.brand));
  if (chromium && !matchMedia('(prefers-reduced-transparency: reduce)').matches) {
    const NS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('aria-hidden', 'true'); svg.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
    document.body.prepend(svg);
    const mapa = (w, h, r, b) => {
      const c = document.createElement('canvas'); c.width = w; c.height = h;
      const x2 = c.getContext('2d'), im = x2.createImageData(w, h), d = im.data, hw = w / 2, hh = h / 2;
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const px = x + .5 - hw, py = y + .5 - hh, qx = Math.abs(px) - (hw - r), qy = Math.abs(py) - (hh - r);
        let nx = 0, ny = 0, dist;
        if (qx > 0 && qy > 0) { const l = Math.hypot(qx, qy); dist = l - r; nx = qx / l; ny = qy / l; }
        else if (qx > qy) { dist = qx - r; nx = 1; } else { dist = qy - r; ny = 1; }
        const f = Math.pow(1 - Math.max(0, Math.min(1, -dist / b)), 2.4), i = (y * w + x) * 4;
        d[i] = 128 + Math.sign(px) * nx * f * 127; d[i + 1] = 128 + Math.sign(py) * ny * f * 127; d[i + 2] = 128; d[i + 3] = 255;
      }
      x2.putImageData(im, 0, 0);
      return c.toDataURL();
    };
    let n = 0;
    const montar = el => {
      const id = `lg${++n}`, f = document.createElementNS(NS, 'filter'), fi = document.createElementNS(NS, 'feImage'), fd = document.createElementNS(NS, 'feDisplacementMap');
      f.id = id; f.setAttribute('filterUnits', 'userSpaceOnUse'); f.setAttribute('color-interpolation-filters', 'sRGB'); f.setAttribute('x', 0); f.setAttribute('y', 0);
      fi.setAttribute('result', 'm'); fi.setAttribute('preserveAspectRatio', 'none'); fi.setAttribute('x', 0); fi.setAttribute('y', 0);
      fd.setAttribute('in', 'SourceGraphic'); fd.setAttribute('in2', 'm'); fd.setAttribute('xChannelSelector', 'R'); fd.setAttribute('yChannelSelector', 'G');
      f.append(fi, fd); svg.append(f);
      let antes = '';
      const pintar = () => {
        const w = Math.round(el.offsetWidth), h = Math.round(el.offsetHeight);
        if (!w || !h || w * h > 900000 || `${w}x${h}` === antes) return;
        antes = `${w}x${h}`;
        const r = Math.min(parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0, h / 2, w / 2);
        [f, fi].forEach(x => { x.setAttribute('width', w); x.setAttribute('height', h); });
        fi.setAttribute('href', mapa(w, h, r, Math.max(10, Math.min(r || 22, 26, h / 2))));
        fd.setAttribute('scale', el.dataset.vidrio || 36);
        el.style.setProperty('--lg', `url(#${id})`); el.classList.add('lg');
      };
      let t = 0;
      new ResizeObserver(() => { clearTimeout(t); t = setTimeout(pintar, 120); }).observe(el);
    };
    $$('[data-vidrio]').forEach(montar);
    window.CN_VIDRIO = montar;
  }

  /* transición entre páginas: se guarda dónde se tocó (cabeza.html lo lee en la página nueva) */
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href]');
    if (!a || a.target || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    let u; try { u = new URL(a.href, location.href); } catch (err) { return; }
    if (u.origin !== location.origin || (u.pathname === location.pathname && u.hash)) return;
    const x = e.detail ? e.clientX : innerWidth / 2, y = e.detail ? e.clientY : innerHeight / 2;
    try {
      sessionStorage.setItem('cn-vt', JSON.stringify([Math.round(x), Math.round(y)]));
      if (/cotiza\.html$/.test(u.pathname) && !/cotiza\.html$/.test(location.pathname)) sessionStorage.setItem('cn-confeti', '1');
    } catch (err) { /* sin almacenamiento */ }
  });
  /* al llegar a "Arma tu fiesta": confeti */
  try {
    if (sessionStorage.getItem('cn-confeti')) {
      sessionStorage.removeItem('cn-confeti');
      if (window.CNConfeti) setTimeout(() => CNConfeti.lluvia(innerWidth < 700 ? 80 : 150), 550);
    }
  } catch (err) { /* sin almacenamiento */ }
  /* confeti donde se pida */
  document.addEventListener('click', e => {
    const el = e.target.closest('[data-confeti]');
    if (!el || !window.CNConfeti) return;
    const r = el.getBoundingClientRect();
    CNConfeti.lanzar(e.detail ? e.clientX : r.left + r.width / 2, e.detail ? e.clientY : r.top + r.height / 2, { n: 70, fuerza: 1 });
  });

  /* servicios: la lista elige la foto y sus opciones */
  $$('[data-servicios]').forEach(caja => {
    const items = $$('.srv', caja);
    const activar = (li, alternar) => items.forEach(x => {
      const on = x === li ? (alternar ? !x.classList.contains('on') : true) : false;
      x.classList.toggle('on', on); $('.srv-tit', x).setAttribute('aria-expanded', on);
    });
    // opciones parejas (pedido del dueño, 12/12): 3 columnas si cada opción entra en una línea; si no, 2; en celular, 2 o 1
    const parte = a => { const r = document.createRange(); r.selectNodeContents(a); return new Set([...r.getClientRects()].filter(x => x.width > 2).map(x => Math.round(x.top))).size > 1; };
    const ordenar = ops => {
      if (!ops || !ops.getClientRects().length) return;
      for (const n of escritorio.matches ? [3, 2] : [2, 1]) { ops.dataset.cols = n; if (![...ops.children].some(parte)) return; }
    };
    const ordenarTodo = () => $$('.srv-ops', caja).forEach(ordenar);
    (document.fonts ? document.fonts.ready : Promise.resolve()).then(ordenarTodo);
    let espera = 0;
    addEventListener('resize', () => { clearTimeout(espera); espera = setTimeout(ordenarTodo, 150); }, { passive: true });
    items.forEach(li => {
      const b = $('.srv-tit', li);
      b.addEventListener('click', () => { activar(li, !escritorio.matches); requestAnimationFrame(() => ordenar($('.srv-ops', li))); });
      b.addEventListener('pointerenter', () => { if (escritorio.matches) activar(li); });
    });
  });

  /* paso a paso: las burbujas revientan al tocarlas y vuelven */
  $$('.bur-num').forEach(b => b.addEventListener('pointerdown', () => {
    if (b.classList.contains('revienta')) return;
    const r = b.getBoundingClientRect();
    if (window.CNConfeti) CNConfeti.lanzar(r.left + r.width / 2, r.top + r.height / 2, { n: 44, fuerza: .7, abre: Math.PI * 2 });
    if (quieto) return;
    b.classList.add('revienta');
    setTimeout(() => { b.classList.remove('revienta'); b.classList.add('vuelve'); setTimeout(() => b.classList.remove('vuelve'), 950); }, 1100);
  }));

  /* banda con foto: paralaje suave (solo escritorio) */
  const bandas = $$('[data-banda] > img');
  if (!quieto && bandas.length) {
    let pend = false;
    const pintar = () => {
      pend = false;
      const vh = innerHeight;
      bandas.forEach(im => {
        const r = im.parentElement.getBoundingClientRect();
        if (r.bottom < 0 || r.top > vh) return;
        const lim = r.height * .055, d = -(r.top + r.height / 2 - vh / 2) * .1;
        im.style.translate = `0 ${Math.max(-lim, Math.min(lim, d)).toFixed(1)}px`;
      });
    };
    addEventListener('scroll', () => { if (!pend) { pend = true; requestAnimationFrame(pintar); } }, { passive: true });
    pintar();
  }

  /* ideas de temáticas (catalogo.js): cada una lleva sus colores y abre el armador */
  $$('[data-ideas]').forEach(el => {
    if (!window.CATALOGO) return;
    const ev = el.dataset.evento ? `&evento=${el.dataset.evento}` : '';
    el.innerHTML = CATALOGO.ideas[el.dataset.ideas].map(([n, c]) => `<a class="idea" href="cotiza.html?tema=${encodeURIComponent(n)}${ev}" target="_blank" rel="noopener"><i>${c.slice(0, 2).map(x => `<b style="background:${x}"></b>`).join('')}</i>${n}</a>`).join('');
  });

  /* cinta de temáticas: se duplica para que el giro no tenga corte */
  $$('[data-cinta]').forEach(c => { c.innerHTML += c.innerHTML; });

  /* química con la página (pedido v9): detrás de cada foto, su propia luz difuminada, para que no parezca pegada sobre blanco */
  $$('[data-aura]').forEach(caja => {
    $$('figure > img:not(.aura)', caja).forEach(img => {
      const a = img.cloneNode(false);
      a.alt = ''; a.setAttribute('aria-hidden', 'true'); a.removeAttribute('fetchpriority');
      const fig = img.parentElement;
      // en una grilla (mosaico) la luz ocupa la misma celda que la foto, fuera del marco que recorta el zoom
      if (caja.classList.contains('mosaico')) { a.className = 'aura ' + fig.className; fig.before(a); } else { a.className = 'aura'; img.before(a); }
    });
  });

  /* temáticas en grilla con filtro de edad */
  const tarjTema = (k, t) => `<a class="tarj-tema" href="cotiza.html?tema=${k}" target="_blank" rel="noopener" id="${k}"><span class="tt-arte">${t.svg({ w: 300 })}</span><b>${t.nombre}</b><span class="tt-ed">${t.edades}</span></a>`;
  $$('[data-temas]').forEach(el => {
    if (!window.TEMAS) return;
    el.innerHTML = Object.entries(TEMAS).map(([k, t]) => tarjTema(k, t)).join('');
  });
  $$('[data-filtro]').forEach(f => {
    const grilla = $(f.dataset.filtro);
    // v10: "Hasta 5 años" = 0 a 5; "13 años a más" = 13 a 99; "6 a 12 años" = 6 a 12; sin edad (baby shower, bautizo) = todas
    const rango = s => { const n = (s.match(/\d+/g) || []).map(Number); if (!n.length) return [0, 99]; if (/hasta/i.test(s)) return [0, n[0]]; if (/a más/i.test(s)) return [n[0], 99]; return [n[0], n[1] ?? n[0]]; };
    $$('button', f).forEach(b => b.addEventListener('click', () => {
      $$('button', f).forEach(x => x.setAttribute('aria-pressed', x === b));
      const e = b.dataset.edad;
      $$('.tarj-tema', grilla).forEach(a => {
        const [lo, hi] = rango($('.tt-ed', a).textContent);
        const [elo, ehi] = e === 'todas' ? [0, 99] : e.split('-').map(Number);
        a.hidden = hi < elo || lo > ehi;
      });
      // los grupos (niños, niñas, para todos) sin ninguna temática para esa edad se ocultan
      $$('.tem-grupo', grilla).forEach(g => { g.hidden = !$$('.tarj-tema', g).some(a => !a.hidden); });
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

  /* v16 (17/12, el dueño: "fácil que esté un poco animada"): cada ilustración 3D de temática tiene su bucle de 3 s
     (<clave>.mp4, hecho con 05_web/ilus3d/bucle.mjs). Encima de la foto va un video mudo que se carga y corre solo
     mientras se ve; si falta o hay ahorro de datos o sin animaciones, queda la foto. Temáticas lo llama al pintar. */
  const ahorro = navigator.connection && navigator.connection.saveData;
  const ioBucle = !quieto && !ahorro && 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => {
    const v = e.target.querySelector('video'); if (!v) return;
    if (e.isIntersecting) { if (!v.getAttribute('src')) v.src = `assets/img/temas3d/${v.dataset.k}.mp4`; v.play().catch(() => {}); } else v.pause();
  }), { rootMargin: '150px 0px' }) : null;
  // 18/12: las ilustraciones nuevas van fijas; sin bucles (se quitaron los videos de las viejas)
  const bucles = (raizB = document) => {
    return;
    raizB.querySelectorAll('.ti-foto, .ph-foto, .cel-foto').forEach(a => {
      const im = a.querySelector('img'), m = im && /temas3d\/([a-z]+)-c\.jpg/.exec(im.getAttribute('src') || '');
      if (!m || a.querySelector('video')) return;
      const v = document.createElement('video');
      v.muted = true; v.loop = true; v.playsInline = true; v.preload = 'none'; v.dataset.k = m[1];
      v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.setAttribute('aria-hidden', 'true');
      v.addEventListener('playing', () => a.classList.add('vivo'));
      v.addEventListener('error', () => { a.classList.remove('vivo'); v.remove(); });
      a.appendChild(v); ioBucle.observe(a);
    });
  };
  bucles();

  window.CN = { $, $$, io, quieto, flecha, CFG, bucles };
})();

/* 22/12 (el dueño): el cierre como el "Try this brief" de tasteskill.dev: --p (0 a 1) mientras la pantalla queda fija;
   --q enfoca la segunda línea y desenfoca la primera; --r muestra los botones al final */
(() => {
  const tbs = [...document.querySelectorAll('[data-tb]')];
  if (!tbs.length || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const lim = (x, a, b) => Math.min(1, Math.max(0, (x - a) / (b - a)));
  const suave = x => x * x * (3 - 2 * x);
  let pedido = false;
  const pintar = () => {
    pedido = false;
    for (const el of tbs) {
      const r = el.getBoundingClientRect(), largo = r.height - innerHeight;
      if (r.bottom < 0 || r.top > innerHeight) continue;
      const p = lim(-r.top, -innerHeight * .35, largo);
      el.style.setProperty('--p', p.toFixed(4));
      el.style.setProperty('--q', suave(lim(p, .3, .78)).toFixed(4));
      const rr = suave(lim(p, .8, .97));
      el.style.setProperty('--r', rr.toFixed(4));
      el.classList.toggle('lleno', rr > .6);
    }
  };
  addEventListener('scroll', () => { if (!pedido) { pedido = true; requestAnimationFrame(pintar); } }, { passive: true });
  addEventListener('resize', pintar);
  pintar();
})();

