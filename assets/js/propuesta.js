/* Casa Nube · propuesta-3d.html (página interna para el dueño, sin indexar)
   1) Fotos 3D de cada objeto con su medida propuesta (vista3d.js en modo fotos, window.CN_FOTOS3D).
   2) La misma fiesta con el orden de hoy (plan-fiesta.js) y con el orden propuesto (plan-zonas.js). */
(function () {
  if (!window.PLAN_ZONAS) return;
  const MED = PLAN_ZONAS.MED;
  const EST = 'Estimado: a confirmar con el proveedor';
  const GRUPOS = [
    { n: 'Inflables y juegos', items: [
      ['castillo', 'inflable:Castillo', 'Castillo inflable', 'Alquileres publicados en Perú y Chile: 4 × 3 m y 4,5 × 3 m. Se suma margen para la entrada.', 3.6],
      ['tobogan', 'inflable:Tobogán', 'Tobogán inflable', EST, 3.6],
      ['obstaculos', 'inflable:Con obstáculos', 'Inflable con obstáculos', EST, 3],
      ['gigante', 'inflable:Gigante', 'Inflable gigante', EST, 3.6],
      ['inflablebebe', 'inflable:Para bebés', 'Inflable para bebés', EST, 2],
      ['cama', 'cama', 'Cama elástica', 'Cama de 10 pies = 3,05 m de diámetro (Ripley), más margen alrededor.', 2.6],
      ['softplay', 'softplay', 'Soft play y piscina de pelotas', EST, 2],
      ['bebes', 'bebes', 'Juegos para bebés', EST, 1.6],
      ['carrusel', 'mecanico:Carrusel', 'Carrusel', 'Carrusel de unos 4 m de diámetro, más margen. ' + EST, 3.4],
      ['tren', 'mecanico:Mini tren', 'Mini tren', EST, 2.4],
      ['chocones', 'autos', 'Carritos chocones', EST, 2],
      ['circuitoautos', 'circuitoautos', 'Circuito de carritos eléctricos', EST, 1.6],
      ['toro', 'toro', 'Toro mecánico con colchón', EST, 2.4],
      ['cancha', 'cancha', 'Cancha de fútbol con árbitro', 'Misma medida mínima que el fútbol burbuja: 10 × 15 m (Chilango).', 2.4],
      ['futbolburbuja', 'futbolburbuja', 'Fútbol burbuja', 'Mínimo 10 × 15 m (Chilango). Recomendado desde 10 años.', 2.4],
      ['paintball', 'paintball', 'Paintball infantil', 'Se ofrece desde los 7 a 9 años según el operador. ' + EST, 2.4],
      ['lasertag', 'lasertag', 'Laser tag', EST, 2.4],
      ['arqueria', 'arqueria', 'Arquería con flechas de espuma', EST, 2.2],
      ['circuito', 'circuito', 'Circuito y gymkana', EST, 1.6],
      ['tradicionales', 'tradicionales', 'Juegos tradicionales', EST, 1.6],
      ['gamer', 'gamer', 'Zona gamer', EST, 2.2],
      ['camion', 'camion', 'Camión gamer', EST, 3.2],
      ['vr', 'vr', 'Realidad virtual', EST, 2.2],
      ['granja', 'granja', 'Mini granja', EST, 1.8],
      ['talleres', 'talleres', 'Talleres', EST, 1.8],
      ['pintacaritas', 'pintacaritas', 'Pintacaritas', EST, 1.8],
    ] },
    { n: 'Escenario, pista y decoración', items: [
      ['escenario', 'escenario', 'Escenario', '4 tarimas de 1,22 × 2,44 m (medida común de tarima). Con 3 shows o más: 6 × 3 m.', 3, { figuras: ['mago', 'payaso'] }],
      ['pista', 'pista', 'Pista (ejemplo: 40 niños)', '0,42 m² por niño (unos 4,5 pies² por persona bailando), mínimo 16 m².', 1.4, { disco: true }, [5, 3.5]],
      ['telon', 'telon', 'Telón temático (nuevo)', 'Detrás del escenario, del ancho del escenario más 80 cm.', 3.6, {}, [5.6, .5]],
      ['guirnaldas', 'guirnaldas', 'Banderines sobre la pista (nuevo)', 'Del tamaño de la pista, a unos 3,4 m de alto.', 3.6, {}, [5, 3.5]],
      ['entrada', 'entrada', 'Entrada con arco de globos (nuevo)', 'Paso de 3,4 m al centro del frente.', 3.6, { arco: true }, [3.4, .8]],
      ['mesatorta', 'mesatorta', 'Mesa de torta', EST, 2.6, { deco: true, torta: true, arco: true }],
      ['photocall', 'photocall', 'Photocall', EST, 2.6, {}],
      ['dj', 'dj', 'Cabina del DJ', EST, 2.2, { luces: true }],
      ['karaoke', 'karaoke', 'Karaoke', EST, 2],
    ] },
    { n: 'Comida, fotos y adultos', items: [
      ['carrito', 'carrito', 'Carrito de antojos', EST, 2.2, { sabor: 'Canchita' }],
      ['mesadulces', 'mesadulces', 'Mesa de dulces', EST, 2],
      ['parrilla', 'parrilla', 'Parrilla', EST, 2.2],
      ['fuente', 'fuente', 'Fuente de chocolate', EST, 1.6],
      ['barra', 'barra', 'Barra para adultos', EST, 2.2],
      ['cabina360', 'cabina360', 'Cabina 360', EST, 2.6],
      ['fotocabina', 'fotocabina', 'Fotocabina', EST, 2.4],
      ['lounge', 'lounge', 'Sala lounge', EST, 1.6],
    ] },
    { n: 'Mesas', items: [
      ['mesaN', 'mesaN', 'Mesa de niños (10)', 'Mesa redonda con sillas y paso alrededor.', 1.4, { centros: true, helio: true }],
      ['mesaA', 'mesaA', 'Mesa de adultos (8)', 'Mesa redonda con sillas y paso alrededor.', 1.4, { centros: true }],
    ] },
  ];
  const fmt = v => String(+v.toFixed(2)).replace('.', ',');
  const lista = [];
  const grid = document.querySelector('[data-prop-medidas]');
  if (grid) {
    grid.innerHTML = GRUPOS.map(g => `<h3 class="prop-grupo">${g.n}</h3><div class="prop-grid">${g.items.map(([id, tipo, nombre, fuente, alto, o, m]) => {
      const [w, d] = m || MED[tipo] || [2, 2];
      lista.push({ id, tipo, w, d, o: o || {}, nombre, alto });
      return `<figure class="prop-item"><div class="prop-img"><img data-foto3d="${id}" alt="${nombre} en 3D" width="520" height="380"></div><figcaption><b>${nombre}</b><span class="prop-med">${fmt(w)} × ${fmt(d)} m <i>${Math.round(w * d * 10) / 10} m²</i></span><small>${fuente}</small></figcaption></figure>`;
    }).join('')}</div>`).join('');
    window.CN_FOTOS3D = { pal: ['#4A9BEA', '#FFC83D', '#FF7DB0', '#3FCF9B'], items: lista };
  }

  /* la misma fiesta, hoy y con la propuesta */
  const tabs = document.querySelector('[data-prop-tabs]');
  if (!tabs || !window.EJEMPLOS || !window.PLAN_FIESTA) return;
  const GRANDE = { id: 'grande', titulo: 'Fiesta grande (120 niños y 60 adultos)', E: { evento: 'cumple', edad: '6', temaKey: 'circo', tema: 'Circo', ninos: 120, adultos: 60, lugar: 'club', sel: { mago: true, payaso: true, horaloca: true, dj: true, minidisco: true, inflable: ['Castillo', 'Tobogán', 'Con obstáculos'], cama: true, mecanicos: ['Carrusel'], pintacaritas: true, carritos: ['Canchita', 'Algodón de azúcar', 'Hot dogs'], mesadulces: true, decotematica: true, arco: true, photocall: true, mesatorta: true, torta: true, cabina360: true, lounge: true, barra: true, lucesdeco: true } } };
  const CASA = { id: 'casa', titulo: 'Fiesta en casa (20 niños y 10 adultos)', E: { evento: 'cumple', edad: '4', temaKey: 'dinosaurios', tema: 'Dinosaurios', ninos: 20, adultos: 10, lugar: 'casa', sel: { titeres: true, softplay: true, carritos: ['Canchita'], decotematica: true, mesatorta: true, torta: true, pinata: true } } };
  const casos = [...EJEMPLOS.map(e => ({ id: e.id, titulo: e.titulo, E: e.E })), GRANDE, CASA];
  tabs.innerHTML = casos.map((c, i) => `<button class="chip" type="button" role="tab" aria-selected="${i === 0}" data-id="${c.id}">${c.titulo}</button>`).join('');
  const m2 = a => (a > 300 ? Math.round(a / 50) * 50 : Math.round(a / 10) * 10);
  const pinta = id => {
    const c = casos.find(x => x.id === id), E = JSON.parse(JSON.stringify(c.E));
    const pal = PLAN_FIESTA.paleta(E), hoy = PLAN_FIESTA.armar(E), nueva = PLAN_ZONAS.armar(E);
    window.CN_PROP_HOY = { E, plan: hoy, pal }; window.CN_PROP_NUEVA = { E, plan: nueva, pal };
    document.dispatchEvent(new CustomEvent('cn:prop-hoy', { detail: window.CN_PROP_HOY }));
    document.dispatchEvent(new CustomEvent('cn:prop-nueva', { detail: window.CN_PROP_NUEVA }));
    document.querySelector('[data-m2-hoy]').textContent = `~${m2(hoy.area)} m² · ${Math.round(hoy.W)} × ${Math.round(hoy.H)} m`;
    document.querySelector('[data-m2-nueva]').textContent = `~${m2(nueva.area)} m² · ${Math.round(nueva.W)} × ${Math.round(nueva.H)} m${nueva.pista ? ` · pista de ${fmt(nueva.pista[0])} × ${fmt(nueva.pista[1])} m` : ''}`;
  };
  tabs.addEventListener('click', e => { const b = e.target.closest('.chip'); if (!b) return; tabs.querySelectorAll('.chip').forEach(x => x.setAttribute('aria-selected', x === b)); pinta(b.dataset.id); });
  pinta(casos[0].id);
})();
