/* Casa Nube · sitio · interacción (sin librerías)
   v4 (08/12/2026): referencias leapcreativestudio.com y livenationentertainment.com.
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
    if (el.children.length !== n) el.innerHTML = Array.from({ length: n }, (_, k) => `<i style="--k:${k}"></i>`).join('');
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

  /* planos que se cambian */
  $$('[data-planos]').forEach(caja => {
    if (!window.PLANOS) return;
    const chips = $('.chips', caja), lam = $('.planos-svg', caja), dat = $('.planos-datos', caja), tit = $('.planos-tit', caja), nota = $('.planos-nota', caja);
    chips.innerHTML = PLANOS.CASOS.map((c, i) => `<button class="chip" type="button" aria-pressed="${i === 1}" data-id="${c.id}">${c.titulo}</button>`).join('');
    const pinta = id => {
      const c = PLANOS.CASOS.find(x => x.id === id), d = PLANOS.datos(c);
      lam.classList.add('cambia');
      setTimeout(() => {
        lam.innerHTML = PLANOS.svg({ ...c, acento: '#2E6BA8', jardin: /jard|campestre/i.test(c.lugar) });
        lam.classList.remove('cambia');
      }, quieto ? 0 : 220);
      if (tit) tit.textContent = c.titulo;
      if (nota) nota.textContent = `${c.lugar}. ${c.nota}`;
      dat.innerHTML = `<div><b>~${d.W} × ${d.H} m</b>espacio de referencia</div><div><b>${d.juegos}</b>${d.juegos > 1 ? 'juegos' : 'juego'}</div><div><b>${d.carritos}</b>${d.carritos > 1 ? 'carritos' : 'carrito'}</div><div><b>${d.staff}</b>personas del equipo</div>`;
    };
    chips.addEventListener('click', e => { const b = e.target.closest('.chip'); if (!b) return; $$('.chip', chips).forEach(x => x.setAttribute('aria-pressed', x === b)); pinta(b.dataset.id); });
    pinta(PLANOS.CASOS[1].id);
  });

  /* fiestas de ejemplo */
  $$('[data-ejemplos]').forEach(caja => {
    if (!window.EJ || !window.PLANOS) return;
    const casos = Object.fromEntries(PLANOS.CASOS.map(c => [c.id, c]));
    caja.innerHTML = EJ.map(e => {
      const c = casos[e.caso], t = TEMAS[e.tema];
      return `<article class="ejemplo reveal" id="ej-${e.tema}">
        <div class="ej-ilu">${t.svg({ w: 600 })}</div>
        <div class="ej-txt"><p class="eti">${t.nombre} · ${c.titulo}</p><h3 class="ej-tit">${e.nombre}</h3><p class="ej-lugar">${e.lugar} · nombre de ejemplo</p><p>${e.intro}</p>
          <ul class="lista-check">${e.incluye.map(x => `<li>${x}</li>`).join('')}<li>Catering y bebidas a cargo del equipo de Casa Nube</li></ul>
          <details class="ej-plano"><summary>Ver el plano</summary>${PLANOS.svg({ ...c, acento: '#2E6BA8', jardin: /jard|club|campestre/i.test(e.lugar) })}</details>
          <div class="acciones" style="margin-top:22px"><a class="btn" href="cotiza.html?tema=${e.tema}">Quiero una así ${flecha}</a></div></div></article>`;
    }).join('');
    $$('.reveal', caja).forEach(el => io.observe(el));
  });

  /* formulario de cotización → WhatsApp (sin precios) */
  const form = $('#cotiza');
  if (form) {
    const v = n => { const el = form.elements[n]; return el ? el.value : ''; };
    const marcados = n => $$(`[name="${n}"]:checked`, form).map(x => x.value);
    const fechaTxt = s => { if (!s) return ''; const [y, m, d] = s.split('-'); return `${d}/${m}/${y}`; };
    const resumen = () => {
      const filas = [
        ['Fecha', fechaTxt(v('fecha')) || '—'], ['Edad', v('edad') ? `${v('edad')} ${v('edad') === '1' ? 'año' : 'años'}` : '—'], ['Niños', v('ninos')],
        ['Adultos', v('adultos') === '0' ? 'No se quedan' : v('adultos')], ['Lugar', v('lugar') || '—'], ['Distrito', v('distrito') || '—'],
        ['Temática', v('tema') || 'Por definir'], ['Servicios', marcados('serv').join(', ') || 'A propuesta de Casa Nube'],
      ];
      const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
      $('#res').innerHTML = filas.map(([a, b]) => `<li><span>${a}</span><span>${esc(b)}</span></li>`).join('');
      $$('output', form).forEach(o => { o.textContent = form.elements[o.htmlFor].value; });
      const msg = `${v('nombre') ? `Hola, soy ${v('nombre')}.` : 'Hola.'} Quiero una propuesta de Casa Nube:\n` + filas.map(([a, b]) => `• ${a}: ${b}`).join('\n') + (v('notas') ? `\n• Notas: ${v('notas')}` : '');
      $('#enviar').href = `https://wa.me/${CFG.whatsapp}?text=${encodeURIComponent(msg)}`;
    };
    form.addEventListener('input', resumen); form.addEventListener('change', resumen); resumen();
    if (window.TEMAS) {
      const g = $('#temas-op');
      g.innerHTML = Object.entries(TEMAS).map(([k, t]) => `<div class="op"><input type="radio" name="tema" id="t-${k}" value="${t.nombre}"><label for="t-${k}">${t.svg({ w: 110 })}${t.nombre}</label></div>`).join('') +
        `<div class="op"><input type="radio" name="tema" id="t-otra" value="Otra (por definir)"><label for="t-otra">Otra idea</label></div>`;
      const pre = new URLSearchParams(location.search).get('tema');
      if (pre && $(`#t-${pre}`)) $(`#t-${pre}`).checked = true;
      resumen();
    }
  }
})();
