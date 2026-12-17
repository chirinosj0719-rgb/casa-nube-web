/* Casa Nube · "Arma tu fiesta" (cotiza.html)
   La familia elige la celebración, la temática (lo principal), los invitados, el lugar y todo lo que quiera.
   Cada cambio arma el plan (plan-fiesta.js) y avisa a la vista previa 3D (vista3d.js) con el evento "cn:fiesta".
   Al final se envía por WhatsApp o se llama. Sin precios: la cotización llega con la propuesta.
   El avance se guarda en el navegador (localStorage) para no perderlo.
   Dirección: ?ej=futbol carga una fiesta de ejemplo entera (ejemplos.js) · ?tema= · ?evento= · ?add=mago,inflable:Castillo
   Corre en DOMContentLoaded: necesita window.CN, que site.js define después. */
addEventListener('DOMContentLoaded', function () {
  const form = document.getElementById('armarForm');
  if (!form || !window.CATALOGO || !window.PLAN_FIESTA) return;
  const PLAN = window.PLAN_ZONAS || PLAN_FIESTA; // orden por zonas aprobado el 11/12/2026
  const { $, $$, quieto, CFG } = window.CN;
  const K = CATALOGO, GUARDA = 'cn-fiesta-v1';
  const COLORES = ['#FFC83D', '#FF7DB0', '#3FCF9B', '#4A9BEA', '#FF8A3D', '#A98BF0'];
  const FOTO_CAT = { show: 'payaso', disfraces: 'mariposa', juegos: 'tobogan-nina', deco: 'mesas-jardin', comida: 'comiendo-jardin', dulces: 'torta-cupcakes', musica: 'baile-pasto', foto: 'accesorios-foto', momentos: 'confeti', recuerdos: 'sorpresas', servicios: 'carpa' };
  // encuadre de cada foto dentro de la franja de la categoría
  const POS_CAT = { disfraces: '50% 54%', foto: '50% 20%', servicios: '50% 30%' };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const m2 = a => (a > 300 ? Math.round(a / 50) * 50 : Math.round(a / 10) * 10);

  const BASE = { evento: 'cumple', edad: '', peque: '', fecha: '', tema: '', temaKey: '', ninos: 40, adultos: 40, adultosMano: false, lugar: '', tamano: '', sel: {}, estilo: '', comidaLibre: '', nombre: '', telefono: '', contacto: 'WhatsApp', horario: '', notas: '' };
  const E = JSON.parse(JSON.stringify(BASE));
  try { Object.assign(E, JSON.parse(localStorage.getItem(GUARDA) || '{}')); } catch (e) { /* sin almacenamiento */ }
  delete E.distrito; // ya no se pregunta: Casa Nube va a donde sea la fiesta
  if (K.migrar) K.migrar(E.sel);
  // v10: Casa Nube ya no hace fiestas en parques ni tramita permisos; lo guardado de antes se limpia
  if (E.lugar === 'parque') E.lugar = '';
  Object.keys(E.sel).forEach(k => { if (!K.item(k)) delete E.sel[k]; });

  const q = new URLSearchParams(location.search), añadidos = [];
  let aviso0 = '';
  // ?ej=: la fiesta de ejemplo reemplaza todo lo anterior (se conservan solo los datos de contacto)
  const ej = q.get('ej') && (window.EJEMPLOS || []).find(x => x.id === q.get('ej'));
  if (ej) {
    const contacto = { nombre: E.nombre, telefono: E.telefono, contacto: E.contacto, horario: E.horario };
    Object.keys(E).forEach(k => delete E[k]);
    Object.assign(E, JSON.parse(JSON.stringify(BASE)), JSON.parse(JSON.stringify(ej.E)), contacto);
    aviso0 = `${ej.titulo}: lista para personalizar`;
  }
  if (q.get('tema')) { const v = q.get('tema'); if (window.TEMAS && TEMAS[v]) { E.temaKey = v; E.tema = TEMAS[v].nombre; } else { E.temaKey = ''; E.tema = v.slice(0, 60); } }
  if (q.get('evento') && K.eventos.some(x => x.id === q.get('evento'))) E.evento = q.get('evento');
  (q.get('add') || '').split(',').filter(Boolean).forEach(s => {
    const [id, tipo] = s.split(':'), it = K.item(id);
    if (!it) return;
    if (it.tipos) { const l = Array.isArray(E.sel[id]) ? E.sel[id] : []; const v = it.tipos.includes(tipo) ? tipo : it.tipos[0]; if (!l.includes(v)) l.push(v); E.sel[id] = l; añadidos.push(tipo || it.n); }
    else { E.sel[id] = true; añadidos.push(it.n); }
  });
  if (añadidos.length) aviso0 = `${añadidos.join(', ')} ${añadidos.length > 1 ? 'ya están' : 'ya está'} en tu fiesta`;
  // lo que vino en la dirección ya quedó en la fiesta: se guarda y se limpia la dirección (al recargar no se repite)
  if (q.toString()) {
    try { localStorage.setItem(GUARDA, JSON.stringify(E)); } catch (e) { /* sin almacenamiento */ }
    history.replaceState(null, '', location.pathname + location.hash);
  }

  /* ---------- construir los controles ---------- */
  const radios = (el, nombre, lista, actual) => {
    el.innerHTML = lista.map(([v, txt, extra]) => `<div class="op"><input type="radio" name="${nombre}" id="${nombre}-${esc(v)}" value="${esc(v)}"${String(actual) === String(v) ? ' checked' : ''}><label for="${nombre}-${esc(v)}">${txt}${extra ? `<small>${extra}</small>` : ''}</label></div>`).join('');
  };
  radios($('[data-eventos]'), 'evento', K.eventos.map(x => [x.id, x.n]), E.evento);
  // v10: de 1 a 12 años y "13 a más" (el dueño pidió temáticas para los más grandes)
  radios($('[data-edades]'), 'edad', Array.from({ length: 12 }, (_, i) => [i + 1, i + 1]).concat([[13, '13 a más']]), E.edad);
  radios($('[data-lugares]'), 'lugar', K.lugares.map(x => [x.id, x.n]), E.lugar);
  radios($('[data-tamanos]'), 'tamano', K.tamanos.map(x => [x.id, x.n, x.d]), E.tamano);
  radios($('[data-contacto]'), 'contacto', [['WhatsApp', 'Por WhatsApp'], ['Llamada', 'Que me llamen']], E.contacto);
  radios($('[data-horario]'), 'horario', [['Mañana', 'Mañana'], ['Tarde', 'Tarde'], ['Noche', 'Noche']], E.horario);
  ['peque', 'fecha', 'tema', 'nombre', 'telefono', 'notas', 'ninos', 'adultos'].forEach(n => { if (form.elements[n]) form.elements[n].value = E[n]; });

  // v10: los modelos para empezar (ejemplos.js); cada botón recarga el armador con ese modelo (?ej=)
  const modelos = $('[data-modelos]');
  if (modelos && window.EJEMPLOS) { $('[data-modelos-lista]', modelos).innerHTML = EJEMPLOS.map(x => `<a class="chip" href="?ej=${x.id}">${esc(x.corto || x.titulo)}</a>`).join(''); modelos.hidden = false; }

  // temáticas (temas.js) e ideas según la celebración y la edad.
  // v11 (16/12): cada temática con la foto real de Temáticas, ya no con su ilustración; las que no tienen foto muestran sus colores
  // v12 (17/12): las temáticas se muestran con su ilustración 3D de juguete (05_web/ilus3d), no con fotos.
  const FOTO_T = { futbol: 'futbol', espacio: 'espacio', dinosaurios: 'dinosaurios', safari: 'safari', mar: 'mar', circo: 'circo', ciencia: 'ciencia', arcoiris: 'arcoiris', gamer: 'videojuegos', heroes: 'heroes', reino: 'reino', granja: 'granja', princesas: 'princesas', peliculas: 'peliculas', piratas: 'piratas', chef: 'chef', neon: 'neon', personajes: 'dibujitos', unicornios: 'unicornios', construccion: 'construccion', baby: 'baby', bautizo: 'bautizo' };
  const temasOp = $('[data-temas-op]');
  if (window.TEMAS) temasOp.innerHTML = Object.entries(TEMAS).map(([k, t]) => `<button type="button" class="tema-b" data-key="${k}" aria-pressed="false">${FOTO_T[k] ? `<img src="assets/img/temas3d/${FOTO_T[k]}-c.jpg" alt="" loading="lazy" decoding="async">` : `<i class="tema-pal" aria-hidden="true">${t.colores.map(c => `<b style="background:${c}"></b>`).join('')}</i>`}<span>${t.nombre}</span></button>`).join('');
  const ideasEl = $('[data-ideas-armar]');
  const esBebe = () => E.evento === 'baby' || E.evento === 'revelacion' || E.evento === 'bautizo';
  const pintarIdeas = () => {
    // v10: grupos de ideas por edad (hasta 5, de 6 a 9, de 10 a más) y el bautizo aparte del baby shower
    const g = esBebe() ? (E.evento === 'bautizo' ? 'bautizo' : 'baby') : (E.edad && +E.edad <= 5) ? 'bebes' : (E.edad && +E.edad >= 10) ? 'grandes' : 'ninos';
    ideasEl.innerHTML = K.ideas[g].map(([n, c]) => `<button type="button" class="idea" data-tema="${esc(n)}"><i>${c.slice(0, 2).map(x => `<b style="background:${x}"></b>`).join('')}</i>${esc(n)}</button>`).join('');
    (temasOp.closest('[data-temas-bloque]') || temasOp).hidden = g === 'baby' || g === 'bautizo';
    marcarTema();
  };
  const marcarTema = () => {
    $$('.tema-b', temasOp).forEach(b => b.setAttribute('aria-pressed', b.dataset.key === E.temaKey));
    $$('[data-tema]', form).forEach(b => b.setAttribute('aria-pressed', !E.temaKey && b.dataset.tema.toLowerCase() === E.tema.toLowerCase()));
  };

  /* ---------- categorías: el orden y el título cambian con la celebración; lo que no es para la edad se oculta ---------- */
  const cats = $('[data-categorias]'), navCats = $('[data-cats-nav]'), paso4 = $('#paso4Tit'), filtro = $('#filtroEdad');
  const TIT4 = { cumple: '¿Qué quiere tu peque?', baby: '¿Qué no puede faltar en su baby shower?', revelacion: '¿Qué no puede faltar en su revelación?', bautizo: '¿Qué no puede faltar en el bautizo?' };
  let verTodo = false, ordenActual = '';
  const colorCat = id => COLORES[K.categorias.findIndex(c => c.id === id) % COLORES.length];
  const pintarCategorias = () => {
    const lista = K.orden(E.evento), firma = lista.map(c => c.id).join();
    paso4.textContent = TIT4[E.evento] || '¿Qué no puede faltar?';
    if (firma === ordenActual) return;
    ordenActual = firma;
    cats.innerHTML = lista.map(c => `
    <section class="cat" id="cat-${c.id}" style="--cc:${colorCat(c.id)}">
      <div class="cat-cab">${FOTO_CAT[c.id] ? `<img src="assets/img/fotos/${FOTO_CAT[c.id]}-c.jpg" alt="" loading="lazy" decoding="async"${POS_CAT[c.id] ? ` style="object-position:${POS_CAT[c.id]}"` : ''}>` : ''}<div><h4>${c.n}</h4><p>${c.frase}</p></div></div>
      ${c.id === 'deco' ? `<div class="estilos"><span>Estilo</span><div class="ops">${K.estilos.map(s => `<div class="op"><input type="radio" name="estilo" id="estilo-${s}" value="${s}"${E.estilo === s ? ' checked' : ''}><label for="estilo-${s}">${s}</label></div>`).join('')}</div></div>` : ''}
      <div class="its">${c.items.map(it => `<button type="button" class="it" data-id="${it.id}" aria-pressed="false"${it.e ? ` data-e="${it.e.join('-')}"` : ''}><i aria-hidden="true"></i><span>${it.n}</span></button>${it.tipos ? `<div class="tipos" data-tipos="${it.id}" hidden>${it.tipos.map(tp => `<button type="button" class="tipo" data-id="${it.id}" data-tipo="${esc(tp)}" aria-pressed="false">${tp}</button>`).join('')}</div>` : ''}`).join('')}</div>
      ${c.libre ? `<input class="inp" name="comidaLibre" placeholder="${c.libre}" maxlength="140" aria-label="${c.libre}">` : ''}
    </section>`).join('');
    if (form.elements.comidaLibre) form.elements.comidaLibre.value = E.comidaLibre;
    if (navCats) navCats.innerHTML = lista.map(c => `<a href="#cat-${c.id}" style="--cc:${colorCat(c.id)}">${c.n}</a>`).join('');
    marcarItems();
  };
  // con la edad del cumpleaños se ocultan las opciones que no son para esa edad (lo ya elegido siempre se ve)
  const filtrarEdad = () => {
    const edad = E.evento === 'cumple' && E.edad ? +E.edad : 0;
    filtro.hidden = !edad;
    let ocultos = 0;
    $$('.it[data-e]', cats).forEach(b => {
      const [lo, hi] = b.dataset.e.split('-').map(Number);
      const fuera = edad && !verTodo && !E.sel[b.dataset.id] && (edad < lo || edad > hi);
      b.hidden = !!fuera; if (fuera) ocultos++;
    });
    if (edad) {
      $('span', filtro).textContent = verTodo ? `Todas las opciones, también las que no son para ${edadTxt(edad)}` : `Opciones para ${edadTxt(edad)}${ocultos ? ` · ${ocultos} ${ocultos === 1 ? 'oculta' : 'ocultas'}` : ''}`;
      $('button', filtro).textContent = verTodo ? 'Solo para su edad' : 'Ver todo';
      $('button', filtro).setAttribute('aria-pressed', verTodo);
      $('button', filtro).hidden = !ocultos && !verTodo;
    }
  };
  $('button', filtro).addEventListener('click', () => { verTodo = !verTodo; filtrarEdad(); });

  /* ---------- ideas según la temática (CATALOGO.sugerencias): se agregan con un toque ---------- */
  const sugBox = $('[data-sugeridos]'), sugIts = $('[data-sug-its]'), sugTit = $('[data-sug-tit]');
  const sugNombre = s => { const [id, tp] = s.split(':'), it = K.item(id); return tp ? (id === 'carritos' ? `Carrito de ${tp.toLowerCase()}` : `${it.n.replace(/ \(.*\)$/, '')}: ${tp.toLowerCase()}`) : it.n; };
  const sugElegida = s => { const [id, tp] = s.split(':'), v = E.sel[id]; return tp ? Array.isArray(v) && v.includes(tp) : !!v; };
  const pintarSugeridas = () => {
    if (!sugBox || !K.sugerencias) return;
    const edad = E.evento === 'cumple' && E.edad ? +E.edad : 0;
    const l = K.sugerencias(E).filter(s => { const it = K.item(s.split(':')[0]); return !edad || !it.e || (edad >= it.e[0] && edad <= it.e[1]); });
    sugBox.hidden = l.length < 3;
    if (sugBox.hidden) return;
    const ART = { baby: 'el <b>baby shower</b>', revelacion: 'la <b>revelación de género</b>', bautizo: 'el <b>bautizo</b>', promo: 'la <b>promoción</b>' };
    sugTit.innerHTML = `Ideas para ${ART[E.evento] && (E.evento !== 'promo' || !E.tema) ? ART[E.evento] : `una fiesta de <b>${esc(E.tema)}</b>`}`;
    const firma = l.join();
    if (sugIts.dataset.firma !== firma) { sugIts.dataset.firma = firma; sugIts.innerHTML = l.map(s => `<button type="button" class="sug" data-sug="${esc(s)}" aria-pressed="false">${esc(sugNombre(s))}</button>`).join(''); }
    let todas = true;
    $$('.sug', sugIts).forEach(b => { const on = sugElegida(b.dataset.sug); b.setAttribute('aria-pressed', on); if (!on) todas = false; });
    $('[data-sug-todo]').hidden = todas;
  };
  const ponerSug = (s, on) => {
    const [id, tp] = s.split(':');
    if (tp) { const v = Array.isArray(E.sel[id]) ? E.sel[id] : []; E.sel[id] = on ? (v.includes(tp) ? v : [...v, tp]) : v.filter(x => x !== tp); if (!E.sel[id].length) delete E.sel[id]; }
    else if (on) E.sel[id] = K.item(id).tipos ? [K.item(id).tipos[0]] : true; else delete E.sel[id];
  };
  if (sugBox) {
    sugIts.addEventListener('click', e => { const b = e.target.closest('.sug'); if (!b) return; const on = !sugElegida(b.dataset.sug); ponerSug(b.dataset.sug, on); if (on) { const r = b.getBoundingClientRect(); chispas(r.left + 18, r.top + r.height / 2, '#FFC83D'); } marcarItems(); actualizar(); });
    $('[data-sug-todo]').addEventListener('click', () => { $$('.sug', sugIts).forEach(b => ponerSug(b.dataset.sug, true)); marcarItems(); actualizar(); });
  }

  /* ---------- estado → pantalla ---------- */
  function marcarItems() {
    $$('.it', cats).forEach(b => b.setAttribute('aria-pressed', !!E.sel[b.dataset.id]));
    $$('[data-tipos]', cats).forEach(d => { const l = E.sel[d.dataset.tipos]; d.hidden = !l; });
    $$('.tipo', cats).forEach(b => { const l = E.sel[b.dataset.id]; b.setAttribute('aria-pressed', Array.isArray(l) && l.includes(b.dataset.tipo)); });
  }
  const elegidos = () => K.categorias.flatMap(c => c.items.filter(it => E.sel[it.id]).map(it => ({ it, cat: c, txt: Array.isArray(E.sel[it.id]) && it.tipos ? `${it.n}: ${E.sel[it.id].join(', ')}` : it.n })));
  const nombreEvento = () => (K.eventos.find(x => x.id === E.evento) || {}).n || 'Fiesta';
  const titulo = () => {
    if (E.evento === 'cumple') return E.peque ? `La fiesta de ${E.peque}` : 'Tu fiesta';
    const ev = nombreEvento();
    return E.peque ? `${ev} de ${E.peque}` : ev;
  };
  const edadTxt = e => +e >= 13 ? '13 años a más' : `${e} ${+e === 1 ? 'año' : 'años'}`;
  const fechaTxt = s => { if (!s) return ''; const [y, m, d] = s.split('-'); return `${d}/${m}/${y}`; };

  const tit = $('#vistaTit'), sub = $('#vistaSub'), datos = $('#vistaDatos'), lista = $('#vistaLista'), nEl = $('#vistaN'), barra = $('#barraVista');
  /* v8: medidor de espacio (reemplaza al aviso de colores "¡Te estás pasando!"). Una barra en escala logarítmica de
     30 a 3.500 m², una marca en el tamaño que eligió la familia, el número que cuenta y una sola línea tranquila. */
  datos.innerHTML = '<div class="medidor"><div class="medidor-cab"><b>~0 m²</b><span>necesita la fiesta</span></div><div class="medidor-barra" aria-hidden="true"><i></i><em hidden></em></div><p aria-live="polite"></p></div><div class="vista-cifras"><div><b></b><span></span></div><div><b></b><span>del equipo</span></div></div><div class="vista-precio" hidden><p><b></b><span>Cotización estimada</span></p><small></small></div>';
  const med = $('.medidor', datos), medNum = $('.medidor-cab b', datos), medMarca = $('.medidor-barra em', datos), medTxt = $('.medidor p', datos), cifras = [...datos.querySelectorAll('.vista-cifras > div')];
  /* v10 (pedido del dueño, 15/12): rango de precio ESTIMADO de lo elegido. Sale de precios.js, que ya trae los rangos
     de venta calculados (sin costos internos). Lo que no tiene precio publicado se cotiza en la propuesta. */
  const precioEl = $('.vista-precio', datos), PR = window.CN_PRECIOS;
  let estimado = null;
  const pintarPrecio = () => {
    estimado = PR ? PR.estimar(E.sel, K, E) : null;
    precioEl.hidden = !estimado || !estimado.n;
    if (precioEl.hidden) return;
    $('b', precioEl).textContent = estimado.lo === estimado.hi ? PR.soles(estimado.lo) : `${PR.soles(estimado.lo)} – ${PR.soles(estimado.hi)}`;
    const aparte = estimado.cotizar.length ? ` ${estimado.cotizar.length === 1 ? 'Se cotiza aparte' : 'Se cotizan aparte'}: ${estimado.cotizar.slice(0, 4).map(x => x.toLowerCase()).join(', ')}${estimado.cotizar.length > 4 ? ' y más' : ''}.` : '';
    // v12: el catering, los carritos y el mobiliario se calculan por invitado (precios.js)
    const inv = (+E.ninos || 0) + (+E.adultos || 0);
    $('small', precioEl).textContent = `Para ${inv} invitados: el catering, los carritos y el mobiliario van por persona. El precio final se confirma en la propuesta.${aparte}`;
  };
  const posM2 = a => Math.max(.02, Math.min(1, Math.log(Math.max(a, 30) / 30) / Math.log(3500 / 30)));
  let m2Antes = 0, m2Raf = 0;
  const contar = (a, b) => {
    cancelAnimationFrame(m2Raf);
    if (quieto || !a || a === b) { medNum.textContent = `~${b} m²`; return; }
    const t0 = performance.now();
    const f = ahora => { const k = Math.min(1, (ahora - t0) / 750), e = 1 - Math.pow(1 - k, 3); medNum.textContent = `~${Math.round(a + (b - a) * e)} m²`; if (k < 1) m2Raf = requestAnimationFrame(f); };
    m2Raf = requestAnimationFrame(f);
  };
  function actualizar(guardar = true) {
    const pal = PLAN_FIESTA.paleta(E), plan = PLAN.armar(E);
    // encabezado de la vista previa
    tit.textContent = titulo();
    const partes = [];
    if (E.evento === 'cumple' && E.edad) partes.push(`${edadTxt(E.edad)}`);
    partes.push(E.tema ? `Temática: ${E.tema}` : 'Temática por elegir');
    sub.textContent = partes.join(' · ');
    $('#vista3d').style.setProperty('--f1', pal[0] + '1f'); $('#vista3d').style.setProperty('--f2', pal[1] + '2e');
    // el espacio siempre se adapta a lo elegido: aquí se dice cuánto hace falta
    const area = m2(plan.area);
    // avisos: 1.200 y 2.500 m² (aprobados el 11/12/2026 con las medidas nuevas)
    const nivel = plan.area > 2500 ? 3 : plan.area > 1200 ? 2 : plan.espacio && !plan.entra ? 1 : 0;
    const bancas = plan.bancas || 0, mesasTxt = bancas ? (plan.mesasP ? `bancas de picnic y mesas (${plan.mesasP} de adultos)` : 'bancas de picnic') : `mesas${plan.mesasP ? ` (${plan.mesasP} de adultos)` : ''}`;
    const esp = plan.espacio && plan.espacio.max < 1e8 ? plan.espacio : null;
    let linea;
    if (nivel === 3) linea = 'Es más de lo que entra en una fiesta: conviene quitar algún juego grande.';
    else if (nivel === 2) linea = 'Hace falta un club o un local muy grande.';
    else if (nivel === 1) linea = `Tu espacio (${plan.espacio.d}) queda chico. Lo vemos en la visita técnica o proponemos otro lugar.`;
    else if (esp) linea = `Entra en tu espacio (${esp.d}).`;
    else if (plan.area <= 60) linea = 'Entra en un espacio pequeño, de hasta 60 m².';
    else if (plan.area <= 150) linea = 'Pide un espacio mediano, de 60 a 150 m².';
    else if (plan.area <= 300) linea = 'Pide un espacio grande, de 150 a 300 m².';
    else linea = 'Pide un espacio muy grande, de más de 300 m².';
    if (nivel < 2 && E.lugar === 'propongan') linea += ' Casa Nube propone el local según los invitados y lo elegido.';
    med.dataset.nivel = nivel; med.style.setProperty('--p', posM2(plan.area).toFixed(3));
    medMarca.hidden = !esp; if (esp) med.style.setProperty('--marca', posM2(esp.max).toFixed(3));
    contar(m2Antes, area); m2Antes = area;
    medTxt.innerHTML = `<span class="solo-lector">La fiesta necesita unos ${area} m². </span>${linea}`;
    cifras[0].querySelector('b').textContent = plan.mesasN + plan.mesasP + bancas; cifras[0].querySelector('span').textContent = mesasTxt;
    cifras[1].querySelector('b').textContent = plan.staff;
    pintarPrecio();
    // lista de lo elegido
    const el = elegidos();
    nEl.textContent = el.length;
    lista.innerHTML = el.length ? el.map(({ it, cat, txt }) => `<li style="--cc:${colorCat(cat.id)}">${esc(txt)}<button type="button" data-quitar="${it.id}" aria-label="Quitar ${esc(it.n)}">×</button></li>`).join('') : '<li class="vacio">Aún nada elegido.</li>';
    if (barra) $('b', barra).textContent = el.length;
    $$('output', form).forEach(o => { o.textContent = form.elements[o.htmlFor].value; });
    filtrarEdad(); pintarSugeridas();
    // mensaje de WhatsApp
    const porCat = K.categorias.map(c => { const l = el.filter(x => x.cat === c).map(x => x.txt); if (c.id === 'comida' && E.comidaLibre) l.push(`además: ${E.comidaLibre}`); return l.length ? `• ${c.n}${c.id === 'deco' && E.estilo ? ` (estilo ${E.estilo.toLowerCase()})` : ''}: ${l.join(', ')}` : ''; }).filter(Boolean);
    const lugar = K.lugares.find(x => x.id === E.lugar), tam = K.tamanos.find(x => x.id === E.tamano);
    const filas = [
      `• Celebración: ${nombreEvento()}${E.peque ? ` de ${E.peque}` : ''}${E.evento === 'cumple' && E.edad ? `, ${edadTxt(E.edad)}` : ''}`,
      E.fecha && `• Fecha: ${fechaTxt(E.fecha)}`,
      `• Temática: ${E.tema || 'por definir'}`,
      `• Invitados: ${E.ninos} niños${+E.adultos ? ` y ${E.adultos} adultos` : ''}`,
      `• Lugar: ${[lugar && lugar.n, tam && tam.id !== 'nose' && `espacio ${tam.n.toLowerCase()} (${tam.d})`].filter(Boolean).join(' · ') || 'por definir'}`,
      ...porCat,
      `• Vista previa: la fiesta necesita unos ${area} m² (~${Math.round(plan.W)} × ${Math.round(plan.H)} m)${[plan.mesasN && `${plan.mesasN} mesas para niños`, bancas && `${bancas} bancas de picnic`, plan.mesasP && `${plan.mesasP} mesas para adultos`].filter(Boolean).map((x, i, l) => (i ? (i === l.length - 1 ? ' y ' : ', ') : ', ') + x).join('')}`,
      estimado && estimado.n && `• Cotización estimada en la web: ${estimado.lo === estimado.hi ? PR.soles(estimado.lo) : `${PR.soles(estimado.lo)} – ${PR.soles(estimado.hi)}`} (lo que tiene precio publicado; el resto se cotiza en la propuesta)`,
      `• Contacto: ${E.contacto === 'Llamada' ? `prefiero que me llamen${E.telefono ? ` al ${E.telefono}` : ''}` : 'por WhatsApp'}${E.horario ? `, en la ${E.horario.toLowerCase()}` : ''}`,
      E.notas && `• Notas: ${E.notas}`,
    ].filter(Boolean);
    const msg = `${E.nombre ? `Hola, soy ${E.nombre}.` : 'Hola.'} Armé una fiesta en la web de Casa Nube:\n${filas.join('\n')}`;
    const href = `https://wa.me/${CFG.whatsapp}?text=${encodeURIComponent(msg)}`;
    $$('#enviar, [data-enviar]').forEach(a => { a.href = href; });
    $$('[data-solo="cumple"]', form).forEach(d => { d.hidden = E.evento !== 'cumple'; });
    // aviso a la vista previa
    window.CN_FIESTA = { E: JSON.parse(JSON.stringify(E)), plan, pal };
    document.dispatchEvent(new CustomEvent('cn:fiesta', { detail: window.CN_FIESTA }));
    if (guardar) { clearTimeout(actualizar.t); actualizar.t = setTimeout(() => { try { localStorage.setItem(GUARDA, JSON.stringify(E)); } catch (e) { /* sin almacenamiento */ } }, 300); }
  }

  /* ---------- eventos ---------- */
  const chispas = (x, y, color) => {
    if (quieto) return;
    if (window.CNConfeti) { CNConfeti.lanzar(x, y, { n: 26, fuerza: .55, abre: Math.PI * 1.6 }); return; }
    for (let i = 0; i < 14; i++) {
      const s = document.createElement('i'); s.className = 'chispa';
      s.style.cssText = `left:${x}px;top:${y}px;background:${i % 3 ? COLORES[i % COLORES.length] : color};border-radius:${i % 2 ? '50%' : '2px'}`;
      document.body.append(s);
      const a = Math.random() * Math.PI * 2, d = 40 + Math.random() * 70;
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
  // hasta los 9 años van con sus papás: los adultos siguen a los niños y a la edad, salvo que la familia los cambie
  const adultosAuto = () => {
    if (E.adultosMano || E.evento !== 'cumple') return;
    const a = K.adultosPara(E.edad, E.ninos); if (a == null) return;
    E.adultos = a; if (form.elements.adultos) form.elements.adultos.value = a;
  };
  form.addEventListener('input', e => {
    const n = e.target.name; if (!n || !(n in E) || e.target.type === 'radio') return;
    E[n] = e.target.value;
    if (n === 'tema') { E.temaKey = ''; marcarTema(); }
    if (n === 'adultos') E.adultosMano = true;
    if (n === 'ninos') adultosAuto();
    clearTimeout(form._t); form._t = setTimeout(actualizar, n === 'tema' ? 350 : 0);
  });
  form.addEventListener('change', e => {
    if (e.target.type !== 'radio') return;
    E[e.target.name] = e.target.value;
    if (e.target.name === 'evento' || e.target.name === 'edad') { pintarIdeas(); pintarCategorias(); adultosAuto(); }
    actualizar();
  });
  $('#reiniciar').addEventListener('click', () => { try { localStorage.removeItem(GUARDA); } catch (e) { /* nada */ } location.href = location.pathname; });

  // barra inferior (celular y tableta): lleva a la vista previa
  if (barra) {
    const vista = $('#vista');
    let vistaVisible = false;
    new IntersectionObserver(es => { vistaVisible = es[0].isIntersecting; mostrarBarra(); }, { threshold: .08 }).observe(vista);
    const mostrarBarra = () => { barra.hidden = vistaVisible || scrollY < 420 || matchMedia('(min-width: 1101px)').matches; };
    addEventListener('scroll', mostrarBarra, { passive: true }); addEventListener('resize', mostrarBarra);
  }

  // aviso cuando se llega con una fiesta de ejemplo o con algo ya añadido desde otra página
  if (aviso0) {
    const t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status');
    t.textContent = aviso0;
    document.body.append(t);
    requestAnimationFrame(() => t.classList.add('ver'));
    setTimeout(() => { t.classList.remove('ver'); setTimeout(() => t.remove(), 500); }, 3600);
  }

  // la categoría que se está viendo se marca en la fila de categorías
  if (navCats && 'IntersectionObserver' in window) {
    const vistos = new Map();
    const marcarNav = () => {
      const id = [...vistos.entries()].filter(([, v]) => v).map(([k]) => k)[0];
      $$('a', navCats).forEach(a => { const on = a.getAttribute('href') === '#' + id; a.setAttribute('aria-current', on); if (on && navCats.scrollWidth > navCats.clientWidth) navCats.scrollTo({ left: a.offsetLeft - 24, behavior: quieto ? 'auto' : 'smooth' }); });
    };
    const espia = new IntersectionObserver(es => { es.forEach(x => vistos.set(x.target.id, x.isIntersecting)); marcarNav(); }, { rootMargin: '-40% 0px -55% 0px' });
    const observar = () => { espia.disconnect(); vistos.clear(); $$('.cat', cats).forEach(c => espia.observe(c)); };
    new MutationObserver(observar).observe(cats, { childList: true });
    observar();
  }

  pintarIdeas(); pintarCategorias(); actualizar(false);
});
