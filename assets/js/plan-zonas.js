/* Casa Nube · Orden por zonas de la vista previa 3D (el que usa "Arma tu fiesta" y las fiestas de ejemplo).
   Aprobado por el dueño el 11/12/2026 ("apruebo totalmente… aprueba todo"), con estos ajustes: más niños, pista más grande;
   más papás, más mesas y pegadas a la pista; sin mesas para los chiquitos; bancas de picnic en las fiestas de fútbol.
   PLAN_ZONAS.armar(estado) → { W, H, area, objetos, globales, mesasN, mesasP, bancas, staff, espacio, entra, ... } para vista3d.js.
   PLAN_ZONAS.MED → medidas en metros (ancho × fondo), estimadas: se confirman con cada proveedor.
   Zonas:
   - Fondo: torta y momentos a un lado, ESCENARIO al centro, música al otro lado. Detrás del escenario, el telón temático.
   - Delante del escenario: la PISTA (0,42 m² por niño, mínimo 16 m²). Detrás, las mesas de los niños (desde los 4 años;
     en fútbol, bancas de picnic). A los dos lados de la pista, pegadas a ella, las mesas de los papás.
   - Más afuera, a los dos lados: los juegos, repartidos por área (los más grandes al fondo, cerca del centro).
   - Frente: comida y catering a un lado, la ENTRADA al centro, fotos al otro lado.
   - 1 m libre en el perímetro y pasillos de 1,2 m entre zonas. */
