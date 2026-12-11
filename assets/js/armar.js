/* Casa Nube · "Arma tu fiesta" (cotiza.html)
   La familia elige la celebración, la temática (lo principal), los invitados, el lugar y todo lo que quiera.
   Cada cambio arma el plan (plan-fiesta.js) y avisa a la vista previa 3D (vista3d.js) con el evento "cn:fiesta".
   Al final se envía por WhatsApp o se llama. Sin precios: la cotización llega con la propuesta.
   El avance se guarda en el navegador (localStorage) para no perderlo.
   Corre en DOMContentLoaded: necesita window.CN, que site.js define después. */
addEventListener('DOMContentLoaded', function () {
  const form = document.getElementById('armarForm');
  if (!form || !window.CATALOGO || !window.PLAN_FIESTA) return;
  const { $, $$, quieto, flecha, CFG } = window.CN;
  const K = CATALOGO, GUARDA = 'cn-fiesta-v1';
  const COLORES = ['#FFC83D', '#FF7DB0', '#3FCF9B', '#4A9BEA', '#FF8A3D', '#A98BF0'];
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  const E = { evento: 'cumple', edad: '', peque: '', fecha: '', tema: '', temaKey: '', ninos: 40, adultos: 10, lugar: '', tamano: '', distrito: '', sel: {}, estilo: '', comidaLibre: '', nombre: '', telefono: '', contacto: 'WhatsApp', horario: '', notas: '' };
  try { Object.assign(E, JSON.parse(localStorage.getItem(GUARDA) || '{}')); } catch (e) { /* sin almacenamiento */ }

  // Parámetros de la dirección: ?tema=dinosaurios o ?tema=Unicornios, ?evento=baby, ?add=mago,inflable:Castillo
  const q = new URLSearchParams(location.search), añadidos = [];
  if (q.get('tema')) { const v = q.get('tema'); if (window.TEMAS && TEMAS[v]) { E.temaKey = v; E.tema = TEMAS[v].nombre; } else { E.temaKey = ''; E.tema = v.slice(0, 60); } }
  if (q.get('evento') && K.eventos.some(x => x.id === q.get('evento'))) E.evento = q.get('evento');
  (q.get('add') || '').split(',').filter(Boolean).forEach(s => {
    const [id, tipo] = s.split(':'), it = K.item(id);
    if (!it) return;
    if (it.tipos) { const l = Array.isArray(E.sel[id]) ? E.sel[id] : []; const v = it.tipos.includes(tipo) ? tipo : it.tipos[0]; if (!l.includes(v)) l.push(v); E.sel[id] = l; añadidos.push(tipo || it.n); }
    else { E.sel[id] = true; añadidos.push(it.n); }
  });

  /* ---------- construir los controles ---------- */
  const radios = (el, nombre, lista, actual) => {
    el.innerHTML = lista.map(([v, txt, extra]) => `<div class="op"><input type="radio" name="${nombre}" id="${nombre}-${esc(v)}" value="${esc(v)}"${String(actual) === String(v) ? ' checked' : ''}><label for="${nombre}-${esc(v)}">${txt}${extra ? `<small>${extra}</small>` : ''}</label></div>`).join('');
  };
  radios($('[data-eventos]'), 'evento', K.eventos.map(x => [x.id, x.n]), E.evento);
  radios($('[data-edades]'), 'edad', Array.from({ length: 10 }, (_, i) => [i + 1, i + 1]), E.edad);
  radios($('[data-lugares]'), 'lugar', K.lugares.map(x => [x.id, x.n]), E.lugar);
  radios($('[data-tamanos]'), 'tamano', K.tamanos.map(x => [x.id, x.n, x.d]), E.tamano);
  radios($('[data-contacto]'), 'contacto', [['WhatsApp', 'Por WhatsApp'], ['Llamada', 'Que me llamen']], E.contacto);
  radios($('[data-horario]'), 'horario', [['Mañana', 'Mañana'], ['Tarde', 'Tarde'], ['Noche', 'Noche']], E.horario);
  ['peque', 'fecha', 'tema', 'distrito', 'nombre', 'telefono', 'notas', 'ninos', 'adultos'].forEach(n => { if (form.elements[n]) form.elements[n].value = E[n]; });

  // temáticas ilustradas (temas.js) e ideas según la celebración y la edad
  const temasOp = $('[data-temas-op]');
  if (window.TEMAS) temasOp.innerHTML = Object.entries(TEMAS).map(([k, t]) => `<button type="button" class="tema-b" data-key="${k}" aria-pressed="false">${t.svg({ w: 96 })}<span>${t.nombre}</span></button>`).join('');
  const ideasEl = $('[data-ideas-armar]');
  const pintarIdeas = () => {
    const g = (E.evento === 'baby' || E.evento === 'revelacion' || E.evento === 'bautizo') ? 'baby' : (E.edad && +E.edad <= 2) ? 'bebes' : (E.edad && +E.edad >= 8) ? 'grandes' : 'ninos';
    ideasEl.innerHTML = K.ideas[g].map(([n, c]) => `<button type="button" class="idea" data-tema="${esc(n)}"><i>${c.slice(0, 2).map(x => `<b style="background:${x}"></b>`).join('')}</i>${esc(n)}</button>`).join('');
    (temasOp.closest('[data-temas-bloque]') || temasOp).hidden = g === 'baby';
    marcarTema();
  };
  const marcarTema = () => {
    $$('.tema-b', temasOp).forEach(b => b.setAttribute('aria-pressed', b.dataset.key === E.temaKey));
    $$('[data-tema]', form).forEach(b => b.setAttribute('aria-pressed', !E.temaKey && b.dataset.tema.toLowerCase() === E.tema.toLowerCase()));
  };

  // categorías con todo lo que se puede añadir
  const cats = $('[data-categorias]');
  cats.innerHTML = K.categorias.map((c, ci) => `
    <section class="cat" id="cat-${c.id}" style="--cc:${COLORES[ci % COLORES.length]}">
      <div class="cat-cab"><h4>${c.n}</h4><p>${c.frase}</p></div>
      ${c.id === 'deco' ? `<div class="estilos"><span>Estilo</span><div class="ops">${K.estilos.map(s => `<div class="op"><input type="radio" name="estilo" id="estilo-${s}" value="${s}"${E.estilo === s ? ' checked' : ''}><label for="estilo-${s}">${s}</label></div>`).join('')}</div></div>` : ''}
      <div class="its">${c.items.map(it => `<button type="button" class="it" data-id="${it.id}" aria-pressed="false"><i aria-hidden="true"></i><span>${it.n}</span></button>${it.tipos ? `<div class="tipos" data-tipos="${it.id}" hidden>${it.tipos.map(tp => `<button type="button" class="tipo" data-id="${it.id}" data-tipo="${esc(tp)}" aria-pressed="false">${tp}</button>`).join('')}</div>` : ''}`).join('')}</div>
      ${c.libre ? `<input class="inp" name="comidaLibre" placeholder="${c.libre}" maxlength="140" aria-label="${c.libre}">` : ''}
    </section>`).join('');
  if (form.elements.comidaLibre) form.elements.comidaLibre.value = E.comidaLibre;
  const navCats = $('[data-cats-nav]');
  if (navCats) navCats.innerHTML = K.categorias.map((c, ci) => `<a href="#cat-${c.id}" style="--cc:${COLORES[ci % COLORES.length]}">${c.n}</a>`).join('');

  /* ---------- estado → pantalla ---------- */
  const marcarItems = () => {
    $$('.it', cats).forEach(b => b.setAttribute('aria-pressed', !!E.sel[b.dataset.id]));
    $$('[data-tipos]', cats).forEach(d => { const l = E.sel[d.dataset.tipos]; d.hidden = !l; });
    $$('.tipo', cats).forEach(b => { const l = E.sel[b.dataset.id]; b.setAttribute('aria-pressed', Array.isArray(l) && l.includes(b.dataset.tipo)); });
  };
  const elegidos = () => K.categorias.flatMap(c => c.items.filter(it => E.sel[it.id]).map(it => ({ it, cat: c, txt: Array.isArray(E.sel[it.id]) && it.tipos ? `${it.n}: ${E.sel[it.id].join(', ')}` : it.n })));
  const nombreEvento = () => (K.eventos.find(x => x.id === E.evento) || {}).n || 'Fiesta';
  const titulo = () => {
    if (E.evento === 'cumple') return E.peque ? `La fiesta de ${E.peque}` : 'Tu fiesta';
    const ev = nombreEvento();
    return E.peque ? `${ev} de ${E.peque}` : ev;
  };
  const fechaTxt = s => { if (!s) return ''; const [y, m, d] = s.split('-'); return `${d}/${m}/${y}`; };

  let ultimoPlan = null;
  const tit = $('#vistaTit'), sub = $('#vistaSub'), datos = $('#vistaDatos'), aviso = $('#vistaAviso'), lista = $('#vistaLista'), nEl = $('#vistaN'), barra = $('#barraVista');
  function actualizar(guardar = true) {
    const pal = PLAN_FIESTA.paleta(E), plan = PLAN_FIESTA.armar(E);
    ultimoPlan = plan;
    // encabezado de la vista previa
    tit.textContent = titulo();
    const partes = [];
    if (E.evento === 'cumple' && E.edad) partes.push(`${E.edad} ${+E.edad === 1 ? 'año' : 'años'}`);
    partes.push(E.tema ? `Temática: ${E.tema}` : 'Temática por elegir');
    sub.textContent = partes.join(' · ');
    $('#vista3d').style.setProperty('--f1', pal[0] + '1f'); $('#vista3d').style.setProperty('--f2', pal[1] + '2e');
    // datos del plan
    const lugar = K.lugares.find(x => x.id === E.lugar);
    datos.innerHTML = `<div><b>~${Math.round(plan.W)} × ${Math.round(plan.H)} m</b>espacio sugerido</div><div><b>${plan.mesasN + plan.mesasP}</b>mesas${plan.mesasP ? ` (${plan.mesasP} de adultos)` : ''}</div><div><b>${plan.staff}</b>del equipo en la fiesta</div>`;
    let av = '';
    if (plan.espacio && !plan.entra) av = `Para todo lo elegido conviene un espacio de unos ${plan.area > 300 ? Math.round(plan.area / 50) * 50 : Math.round(plan.area / 10) * 10} m². El espacio indicado (${plan.espacio.nombre.toLowerCase()}) puede quedar chico: lo vemos en la visita técnica o proponemos otro lugar.`;
    else if (E.lugar === 'parque') av = 'En parques, Casa Nube tramita el permiso municipal.';
    else if (E.lugar === 'propongan') av = 'Casa Nube propone el local según el número de invitados y lo elegido.';
    aviso.textContent = av; aviso.hidden = !av;
    // lista de lo elegido
    const el = elegidos();
    nEl.textContent = el.length;
    lista.innerHTML = el.length ? el.map(({ it, cat, txt }) => `<li style="--cc:${COLORES[K.categorias.indexOf(cat) % COLORES.length]}">${esc(txt)}<button type="button" data-quitar="${it.id}" aria-label="Quitar ${esc(it.n)}">×</button></li>`).join('') : '<li class="vacio">Aún nada: toca lo que quiera tu peque.</li>';
    if (barra) $('b', barra).textContent = el.length;
    $$('output', form).forEach(o => { o.textContent = form.elements[o.htmlFor].value; });
    // mensaje de WhatsApp
    const porCat = K.categorias.map(c => { const l = el.filter(x => x.cat === c).map(x => x.txt); if (c.id === 'comida' && E.comidaLibre) l.push(`además: ${E.comidaLibre}`); return l.length ? `• ${c.n}${c.id === 'deco' && E.estilo ? ` (estilo ${E.estilo.toLowerCase()})` : ''}: ${l.join(', ')}` : ''; }).filter(Boolean);
    const tam = K.tamanos.find(x => x.id === E.tamano);
    const filas = [
      `• Celebración: ${nombreEvento()}${E.peque ? ` de ${E.peque}` : ''}${E.evento === 'cumple' && E.edad ? `, ${E.edad} ${+E.edad === 1 ? 'año' : 'años'}` : ''}`,
      E.fecha && `• Fecha: ${fechaTxt(E.fecha)}`,
      `• Temática: ${E.tema || 'por definir'}`,
      `• Invitados: ${E.ninos} niños${+E.adultos ? ` y ${E.adultos} adultos` : ''}`,
      `• Lugar: ${[lugar && lugar.n, tam && tam.id !== 'nose' && `espacio ${tam.n.toLowerCase()} (${tam.d})`, E.distrito].filter(Boolean).join(' · ') || 'por definir'}`,
      ...porCat,
      `• Vista previa: espacio sugerido de ~${Math.round(plan.W)} × ${Math.round(plan.H)} m, ${plan.mesasN} mesas para niños${plan.mesasP ? ` y ${plan.mesasP} para adultos` : ''}`,
      `• Contacto: ${E.contacto === 'Llamada' ? `prefiero que me llamen${E.telefono ? ` al ${E.telefono}` : ''}` : 'por WhatsApp'}${E.horario ? `, en la ${E.horario.toLowerCase()}` : ''}`,
      E.notas && `• Notas: ${E.notas}`,
    ].filter(Boolean);
    const msg = `${E.nombre ? `Hola, soy ${E.nombre}.` : 'Hola.'} Armé una fiesta en la web de Casa Nube:\n${filas.join('\n')}`;
    $('#enviar').href = `https://wa.me/${CFG.whatsapp}?text=${encodeURIComponent(msg)}`;
    $$('[data-solo="cumple"]', form).forEach(d => { d.hidden = E.evento !== 'cumple'; });
    // aviso a la vista previa
    window.CN_FIESTA = { E: JSON.parse(JSON.stringify(E)), plan, pal };
    document.dispatchEvent(new CustomEvent('cn:fiesta', { detail: window.CN_FIESTA }));
    if (guardar) { clearTimeout(actualizar.t); actualizar.t = setTimeout(() => { try { localStorage.setItem(GUARDA, JSON.stringify(E)); } catch (e) { /* sin almacenamiento */ } }, 300); }
  }

  /* ---------- eventos ---------- */
  const chispas = (x, y, color) => {
    if (quieto) return;
    for (let i = 0; i < 12; i++) {
      const s = document.createElement('i'); s.className = 'chispa';
      s.style.cssText = `left:${x}px;top:${y}px;background:${i % 3 ? COLORES[i % COLORES.length] : color};border-radius:${i % 2 ? '50%' : '2px'}`;
      document.body.append(s);
      const a = Math.random() * Math.PI * 2, d = 40 + Math.random() * 60;
      s.animate([{ transform: 'translate(-50%,-50%) scale(1)', opacity: 1 }, { transform: `translate(calc(-50% + ${Math.cos(a) * d}px), calc(-50% + ${Math.sin(a) * d - 20}px)) rotate(${Math.random() * 360}deg) scale(.4)`, opacity: 0 }], { duration: 650 + Math.random() * 300, easing: 'cubic-bezier(.16,1,.3,1)' }).onfinish = () => s.remove();
    }
  };
  cats.addEventListener('click', e => {
    const b = e.target.closest('.it, .tipo'); if (!b) return;
    const id = b.dataset.id, it = K.item(id);
    if (b.classList.contains('it')) {
      if (E.sel[id]) delete E.sel[id];
      else { E.sel[id] = it.tipos ? [it.tipos[0]] : true; const r = b.getBoundingClientRect(); chispas(r.left + 22, r.top + r.height / 2, getComputedStyle(b.closest('.cat')).getPropertyValue('--cc')); }
    } else {
      const l = Array.isArray(E.sel[id]) ? E.sel[id] : [], v = b.dataset.tipo;
      E.sel[id] = l.includes(v) ? l.filter(x => x !== v) : [...l, v];
      if (!E.sel[id].length) delete E.sel[id];
    }
    marcarItems(); actualizar();
  });
  lista.addEventListener('click', e => { const b = e.target.closest('[data-quitar]'); if (!b) return; delete E.sel[b.dataset.quitar]; marcarItems(); actualizar(); });
  temasOp.addEventListener('click', e => { const b = e.target.closest('.tema-b'); if (!b) return; E.temaKey = b.dataset.key; E.tema = TEMAS[b.dataset.key].nombre; form.elements.tema.value = E.tema; marcarTema(); actualizar(); });
  form.addEventListener('click', e => { const b = e.target.closest('[data-tema]'); if (!b) return; E.temaKey = ''; E.tema = b.dataset.tema; form.elements.tema.value = E.tema; marcarTema(); actualizar(); });
  form.addEventListener('input', e => {
    const n = e.target.name; if (!n || !(n in E)) return;
    E[n] = e.target.value;
    if (n === 'tema') { E.temaKey = ''; marcarTema(); }
    if (n === 'evento' || n === 'edad') pintarIdeas();
    clearTimeout(form._t); form._t = setTimeout(actualizar, n === 'tema' ? 350 : 0);
  });
  form.addEventListener('change', e => { if (e.target.type === 'radio') { E[e.target.name] = e.target.value; if (e.target.name === 'evento' || e.target.name === 'edad') pintarIdeas(); actualizar(); } });
  $('#reiniciar').addEventListener('click', () => { try { localStorage.removeItem(GUARDA); } catch (e) { /* nada */ } location.href = location.pathname; });

  // barra inferior (celular y tableta): lleva a la vista previa
  if (barra) {
    const vista = $('#vista');
    let vistaVisible = false;
    new IntersectionObserver(es => { vistaVisible = es[0].isIntersecting; mostrarBarra(); }, { threshold: .08 }).observe(vista);
    const mostrarBarra = () => { barra.hidden = vistaVisible || scrollY < 420 || matchMedia('(min-width: 1101px)').matches; };
    addEventListener('scroll', mostrarBarra, { passive: true }); addEventListener('resize', mostrarBarra);
  }

  // aviso cuando se llega con algo ya añadido desde otra página
  if (añadidos.length) {
    const t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status');
    t.textContent = `${añadidos.join(', ')} ${añadidos.length > 1 ? 'ya están' : 'ya está'} en tu fiesta`;
    document.body.append(t);
    requestAnimationFrame(() => t.classList.add('ver'));
    setTimeout(() => { t.classList.remove('ver'); setTimeout(() => t.remove(), 500); }, 3200);
  }

  pintarIdeas(); marcarItems(); actualizar(false);
});
