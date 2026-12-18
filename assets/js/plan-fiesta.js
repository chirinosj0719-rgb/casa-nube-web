/* Casa Nube · Plan de la fiesta para la vista previa (sin dibujar nada en 3D).
   PLAN_FIESTA.armar(estado) → { W, H, area, objetos: [{ key, tipo, nombre, x, z, w, d, o }], globales, mesasN, mesasP, staff, espacio, entra }
   PLAN_FIESTA.paleta(estado) → 4 colores según la temática y el estilo de decoración.
   PLAN_FIESTA.svg(plan, paleta) → plano visto desde arriba (respaldo si el navegador no tiene 3D).
   Medidas en metros, referenciales: cada lugar se mide en la visita técnica.
   Reglas de mesas y equipo: 1 mesa cada 10 niños, 1 cada 8 adultos, 1 asistente cada 15 niños). */
(function () {
  // Lo que va sobre el escenario o la pista
  const SHOW = ['mago', 'payaso', 'animadoras', 'horaloca', 'robotled', 'concursos', 'freestyle', 'titeres', 'ventrilocuo', 'cuentos', 'burbujas', 'ciencia', 'globoflexia', 'mimos', 'comediante'];
  const PISTA = ['horaloca', 'robotled', 'dj', 'minidisco', 'animadoras'];
  const MED = {
    escenario: [4.8, 3], photocall: [3.2, 1.3], neon: [2.6, .8], mesatorta: [3.6, 2], dj: [2.6, 1.6], parlantes: [2.4, 1], pantalla: [3.4, 1], karaoke: [1.8, 1.4], mesaregalos: [2.2, 1.3], globorevelacion: [1.8, 1.8],
    'inflable:Castillo': [5, 5], 'inflable:Tobogán': [7, 4], 'inflable:Con obstáculos': [9, 3.4], 'inflable:Gigante': [8, 6.4], 'inflable:Para bebés': [4, 4],
    cama: [3.8, 3.8], softplay: [4.2, 4.2], bebes: [3.6, 3.6], 'mecanico:Carrusel': [4.6, 4.6], 'mecanico:Mini tren': [6.4, 3.8], 'mecanico:Avioncitos': [4.6, 4.6],
    autos: [6.4, 5.2], toro: [5, 5], circuito: [6.4, 4.2], futbolburbuja: [10, 6.4], lasertag: [8.4, 6.4], feria: [3.4, 2.4], gamer: [4.2, 3.2], camion: [9.4, 3.2], vr: [3.2, 3.2], granja: [4.4, 4.4], pintacaritas: [2.6, 2.2],
    carrito: [1.9, 1.6], mesadulces: [3.2, 1.6], fuente: [1.7, 1.7], barra: [3.6, 1.7], cabina360: [3, 3], fotocabina: [2.4, 2.4], lounge: [3.8, 3.2],
    mesaN: [2.5, 2.5], mesaA: [2.9, 2.9], banos: [2.6, 1.6], generador: [1.5, 1.3],
    cancha: [15, 10], circuitoautos: [8, 5], tesoro: [2.6, 1.6], tradicionales: [8, 4], talleres: [3.6, 2.6], paintball: [20, 15], arqueria: [12, 6], parrilla: [3, 2.4],
  };
  const NOMBRE = {
    escenario: 'Escenario del show', photocall: 'Photocall', neon: 'Letrero de neón', mesatorta: 'Mesa de torta', dj: 'Cabina del DJ', parlantes: 'Equipo de sonido', pantalla: 'Proyector y pantalla', karaoke: 'Karaoke', mesaregalos: 'Mesa de regalos', globorevelacion: 'Globo de revelación',
    cama: 'Cama elástica', softplay: 'Soft play y piscina de pelotas', bebes: 'Juegos para bebés', autos: 'Carritos chocones', toro: 'Toro mecánico', circuito: 'Circuito y gymkana', futbolburbuja: 'Fútbol burbuja', lasertag: 'Laser tag', feria: 'Juegos de feria', gamer: 'Zona gamer', camion: 'Camión gamer', vr: 'Realidad virtual', granja: 'Mini granja', pintacaritas: 'Pintacaritas y glitter',
    mesadulces: 'Mesa de dulces', fuente: 'Fuente de chocolate', barra: 'Barra para adultos', cabina360: 'Cabina 360', fotocabina: 'Fotocabina', lounge: 'Sala lounge', pista: 'Pista de baile', mesaN: 'Mesa de niños', mesaA: 'Mesa de adultos', banos: 'Baños portátiles', generador: 'Grupo electrógeno', toldo: 'Toldo',
    cancha: 'Cancha de fútbol', circuitoautos: 'Circuito de carritos eléctricos', tesoro: 'Búsqueda del tesoro', tradicionales: 'Juegos tradicionales', talleres: 'Talleres', paintball: 'Paintball infantil', arqueria: 'Arquería con flechas de espuma', parrilla: 'Parrilla',
    pinata: 'Piñata', maquinaburbujas: 'Máquina de burbujas', humo: 'Humo de colores', confeti: 'Cañones de confeti', munecos: 'Muñeco de la temática', princesas: 'Princesa', heroesvivo: 'Superhéroe', figuras: 'Figura grande', fotografo: 'Fotógrafo', drone: 'Drone',
  };
  const GAP = .9, M = 1.2;

  function estante(items, ancho) {
    let x = 0, z = 0, filaD = 0, w = 0;
    const out = [];
    items.forEach(it => {
      const [iw, id] = it.m;
      if (x > 0 && x + iw > ancho + .01) { z += filaD + GAP; x = 0; filaD = 0; }
      out.push({ ...it, lx: x + iw / 2, lz: z + id / 2 });
      x += iw + GAP; filaD = Math.max(filaD, id); w = Math.max(w, x - GAP);
    });
    return { items: out, w, d: items.length ? z + filaD : 0 };
  }
  const obj = (tipo, o = {}, medida) => ({ tipo, o, m: medida || MED[tipo], nombre: o.nombre || NOMBRE[tipo] || tipo });

  function armar(e) {
    const sel = e.sel || {}, t = id => !!sel[id], tipos = id => (Array.isArray(sel[id]) ? sel[id] : []);
    const n = Math.max(0, +e.ninos || 0), p = Math.max(0, +e.adultos || 0);
    const mesasN = Math.ceil(n / 10), mesasP = Math.ceil(p / 8), staff = 1 + Math.ceil(n / 15);

    /* fila del fondo: escenario y photocall a la izquierda, la torta al centro, música a la derecha */
    const figuras = SHOW.filter(t);
    const izq = [], der = [];
    if (t('photocall') || t('gigantografia')) izq.push(obj('photocall', { neon: t('neon') }));
    else if (t('neon')) izq.push(obj('neon'));
    if (figuras.length) izq.push(obj('escenario', { figuras }));
    const torta = obj('mesatorta', { arco: t('arco'), trono: t('trono'), deco: t('mesatorta') || t('decotematica'), torta: t('torta'), regalo: e.evento === 'baby' || e.evento === 'revelacion' });
    if (t('globorevelacion')) der.push(obj('globorevelacion'));
    if (t('mesaregalos')) der.push(obj('mesaregalos'));
    if (t('dj')) der.push(obj('dj', { luces: t('minidisco') })); else if (t('sonido')) der.push(obj('parlantes'));
    if (t('proyector')) der.push(obj('pantalla'));
    if (t('karaoke')) der.push(obj('karaoke'));
    const fondo = [...izq, torta, ...der];

    /* columna de juegos */
    const juegos = [];
    if (t('futbol')) juegos.push(obj('cancha', { nombre: 'Fútbol: ' + tipos('futbol').join(', ').toLowerCase() }));
    ['paintball', 'arqueria', 'circuitoautos', 'tradicionales'].forEach(k => t(k) && juegos.push(obj(k)));
    tipos('inflable').forEach(k => juegos.push(obj('inflable:' + k, { nombre: k === 'Para bebés' ? 'Inflable para bebés' : k === 'Con obstáculos' ? 'Inflable con obstáculos' : k === 'Gigante' ? 'Inflable gigante' : (k === 'Tobogán' ? 'Tobogán inflable' : 'Castillo inflable') })));
    ['cama', 'softplay', 'bebes'].forEach(k => t(k) && juegos.push(obj(k)));
    tipos('mecanicos').forEach(k => juegos.push(obj('mecanico:' + k, { nombre: k })));
    ['autos', 'toro', 'circuito', 'futbolburbuja', 'lasertag', 'feria', 'gamer'].forEach(k => t(k) && juegos.push(obj(k)));
    if (t('camiongamer')) juegos.push(obj('camion'));
    ['vr', 'granja'].forEach(k => t(k) && juegos.push(obj(k)));
    if (t('pintacaritas') || t('glitter')) juegos.push(obj('pintacaritas'));
    if (t('talleres')) juegos.push(obj('talleres', { nombre: 'Talleres: ' + tipos('talleres').join(', ').toLowerCase() }));
    if (t('tesoro')) juegos.push(obj('tesoro'));

    /* columna de comida y fotos */
    const comida = [];
    tipos('carritos').forEach((k, i) => comida.push(obj('carrito', { sabor: k, i, nombre: 'Carrito de ' + k.toLowerCase() })));
    ['mesadulces', 'fuente', 'cabina360', 'fotocabina', 'barra', 'lounge', 'parrilla'].forEach(k => t(k) && comida.push(obj(k)));

    /* centro: pista y mesas de los niños (con toldo si lo pidieron) */
    const conPista = PISTA.some(t);
    const lado = Math.min(10, Math.max(4.4, Math.sqrt(n * .55)));
    const colsN = Math.max(1, Math.ceil(Math.sqrt(mesasN * 1.15))), filasN = Math.ceil(mesasN / colsN);
    const mesasW = mesasN ? colsN * MED.mesaN[0] : 0, mesasD = mesasN ? filasN * MED.mesaN[1] : 0;
    const extras = ['pinata', 'maquinaburbujas', 'humo', 'confeti'].filter(t);
    const gente = ['munecos', 'princesas', 'heroesvivo', 'figuras', 'fotografo', 'video', 'drone'].filter(t).filter((k, i, a) => !(k === 'video' && a.includes('fotografo')));
    const centroW = Math.max(conPista ? lado : 0, mesasW, extras.length ? 4 : 0);
    const pistaD = conPista ? lado : (extras.length || gente.length ? 2.6 : 0);
    const centroD = pistaD + (pistaD && mesasD ? GAP + .4 : 0) + mesasD;

    /* fila del frente: mesas de adultos y servicios */
    const colsA = mesasP ? Math.max(1, Math.ceil(Math.sqrt(mesasP * 1.5))) : 0, filasA = mesasP ? Math.ceil(mesasP / colsA) : 0;
    const serv = []; if (t('banos')) serv.push(obj('banos')); if (t('generador')) serv.push(obj('generador'));
    const S = estante(serv, 3);
    const adW = colsA * MED.mesaA[0], adD = filasA * MED.mesaA[1];
    const filaCW = adW + (S.items.length ? (adW ? GAP * 1.4 : 0) + S.w : 0), filaCD = Math.max(adD, S.d);
    const filaAW = fondo.reduce((s, o) => s + o.m[0], 0) + GAP * (fondo.length - 1), filaAD = Math.max(...fondo.map(o => o.m[1]));

    /* juegos y comida: se prueban varios anchos y se queda el plano más compacto (algo más ancho que hondo, como se ve en pantalla) */
    const porFondo = l => l.slice().sort((a, b) => b.m[1] - a.m[1]);
    const juegosO = porFondo(juegos), comidaO = porFondo(comida);
    const anchos = l => {
      if (!l.length) return [0];
      const min = Math.max(...l.map(i => i.m[0])), max = l.reduce((s, i) => s + i.m[0], 0) + GAP * (l.length - 1), paso = Math.max(.5, (max - min) / 40), out = [];
      for (let w = min; w < max + paso; w += paso) out.push(Math.min(w, max));
      return out;
    };
    let mejor = null;
    anchos(juegosO).forEach(wj => anchos(comidaO).forEach(wc => {
      const J = estante(juegosO, wj), C = estante(comidaO, wc);
      const bloques = [J.items.length && { tipo: 'J', w: J.w, d: J.d }, (centroW > 0) && { tipo: 'C', w: centroW, d: centroD }, C.items.length && { tipo: 'R', w: C.w, d: C.d }].filter(Boolean);
      const filaBW = bloques.reduce((s, b) => s + b.w, 0) + GAP * 1.4 * Math.max(0, bloques.length - 1);
      const filaBD = Math.max(0, ...bloques.map(b => b.d));
      const W = Math.max(filaAW, filaBW, filaCW, 6) + 2 * M;
      const H = filaAD + (filaBD ? GAP * 1.6 + filaBD : 0) + (filaCD ? GAP * 1.6 + filaCD : 0) + 2 * M;
      const r = W / H, costo = W * H * (1 + Math.max(0, r - 1.8) * .6 + Math.max(0, 1.05 - r) * .8);
      if (!mejor || costo < mejor.costo - .01) mejor = { costo, J, C, bloques, filaBW, filaBD, W, H };
    }));
    const { J, C, bloques, filaBW, filaBD, W, H } = mejor;
    const x0 = -W / 2, z0 = -H / 2;
    const objetos = [];
    const poner = (o, x, z, extra = {}) => objetos.push({ key: '', tipo: o.tipo, nombre: o.nombre, o: o.o, w: o.m[0], d: o.m[1], x, z, ...extra });

    // fila A centrada
    let cx = -filaAW / 2, zA = z0 + M + filaAD / 2;
    fondo.forEach(o => { poner(o, cx + o.m[0] / 2, zA); cx += o.m[0] + GAP; });
    // fila B
    const zB = z0 + M + filaAD + GAP * 1.6;
    let bx = -filaBW / 2;
    bloques.forEach(b => {
      if (b.tipo === 'J') J.items.forEach(it => poner(it, bx + it.lx, zB + it.lz));
      if (b.tipo === 'R') C.items.forEach(it => poner(it, bx + it.lx, zB + it.lz));
      if (b.tipo === 'C') {
        const mid = bx + b.w / 2;
        if (conPista) poner(obj('pista', { disco: t('minidisco'), robot: t('robotled') }, [lado, lado]), mid, zB + lado / 2);
        // extras y gente alrededor de la pista
        const r = (conPista ? lado / 2 : 1.3) + .2;
        extras.forEach((k, i) => { const a = [-.8, .8, -2.35, 2.35][i] ?? 0; poner(obj(k, {}, [1.2, 1.2]), mid + Math.sin(a) * r * 1.05, zB + pistaD / 2 - Math.cos(a) * r * .9); });
        gente.forEach((k, i) => { const a = (i / Math.max(1, gente.length)) * Math.PI * 2 + .5; poner(obj(k === 'video' ? 'fotografo' : k, { nombre: NOMBRE[k === 'video' ? 'fotografo' : k] }, [.9, .9]), mid + Math.cos(a) * r * .62, zB + pistaD / 2 + Math.sin(a) * r * .62); });
        // mesas de niños
        const zM = zB + pistaD + (pistaD ? GAP + .4 : 0);
        for (let i = 0; i < mesasN; i++) {
          const c = i % colsN, f = Math.floor(i / colsN);
          poner(obj('mesaN', { centros: t('centros'), helio: t('helio'), i }), mid - mesasW / 2 + (c + .5) * MED.mesaN[0], zM + (f + .5) * MED.mesaN[1]);
        }
        if (t('toldo') && mesasN) poner(obj('toldo', {}, [mesasW + .6, mesasD + .6]), mid, zM + mesasD / 2);
      }
      bx += b.w + GAP * 1.4;
    });
    // fila C
    if (filaCD) {
      const zC = zB + (filaBD ? filaBD + GAP * 1.6 : 0);
      let ccx = -filaCW / 2;
      for (let i = 0; i < mesasP; i++) {
        const c = i % colsA, f = Math.floor(i / colsA);
        poner(obj('mesaA', { centros: t('centros'), i }), ccx + (c + .5) * MED.mesaA[0], zC + (f + .5) * MED.mesaA[1]);
      }
      ccx += adW + (adW ? GAP * 1.4 : 0);
      S.items.forEach(it => poner(it, ccx + it.lx, zC + it.lz));
    }
    // claves estables: tipo + opciones + número de repetición
    const vistos = {};
    objetos.forEach(o => { const base = o.tipo + '|' + JSON.stringify(o.o); vistos[base] = (vistos[base] || 0) + 1; o.key = base + '#' + vistos[base]; });

    const globales = { guirnaldas: t('lucesdeco'), deco: t('decotematica'), arco: t('arco'), helio: t('helio') };
    const tam = window.CATALOGO && CATALOGO.tamanos.find(x => x.id === e.tamano);
    // El piso siempre se adapta a lo elegido; el tamaño que indicó la familia solo sirve para avisar si queda chico
    const espacio = tam && tam.max ? { max: tam.max, nombre: tam.n, d: tam.d } : null;
    const entra = !espacio || W * H <= espacio.max * 1.05;
    return { W: +W.toFixed(1), H: +H.toFixed(1), area: Math.round(W * H), objetos, globales, mesasN, mesasP, staff, espacio, entra, ninos: n, adultos: p };
  }

  /* Colores: temática ilustrada → idea con paleta → texto libre (se elige una paleta según el texto); luego el estilo */
  const mezclar = (a, b, k) => { const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16); const c = s => Math.round(((pa >> s) & 255) * (1 - k) + ((pb >> s) & 255) * k); return '#' + ((1 << 24) + (c(16) << 16) + (c(8) << 8) + c(0)).toString(16).slice(1); };
  const luz = h => { const v = parseInt(h.slice(1), 16); return (((v >> 16) & 255) * .299 + ((v >> 8) & 255) * .587 + (v & 255) * .114) / 255; };
  function paleta(e) {
    let base = null;
    const norm = s => (s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').trim();
    // un paquete (paquetes.js) trae sus propios colores
    if (Array.isArray(e.colores) && e.colores.length >= 4) base = e.colores.slice();
    if (!base && e.temaKey && window.TEMAS && TEMAS[e.temaKey]) base = TEMAS[e.temaKey].colores.slice();
    if (!base && window.CATALOGO && e.tema) {
      const q = norm(e.tema);
      for (const g of Object.values(CATALOGO.ideas)) { const f = g.find(([nm]) => norm(nm) === q); if (f) { base = f[1].slice(); break; } }
      if (!base && window.TEMAS) { const k = Object.keys(TEMAS).find(k => norm(TEMAS[k].nombre) === q); if (k) base = TEMAS[k].colores.slice(); }
      if (!base) { let h = 0; for (const ch of q) h = (h * 31 + ch.charCodeAt(0)) >>> 0; base = CATALOGO.paletas[h % CATALOGO.paletas.length].slice(); }
    }
    if (!base) base = ['#4A9BEA', '#FFC83D', '#FF7DB0', '#3FCF9B'];
    // el color más vivo primero
    base.sort((a, b) => Math.abs(luz(a) - .55) - Math.abs(luz(b) - .55));
    switch (e.estilo) {
      case 'Pastel': return base.map(c => mezclar(c, '#FFFFFF', .42));
      case 'Elegante': return [mezclar(base[0], '#1B2A47', .25), '#E2C98F', '#FFFFFF', '#1B2A47'];
      case 'Natural': return [mezclar(base[0], '#C9A97A', .45), '#A8C69F', '#E7D3B0', '#FFFFFF'];
      case 'Minimalista': return [base[0], '#FFFFFF', '#E9EEF5', '#0B1220'];
      default: return base;
    }
  }

  /* Plano desde arriba (si no hay 3D) */
  function svg(plan, pal) {
    const S = 22, pad = 16, W = plan.W * S, H = plan.H * S;
    const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    let s = `<svg viewBox="${-pad} ${-pad} ${W + pad * 2} ${H + pad * 2}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Plano de la fiesta"><rect width="${W}" height="${H}" fill="#F3F5F8" stroke="#C3CAD5"/>`;
    plan.objetos.forEach((o, i) => {
      const x = (o.x + plan.W / 2 - o.w / 2) * S, y = (o.z + plan.H / 2 - o.d / 2) * S, c = o.tipo === 'toldo' ? 'none' : pal[i % pal.length];
      const redondo = /mesa[NA]|pista/.test(o.tipo) ? (o.tipo === 'pista' ? 4 : o.w * S / 2.6) : 3;
      s += `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${(o.w * S).toFixed(1)}" height="${(o.d * S).toFixed(1)}" rx="${redondo.toFixed(1)}" fill="${c}" fill-opacity="${o.tipo === 'pista' ? .35 : .9}" stroke="#0B1220" stroke-opacity=".35"${o.tipo === 'toldo' ? ' stroke-dasharray="6 5"' : ''}/>`;
      if (o.w * S > 70 && !/mesa[NA]/.test(o.tipo)) s += `<text x="${(x + o.w * S / 2).toFixed(1)}" y="${(y + o.d * S / 2 + 4).toFixed(1)}" text-anchor="middle" font-family="Nunito, sans-serif" font-size="11" font-weight="600" fill="#0B1220">${esc(o.nombre)}</text>`;
    });
    return s + '</svg>';
  }

  window.PLAN_FIESTA = { armar, paleta, svg, NOMBRE };
})();