(function () {
  const SHOW = ['mago', 'payaso', 'showprincesas', 'animadoras', 'horaloca', 'robotled', 'concursos', 'freestyle', 'titeres', 'ventrilocuo', 'cuentos', 'burbujas', 'ciencia', 'globoflexia', 'mimos', 'comediante'];
  const PISTA = ['horaloca', 'robotled', 'dj', 'minidisco', 'animadoras'];
  const MED = {
    escenario: [4.8, 2.4], escenarioG: [6, 3], telon: [5.6, .5], entrada: [3.2, .8],
    photocall: [3.2, 1.3], neon: [2.6, .8], mesatorta: [3.6, 2], dj: [2.6, 1.6], parlantes: [2.4, 1], pantalla: [3.4, 1], karaoke: [1.8, 1.4], mesaregalos: [2.2, 1.3], globorevelacion: [1.8, 1.8],
    'inflable:Castillo': [4.5, 4], 'inflable:Tobogán': [7, 4], 'inflable:Con obstáculos': [10, 3], 'inflable:Gigante': [8, 6], 'inflable:Para bebés': [3, 3],
    cama: [4, 4], softplay: [4, 4], bebes: [3, 3], 'mecanico:Carrusel': [4.5, 4.5], 'mecanico:Mini tren': [8, 4], 'mecanico:Avioncitos': [4.5, 4.5],
    autos: [8, 6], toro: [5, 5], circuito: [8, 4], futbolburbuja: [15, 10], lasertag: [12, 8], feria: [3.4, 2.4], gamer: [4.2, 3.2], camion: [10, 3.5], vr: [3, 3], granja: [4.5, 4.5], pintacaritas: [2.6, 2.2],
    cancha: [15, 10], circuitoautos: [8, 5], tesoro: [2.6, 1.6], tradicionales: [8, 4], talleres: [3.6, 2.6], paintball: [20, 15], arqueria: [12, 6],
    carrito: [2, 1.6], mesadulces: [3, 1.5], fuente: [1.7, 1.7], barra: [3.6, 1.7], parrilla: [3, 2.5], cabina360: [3, 3], fotocabina: [2.4, 2.4], lounge: [3.8, 3.2],
    mesaN: [2.5, 2.5], mesaA: [2.9, 2.9], picnic: [2.3, 2.1], banos: [2.6, 1.6], generador: [1.5, 1.3],
    estacion: [2.6, 2], buffet: [4.4, 1.8], bebidas: [2.4, 1.5], bocaditos: [2.4, 1.5],
  };
  const GAP = 1.2, M = 1, LADO = 1.6, ENTRADA = 3.4, M2_NINO = .42, PEGADO = .6, EDAD_MESAS = 4;
  const ESTACIONES = [['hotdogs', 'Estación de hot dogs'], ['hamburguesas', 'Estación de hamburguesas'], ['pizzas', 'Estación de pizzas'], ['salchipapas', 'Estación de salchipapas'], ['pollo', 'Pollo a la brasa'], ['anticuchos', 'Anticuchos'], ['sanguches', 'Sánguches y triples']];
  const NOMBRE = () => (window.PLAN_FIESTA && PLAN_FIESTA.NOMBRE) || {};
  const obj = (tipo, o = {}, medida) => ({ tipo, o, m: medida || MED[tipo], nombre: o.nombre || NOMBRE()[tipo] || tipo });

  // estante: filas de izquierda a derecha, sin pasar el ancho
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
  // columna de juegos: el ancho que ocupa menos lugar, intentando no pasar el fondo del centro
  function columna(items, alto) {
    if (!items.length) return { items: [], w: 0, d: 0 };
    const min = Math.max(...items.map(i => i.m[0])), max = items.reduce((s, i) => s + i.m[0], 0) + GAP * (items.length - 1);
    let mejor = null;
    for (let w = min; w <= max + .01; w += .5) {
      const E = estante(items, w), costo = E.w * Math.max(E.d, alto) + Math.max(0, E.d - alto) * 6;
      if (!mejor || costo < mejor.costo - .01) mejor = { ...E, costo };
    }
    return mejor;
  }

  // reparte los juegos entre los dos lados: se prueban todas las combinaciones (hasta 10 juegos) y gana la más compacta,
  // con un castigo si todo queda cargado a un costado
  function repartir(juegos, alto, centroW) {
    const orden = juegos.slice().sort((a, b) => b.m[0] * b.m[1] - a.m[0] * a.m[1]), k = orden.length;
    if (!k) return [columna([], alto), columna([], alto)];
    if (k > 10) {
      const lados = [[], []], areaLado = [0, 0];
      orden.forEach(j => { const i = areaLado[0] <= areaLado[1] ? 0 : 1; lados[i].push(j); areaLado[i] += j.m[0] * j.m[1]; });
      return [columna(lados[0], alto), columna(lados[1], alto)];
    }
    const memo = new Map(), full = (1 << k) - 1;
    const col = mask => { if (!memo.has(mask)) memo.set(mask, columna(orden.filter((_, i) => (mask >> i) & 1), alto)); return memo.get(mask); };
    let mejor = null;
    for (let mask = 0; mask <= full; mask++) {
      const A = col(mask), B = col(full ^ mask);
      const w = centroW + A.w + B.w + (A.w ? LADO : 0) + (B.w ? LADO : 0), d = Math.max(A.d, B.d, alto);
      const aA = A.w * A.d, aB = B.w * B.d, desbalance = Math.abs(aA - aB) / Math.max(1, aA + aB);
      const costo = w * d * (1 + .3 * desbalance);
      if (!mejor || costo < mejor.costo - .01) mejor = { costo, A, B };
    }
    return [mejor.A, mejor.B];
  }

  function armar(e) {
    const sel = e.sel || {}, t = id => !!sel[id], tipos = id => (Array.isArray(sel[id]) ? sel[id] : []);
    const n = Math.max(0, +e.ninos || 0), p = Math.max(0, +e.adultos || 0);
    const mesasP = Math.ceil(p / 8), staff = 1 + Math.ceil(n / 15);
    // mesas de los niños: desde los 4 años. Los más chiquitos (y en baby shower, revelación y bautizo) comen con sus papás.
    // En las fiestas de fútbol van bancas de picnic, para comer la parrilla o el catering.
    const edad = +e.edad || 0;
    const chiquitos = ['baby', 'revelacion', 'bautizo'].includes(e.evento) || (e.evento === 'cumple' && edad > 0 && edad < EDAD_MESAS);
    const futbol = t('futbol') || e.temaKey === 'futbol' || /f[uú]tbol/i.test(e.tema || '');
    const tipoN = chiquitos ? '' : futbol ? 'picnic' : 'mesaN';
    const mesasN = tipoN ? Math.ceil(n / (tipoN === 'picnic' ? 8 : 10)) : 0, MN = MED[tipoN || 'mesaN'];
    const objetos = [];
    const poner = (o, x, z) => objetos.push({ key: '', tipo: o.tipo, nombre: o.nombre, o: o.o, w: o.m[0], d: o.m[1], x, z });
    const deco = t('decotematica');

    /* 1. Fondo: torta | escenario | música (z = 0 es el borde de atrás) */
    const figuras = SHOW.filter(t);
    const esc = figuras.length ? obj('escenario', { figuras }, figuras.length >= 3 ? MED.escenarioG : MED.escenario) : null;
    const izq = [obj('mesatorta', { arco: t('arco'), trono: t('trono'), deco: t('mesatorta') || deco, torta: t('torta'), regalo: e.evento === 'baby' || e.evento === 'revelacion' })];
    if (t('globorevelacion')) izq.push(obj('globorevelacion'));
    if (t('mesaregalos')) izq.push(obj('mesaregalos'));
    if (t('neon') && !t('photocall')) izq.push(obj('neon'));
    const der = [];
    if (t('dj')) der.push(obj('dj', { luces: t('minidisco') })); else if (t('sonido')) der.push(obj('parlantes'));
    if (t('proyector')) der.push(obj('pantalla'));
    if (t('karaoke')) der.push(obj('karaoke'));
    if (t('generador')) der.push(obj('generador'));
    if (t('banos')) der.push(obj('banos'));
    // sin show, la torta va al centro del fondo
    const centro = esc || izq.shift();
    const fondoD = Math.max(centro.m[1], ...izq.map(o => o.m[1]), ...der.map(o => o.m[1]));
    const zTelon = esc && deco ? MED.telon[1] + .3 : 0;
    const zF = zTelon + fondoD / 2;
    poner(centro, 0, zTelon + centro.m[1] / 2 + (fondoD - centro.m[1]));
    if (esc && deco) poner(obj('telon', {}, [esc.m[0] + .8, MED.telon[1]]), 0, MED.telon[1] / 2);
    let xi = -centro.m[0] / 2 - GAP; izq.forEach(o => { poner(o, xi - o.m[0] / 2, zF); xi -= o.m[0] + GAP; });
    let xd = centro.m[0] / 2 + GAP; der.forEach(o => { poner(o, xd + o.m[0] / 2, zF); xd += o.m[0] + GAP; });

    /* 2. Centro: la pista delante del escenario, las mesas de los niños detrás y las de los papás a los lados */
    const zP = zTelon + fondoD + GAP;
    const hayPista = !!esc || PISTA.some(t);
    const area = Math.max(16, M2_NINO * n);
    const pw = hayPista ? Math.max(esc ? esc.m[0] : 4, Math.ceil(Math.sqrt(area * 1.3) * 2) / 2) : 0;
    const pd = hayPista ? Math.max(3, Math.ceil(area / pw * 2) / 2) : 0;
    if (hayPista) {
      poner(obj('pista', { disco: t('minidisco'), robot: t('robotled') }, [pw, pd]), 0, zP + pd / 2);
      if (deco || t('lucesdeco')) poner(obj('guirnaldas', { nombre: 'Banderines sobre la pista' }, [pw, pd]), 0, zP + pd / 2);
    }
    const extras = ['pinata', 'maquinaburbujas', 'humo', 'confeti'].filter(t);
    const gente = ['munecos', 'princesas', 'heroesvivo', 'figuras', 'fotografo', 'drone'].filter(t);
    if (hayPista) {
      // piñata, burbujas, humo y confeti en las esquinas de la pista (a los lados ya están las mesas de los papás); los personajes, adelante
      extras.forEach((k, i) => poner(obj(k, {}, [1.2, 1.2]), (i % 2 ? 1 : -1) * (pw / 2 - .7), zP + (i < 2 ? .7 : Math.max(1.9, pd - .7))));
      gente.forEach((k, i) => poner(obj(k, { nombre: NOMBRE()[k] }, [.9, .9]), -pw / 2 + .8 + i * 1.1, zP + pd - .6));
    } else {
      // sin pista: en una fila delante de la torta
      const fila = [...extras.map(k => [k, 1.2, {}]), ...gente.map(k => [k, .9, { nombre: NOMBRE()[k] }])];
      let x = -(fila.reduce((s, f) => s + f[1] + .4, 0) - .4) / 2;
      fila.forEach(([k, m, o]) => { poner(obj(k, o, [m, m]), x + m / 2, zP + .7); x += m + .4; });
    }
    const zonaExtra = !hayPista && (extras.length || gente.length) ? 1.4 + GAP : 0;
    const colsN = mesasN ? Math.max(1, Math.min(mesasN, Math.max(Math.round((pw || 5) / MN[0]), Math.ceil(Math.sqrt(mesasN))))) : 0;
    const filasN = colsN ? Math.ceil(mesasN / colsN) : 0;
    const tw = colsN * MN[0], td = filasN * MN[1], zM = zP + (pd ? pd + GAP : zonaExtra);
    const platos = t('menuinfantil');
    for (let i = 0; i < mesasN; i++) {
      const c = i % colsN, f = Math.floor(i / colsN);
      const o = tipoN === 'picnic' ? obj('picnic', { platos, i, nombre: 'Banca de picnic' }) : obj('mesaN', { centros: t('centros'), helio: t('helio'), platos, i });
      poner(o, -tw / 2 + (c + .5) * MN[0], zM + (f + .5) * MN[1]);
    }
    // sin pista (baby shower, bautizo): las mesas de los adultos van al centro, delante de la torta
    const adCentro = !hayPista && mesasP > 0;
    const colsC = adCentro ? Math.max(colsN, Math.ceil(Math.sqrt(mesasP * 1.3))) : 0, filasC = adCentro ? Math.ceil(mesasP / colsC) : 0;
    const aw = colsC * MED.mesaA[0], ad = filasC * MED.mesaA[1], zAC = zM + (td ? td + GAP : 0);
    for (let i = 0; adCentro && i < mesasP; i++) {
      const c = i % colsC, f = Math.floor(i / colsC);
      poner(obj('mesaA', { centros: t('centros'), i }), -aw / 2 + (c + .5) * MED.mesaA[0], zAC + (f + .5) * MED.mesaA[1]);
    }
    const nucleoW = Math.max(esc ? esc.m[0] : 0, pw, tw, aw, 4), nucleoD = (pd ? pd + GAP : zonaExtra) + td + (ad ? (td ? GAP : 0) + ad : 0);
    // con pista: las mesas de los papás a los dos lados, pegadas a ella. Primero la columna junto a la pista, de atrás hacia
    // adelante; si no alcanza, una segunda columna (máximo dos por lado) y luego bajan hacia el frente.
    const porLado = adCentro || !mesasP ? [0, 0] : [Math.ceil(mesasP / 2), Math.floor(mesasP / 2)];
    const filasMax = Math.max(1, Math.floor((nucleoD + .01) / MED.mesaA[1]));
    const colsLado = porLado[0] ? Math.min(2, Math.ceil(porLado[0] / filasMax)) : 0, filasLado = colsLado ? Math.ceil(porLado[0] / colsLado) : 0;
    const anchoLado = colsLado * MED.mesaA[0];
    [-1, 1].forEach((s, l) => {
      for (let i = 0; i < porLado[l]; i++) {
        const c = Math.floor(i / filasLado), f = i % filasLado;
        poner(obj('mesaA', { centros: t('centros'), i: i * 2 + l }), s * (nucleoW / 2 + PEGADO + (c + .5) * MED.mesaA[0]), zP + (f + .5) * MED.mesaA[1]);
      }
    });
    // el toldo cubre las mesas de los niños; si no hay, las de los adultos
    if (t('toldo')) {
      if (mesasN) poner(obj('toldo', {}, [tw + .6, td + .6]), 0, zM + td / 2);
      else if (adCentro) poner(obj('toldo', {}, [aw + .6, ad + .6]), 0, zAC + ad / 2);
      else if (colsLado) [-1, 1].forEach((s, l) => porLado[l] && poner(obj('toldo', { lado: l }, [Math.min(colsLado, Math.ceil(porLado[l] / filasLado)) * MED.mesaA[0] + .6, Math.min(filasLado, porLado[l]) * MED.mesaA[1] + .6]), s * (nucleoW / 2 + PEGADO + Math.min(colsLado, Math.ceil(porLado[l] / filasLado)) * MED.mesaA[0] / 2), zP + Math.min(filasLado, porLado[l]) * MED.mesaA[1] / 2));
    }
    const centroW = nucleoW + (anchoLado ? 2 * (PEGADO + anchoLado) : 0), centroD = Math.max(nucleoD, filasLado * MED.mesaA[1]);

    /* 3. Juegos a los dos lados, repartidos por área; los más grandes al fondo y cerca del centro */
    const juegos = [];
    const nomInf = k => ({ 'Para bebés': 'Inflable para bebés', 'Con obstáculos': 'Inflable con obstáculos', Gigante: 'Inflable gigante', 'Tobogán': 'Tobogán inflable' }[k] || 'Castillo inflable');
    if (t('futbol')) juegos.push(obj('cancha', { nombre: 'Fútbol: ' + tipos('futbol').join(', ').toLowerCase() }));
    ['paintball', 'arqueria', 'circuitoautos', 'tradicionales'].forEach(k => t(k) && juegos.push(obj(k)));
    tipos('inflable').forEach(k => juegos.push(obj('inflable:' + k, { nombre: nomInf(k) })));
    ['cama', 'softplay', 'bebes'].forEach(k => t(k) && juegos.push(obj(k)));
    tipos('mecanicos').forEach(k => juegos.push(obj('mecanico:' + k, { nombre: k })));
    ['autos', 'toro', 'circuito', 'futbolburbuja', 'lasertag', 'feria', 'gamer'].forEach(k => t(k) && juegos.push(obj(k)));
    if (t('camiongamer')) juegos.push(obj('camion'));
    ['vr', 'granja'].forEach(k => t(k) && juegos.push(obj(k)));
    if (t('pintacaritas') || t('glitter')) juegos.push(obj('pintacaritas'));
    if (t('talleres')) juegos.push(obj('talleres', { nombre: 'Talleres: ' + tipos('talleres').join(', ').toLowerCase() }));
    if (t('tesoro')) juegos.push(obj('tesoro'));
    const [L, R] = repartir(juegos, centroD, centroW);
    L.items.forEach(it => poner(it, -centroW / 2 - LADO - it.lx, zP + it.lz));
    R.items.forEach(it => poner(it, centroW / 2 + LADO + it.lx, zP + it.lz));

    /* 4. Frente: comida y catering | entrada | fotos */
    const zFr = zP + Math.max(centroD, L.d, R.d) + GAP * 1.4;
    const comida = [];
    if (t('bebidas')) comida.push(obj('bebidas', { nombre: 'Bebidas' }));
    if (t('bocaditos')) comida.push(obj('bocaditos', { nombre: 'Bocaditos salados' }));
    ESTACIONES.filter(([k]) => t(k)).forEach(([k, nom], i) => comida.push(obj('estacion', { comida: k, i, nombre: nom })));
    if (t('parrilla')) comida.push(obj('parrilla'));
    if (t('comidaadultos')) comida.push(obj('buffet', { nombre: 'Buffet para los adultos' }));
    tipos('carritos').forEach((k, i) => comida.push(obj('carrito', { sabor: k, i, nombre: 'Carrito de ' + k.toLowerCase() })));
    const dulces = ['mesadulces', 'cupcakes', 'galletas', 'postres'].filter(t);
    if (dulces.length) comida.push(obj('mesadulces', { cupcakes: t('cupcakes'), galletas: t('galletas'), nombre: t('mesadulces') ? 'Mesa de dulces' : 'Mesa de ' + dulces.map(k => ({ cupcakes: 'cupcakes', galletas: 'galletas', postres: 'postres' }[k])).join(' y ') }));
    if (t('fuente')) comida.push(obj('fuente'));
    const fotos = [];
    if (t('photocall') || t('gigantografia')) fotos.push(obj('photocall', { neon: t('neon') }));
    ['cabina360', 'fotocabina', 'lounge', 'barra'].forEach(k => t(k) && fotos.push(obj(k)));
    const anchoIzq = Math.max(centroW / 2 + (L.w ? LADO + L.w : 0) - ENTRADA / 2, 4), anchoDer = Math.max(centroW / 2 + (R.w ? LADO + R.w : 0) - ENTRADA / 2, 4);
    // con mucho catering la zona se abre hacia el costado en vez de hacer una columna larguísima
    const anchoZona = (l, base) => Math.max(base, Math.sqrt(l.reduce((s, o) => s + (o.m[0] + GAP) * (o.m[1] + GAP), 0) * 1.6), ...l.map(o => o.m[0]));
    const C = estante(comida, anchoZona(comida, anchoIzq));
    C.items.forEach(it => poner(it, -ENTRADA / 2 - it.lx, zFr + it.lz));
    const F = estante(fotos, anchoZona(fotos, anchoDer));
    F.items.forEach(it => poner(it, ENTRADA / 2 + it.lx, zFr + it.lz));
    const frenteD = Math.max(C.d, F.d);
    // la entrada: columnas de globos (y arco si lo pidieron) en el borde del frente
    const zE = zFr + Math.max(frenteD, 1) + .6;
    if (deco || t('arco')) poner(obj('entrada', { arco: t('arco'), nombre: t('arco') ? 'Entrada con arco de globos' : 'Entrada con columnas de globos' }, [ENTRADA, MED.entrada[1]]), 0, zE);

    /* 5. Medidas: el piso se ajusta a lo que hay, con 1 m de aire en el perímetro */
    let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity;
    objetos.forEach(o => { x0 = Math.min(x0, o.x - o.w / 2); x1 = Math.max(x1, o.x + o.w / 2); z0 = Math.min(z0, o.z - o.d / 2); z1 = Math.max(z1, o.z + o.d / 2); });
    const W = x1 - x0 + 2 * M, H = z1 - z0 + 2 * M, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
    objetos.forEach(o => { o.x = +(o.x - cx).toFixed(2); o.z = +(o.z - cz).toFixed(2); });
    const vistos = {};
    objetos.forEach(o => { const base = o.tipo + '|' + JSON.stringify(o.o); vistos[base] = (vistos[base] || 0) + 1; o.key = 'z:' + base + '#' + vistos[base]; });

    const globales = { guirnaldas: t('lucesdeco'), deco: false, arco: false, helio: t('helio'), entradaX: -cx };
    const tam = window.CATALOGO && CATALOGO.tamanos.find(x => x.id === e.tamano);
    const espacio = tam && tam.max ? { max: tam.max, nombre: tam.n, d: tam.d } : null;
    const entra = !espacio || W * H <= espacio.max * 1.05;
    const bancas = tipoN === 'picnic' ? mesasN : 0;
    return { W: +W.toFixed(1), H: +H.toFixed(1), area: Math.round(W * H), objetos, globales, mesasN: bancas ? 0 : mesasN, mesasP, bancas, staff, espacio, entra, ninos: n, adultos: p, pista: hayPista ? [pw, pd] : null };
  }

  window.PLAN_ZONAS = { armar, MED, M2_NINO };
})();
