/* Casa Nube · Paquetes por temática y el estudio para personalizarlos (paquetes.html).
   Pedido del dueño (12/12): "en los paquetes vamos a poner toda la cantidad posible de temáticas y darles una vista previa de esa
   temática tal cual, y ayudarlos a personalizarla". Al personalizar, cada cosa de la vista 3D se toca y se abre una vista previa solo
   de ella (el saltarín, el toldo…); el toldo, la pista, la mesa de la torta, la entrada y las mesas de los chicos tienen variantes.
   Los inflables y juegos no se personalizan (el dueño pasará los que consigan). Reserva y pago: todo por WhatsApp.
   Cada temática: la clásica primero y luego sus variantes. Los nombres de personajes van solo como texto (sin dibujos ni fotos). */
(function () {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  /* ---------- las temáticas ---------- */
  const SHOW = { horaloca: true, animadoras: true, dj: true };
  const DECO = { decotematica: true, mesatorta: true, torta: true, toldo: true, arco: true, photocall: true, pinata: true, bebidas: true };
  // [id, nombre, colores, lo que agrega o cambia]
  const FAM = [
    { id: 'futbol', edades: '4 a 10 años', n: 'Fútbol', edad: 8, ninos: 60, adultos: 30, lugar: 'club', sel: { futbol: ['Partido'], inflable: ['Con obstáculos'], carritos: ['Canchita'], hotdogs: true, hamburguesas: true, medallas: true }, subs: [
      ['clasico', 'Clásico', ['#5BAE6E', '#FFFFFF', '#13284A', '#F6E3A3']],
      ['mundialista', 'Mundialista', ['#E9B949', '#2E8B57', '#FFFFFF', '#13284A'], { freestyle: true }],
      ['equipo', 'Con los colores de su equipo', ['#E5484D', '#FFFFFF', '#13284A', '#F3DDB0']],
      ['parrilla', 'Fútbol y parrilla', ['#5BAE6E', '#C1773F', '#FFFFFF', '#F6E3A3'], { parrilla: true, comidaadultos: true }],
      ['clinica', 'Clínica con profesores', ['#2E6BA8', '#FFFFFF', '#5BAE6E', '#FFC93C'], { futbol: ['Clínica con profesores', 'Penales y retos'] }],
      ['ellas', 'Fútbol para ellas', ['#FF7DB0', '#FFFFFF', '#5BAE6E', '#13284A']],
    ] },
    { id: 'mar', edades: '1 a 6 años', n: 'Fondo del mar', edad: 4, ninos: 40, adultos: 30, lugar: 'jardin', sel: { inflable: ['Castillo'], tesoro: true, pintacaritas: true, burbujas: true, carritos: ['Raspadilla', 'Helados'], salchipapas: true, cupcakes: true }, subs: [
      ['clasico', 'Clásico', ['#5DB8DA', '#2E86B5', '#FF8A7A', '#F3DDB0']],
      ['sirenas', 'Sirenas', ['#5EC4C8', '#B7A9E8', '#F7B6D2', '#F3DDB0']],
      ['nemo', 'Nemo', ['#FF8A3D', '#FFFFFF', '#2E86B5', '#5DB8DA']],
      ['sirenita', 'La Sirenita', ['#3FB5A8', '#A98BF0', '#E5484D', '#F3DDB0'], { showprincesas: true }],
      ['babyshark', 'Baby Shark', ['#FFD43B', '#4FC3F7', '#FF7DB0', '#FFFFFF']],
      ['tiburones', 'Tiburones', ['#2E6BA8', '#9AA6B8', '#FFFFFF', '#FFC93C']],
    ] },
    { id: 'reino', edades: '3 a 8 años', n: 'Reino encantado', edad: 6, ninos: 50, adultos: 40, lugar: 'local', sel: { showprincesas: true, princesas: true, globoflexia: true, inflable: ['Castillo'], carritos: ['Algodón de azúcar'], galletas: true, cupcakes: true, trono: true, centros: true, comidaadultos: true }, subs: [
      ['princesas', 'Princesas', ['#F7D9E3', '#B7A9E8', '#FFE38A', '#FFFFFF']],
      ['mixto', 'Reino mixto: princesas y caballeros', ['#B7A9E8', '#2E6BA8', '#FFE38A', '#F7D9E3'], { heroesvivo: true }],
      ['frozen', 'Frozen', ['#9CD6FF', '#E9F4FF', '#B7A9E8', '#FFFFFF']],
      ['rapunzel', 'Rapunzel', ['#B79CE8', '#FFD45A', '#F7B6D2', '#FFFFFF']],
      ['unicornios', 'Unicornios', ['#F7B6D2', '#B7A9E8', '#9EE6D9', '#FFFFFF']],
      ['hadas', 'Hadas', ['#C9B6F2', '#A8DB98', '#FFF2B3', '#F7B6D2']],
      ['caballeros', 'Caballeros y dragones', ['#2E6BA8', '#C9A227', '#9AA6B8', '#E5484D'], { showprincesas: false, princesas: false, heroesvivo: true }],
    ] },
    { id: 'dinosaurios', edades: '3 a 8 años', n: 'Dinosaurios', edad: 5, ninos: 40, adultos: 20, lugar: 'jardin', sel: { mago: true, inflable: ['Castillo'], tesoro: true, pintacaritas: true, figuras: true, carritos: ['Algodón de azúcar', 'Canchita'], hotdogs: true, cupcakes: true }, subs: [
      ['clasico', 'Clásico', ['#6DBB7A', '#F2B35E', '#DDEFD3', '#13284A']],
      ['jurasico', 'Aventura jurásica', ['#4E7A3A', '#E59A3C', '#F6E3A3', '#3A3A3A'], { circuito: true }],
      ['bebes', 'Dinos bebés', ['#A8DB98', '#F7B6D2', '#BFDDF5', '#FFFFFF'], { softplay: true }],
      ['rosa', 'Dinos en rosa', ['#F7B6D2', '#A8DB98', '#FFE38A', '#FFFFFF']],
    ] },
    { id: 'espacio', edades: '4 a 10 años', n: 'Espacio', edad: 7, ninos: 40, adultos: 20, lugar: 'local', sel: { ciencia: true, inflable: ['Con obstáculos'], vr: true, carritos: ['Canchita'], pizzas: true, cupcakes: true, minidisco: true }, subs: [
      ['astronautas', 'Astronautas', ['#13284A', '#6C63D9', '#FFE38A', '#F7B6D2']],
      ['planetas', 'Planetas', ['#FF8A3D', '#4A9BEA', '#FFC93C', '#13284A']],
      ['cohetes', 'Cohetes', ['#E5484D', '#FFFFFF', '#2E6BA8', '#FFC93C']],
      ['galaxia', 'Galaxia neón', ['#1B1037', '#FF3FA4', '#3FE0FF', '#B4FF3F'], { robotled: true }],
      ['lunas', 'Lunas y estrellas', ['#1B2A47', '#F7B6D2', '#FFE38A', '#FFFFFF']],
    ] },
    { id: 'safari', edades: '1 a 5 años', n: 'Safari', edad: 3, ninos: 30, adultos: 30, lugar: 'jardin', sel: { titeres: true, granja: true, inflable: ['Castillo'], pintacaritas: true, carritos: ['Algodón de azúcar'], bocaditos: true, comidaadultos: true }, subs: [
      ['clasico', 'Clásico', ['#E7C27A', '#E59A3C', '#4E9C5D', '#F6E3A3']],
      ['selva', 'Selva', ['#4E9C5D', '#FFC93C', '#E5484D', '#F6E3A3']],
      ['bebes', 'Animalitos bebés', ['#E7D3B0', '#A8DB98', '#F6E3A3', '#FFFFFF'], { softplay: true, bebes: true }],
      ['reyleon', 'El Rey León', ['#E59A3C', '#C1773F', '#FFD45A', '#4E9C5D']],
    ] },
    { id: 'circo', edades: '1 a 6 años', n: 'Circo', edad: 4, ninos: 40, adultos: 30, lugar: 'jardin', sel: { payaso: true, globoflexia: true, mimos: true, inflable: ['Castillo'], feria: true, carritos: ['Canchita', 'Algodón de azúcar'], hotdogs: true }, subs: [
      ['clasico', 'Clásico', ['#E5484D', '#FFFFFF', '#FFC93C', '#4A9BEA']],
      ['pastel', 'Circo pastel', ['#F7B6D2', '#BFDDF5', '#FFE38A', '#FFFFFF']],
      ['carnaval', 'Carnaval', ['#FF7DB0', '#3FCF9B', '#FFC93C', '#4FC3F7']],
      ['plimplim', 'Plim Plim', ['#4FC3F7', '#E5484D', '#FFC93C', '#FFFFFF']],
    ] },
    { id: 'heroes', edades: '4 a 10 años', n: 'Superhéroes', edad: 7, ninos: 60, adultos: 30, lugar: 'club', sel: { heroesvivo: true, concursos: true, circuito: true, inflable: ['Con obstáculos', 'Castillo'], carritos: ['Canchita', 'Churros'], hotdogs: true, cupcakes: true }, subs: [
      ['clasico', 'Clásico', ['#2E6BA8', '#E5484D', '#FFC93C', '#13284A']],
      ['spiderman', 'Spider-Man', ['#E5484D', '#2E6BA8', '#13284A', '#FFFFFF']],
      ['heroinas', 'Superheroínas', ['#FF7DB0', '#A98BF0', '#FFC93C', '#13284A']],
      ['patrulla', 'Patrulla Canina', ['#2E6BA8', '#E5484D', '#FFC93C', '#FFFFFF'], { munecos: true }],
    ] },
    { id: 'ciencia', edades: '6 a 10 años', n: 'Ciencia loca', edad: 9, ninos: 30, adultos: 10, lugar: 'jardin', sel: { ciencia: true, talleres: ['Slime'], burbujas: true, sonido: true, carritos: ['Raspadilla'], pizzas: true, cupcakes: true }, subs: [
      ['clasico', 'Clásico', ['#7FD1AE', '#9B7BE0', '#FFB27A', '#E4F4EC']],
      ['slime', 'Laboratorio de slime', ['#B4FF3F', '#3FE0FF', '#FF3FA4', '#FFFFFF']],
      ['robots', 'Robots', ['#9AA6B8', '#4A9BEA', '#FF8A3D', '#E9EEF5'], { robotled: true }],
    ] },
    { id: 'arcoiris', edades: '1 a 4 años', n: 'Arcoíris y nubes', edad: 1, ninos: 30, adultos: 40, lugar: 'jardin', sel: { titeres: true, burbujas: true, softplay: true, bebes: true, inflable: ['Para bebés'], carritos: ['Algodón de azúcar', 'Mini donuts'], mesadulces: true, helio: true, centros: true, bocaditos: true, comidaadultos: true, lounge: true }, subs: [
      ['clasico', 'Clásico', ['#FF8A7A', '#FFB27A', '#FFE38A', '#BFDDF5'], {}, { estilo: 'Pastel' }],
      ['primer', 'Primer añito', ['#BFDDF5', '#F7D9E3', '#FFE38A', '#FFFFFF'], {}, { estilo: 'Pastel' }],
      ['ositos', 'Ositos', ['#C99A6E', '#F3E1C7', '#9CC7E8', '#FFFFFF']],
      ['bluey', 'Bluey', ['#7DB5E8', '#F2A65A', '#2E5E9E', '#F6E3A3'], { edad: 3 }],
    ] },
    { id: 'gamer', edades: '7 a 10 años', n: 'Gamer', edad: 10, ninos: 60, adultos: 10, lugar: 'local', sel: { gamer: true, camiongamer: true, vr: true, karaoke: true, minidisco: true, robotled: true, carritos: ['Canchita'], hotdogs: true, pizzas: true, cabina360: true, neon: true }, subs: [
      ['clasico', 'Clásico', ['#2A2350', '#6C5CE7', '#00C2A8', '#FF5E7E']],
      ['minecraft', 'Minecraft', ['#5BAE6E', '#8B5A3C', '#7DB5E8', '#3A3A3A']],
      ['roblox', 'Roblox', ['#E5484D', '#13284A', '#FFFFFF', '#9AA6B8']],
      ['stumble', 'Stumble Guys', ['#FFC93C', '#4A9BEA', '#FF7DB0', '#3FCF9B']],
      ['retro', 'Videojuegos retro', ['#6C5CE7', '#00C2A8', '#FF5E7E', '#1B1037']],
      ['kpop', 'Guerreras del K-pop', ['#FF3FA4', '#A98BF0', '#3FE0FF', '#1B1037'], { gamer: false, camiongamer: false, vr: false, animadoras: true }],
    ] },
    { id: 'piratas', edades: '4 a 8 años', n: 'Piratas', edad: 6, ninos: 40, adultos: 20, lugar: 'jardin', sel: { tesoro: true, pintacaritas: true, inflable: ['Tobogán'], carritos: ['Raspadilla', 'Helados'], salchipapas: true, cupcakes: true }, subs: [
      ['clasico', 'Clásico', ['#4A9BEA', '#A0673A', '#FFE38A', '#13284A']],
      ['tesoro', 'La isla del tesoro', ['#E7C27A', '#4E9C5D', '#2E86B5', '#A0673A'], { tradicionales: true }],
      ['sirenas', 'Piratas y sirenas', ['#2E86B5', '#5EC4C8', '#F7B6D2', '#A0673A']],
    ] },
    { id: 'granja', edades: '1 a 4 años', n: 'Granja', edad: 2, ninos: 30, adultos: 40, lugar: 'jardin', sel: { granja: true, titeres: true, softplay: true, inflable: ['Para bebés'], carritos: ['Algodón de azúcar', 'Canchita'], bocaditos: true, comidaadultos: true, centros: true }, subs: [
      ['clasico', 'Clásico', ['#E5484D', '#F6E3A3', '#6DBB7A', '#FFFFFF']],
      ['zenon', 'La granja de Zenón', ['#4FC3F7', '#FFC93C', '#E5484D', '#6DBB7A']],
    ] },
    { id: 'personajes', edades: '2 a 8 años', n: 'Personajes', edad: 5, ninos: 40, adultos: 30, lugar: 'jardin', sel: { munecos: true, animadoras: true, inflable: ['Castillo'], pintacaritas: true, carritos: ['Algodón de azúcar', 'Canchita'], hotdogs: true, cupcakes: true }, subs: [
      ['gabby', 'La casa de muñecas de Gabby', ['#F7B6D2', '#A98BF0', '#4FC3F7', '#FFFFFF']],
      ['stitch', 'Stitch', ['#4A9BEA', '#B7A9E8', '#3FCF9B', '#FFFFFF'], { carritos: ['Raspadilla', 'Helados'] }],
      ['peppa', 'Peppa Pig', ['#FF9CC8', '#E5484D', '#6DBB7A', '#FFFFFF'], { edad: 3 }],
      ['mickey', 'Mickey y Minnie', ['#E5484D', '#13284A', '#FFC93C', '#FFFFFF']],
      ['toystory', 'Toy Story', ['#4A9BEA', '#FFC93C', '#E5484D', '#C1773F']],
      ['cars', 'Cars', ['#E5484D', '#FFC93C', '#13284A', '#FFFFFF'], { circuitoautos: true }],
      ['encanto', 'Encanto', ['#3FCF9B', '#FFC93C', '#A98BF0', '#FFFFFF']],
      ['pocoyo', 'Pocoyó', ['#4FC3F7', '#FFC93C', '#FF7DB0', '#FFFFFF'], { edad: 2 }],
    ] },
    { id: 'baby', n: 'Baby shower', evento: 'baby', ninos: 10, adultos: 50, lugar: 'local', sel: { juegosbaby: true, mesaregalos: true, mesadulces: true, galletas: true, bocaditos: true, decotematica: true, arco: true, helio: true, photocall: true, mesatorta: true, torta: true, comidaadultos: true, bebidas: true, lounge: true, centros: true, toldo: true }, subs: [
      ['ohbaby', 'Oh, baby', ['#BFDDF5', '#F7D9E3', '#FFFFFF', '#E7D3B0'], {}, { estilo: 'Pastel' }],
      ['osito', 'Osito y globos', ['#C99A6E', '#BFDDF5', '#FFFFFF', '#F3E1C7']],
      ['nubes', 'Nubes', ['#BFDDF5', '#FFFFFF', '#E9EEF5', '#9DB8F0']],
      ['estrella', 'Pequeña estrella', ['#FFE38A', '#1B2A47', '#FFFFFF', '#BFDDF5']],
      ['esnina', 'Es niña', ['#F7B6D2', '#FFFFFF', '#F3E1C7', '#FFE38A'], {}, { estilo: 'Pastel' }],
      ['esnino', 'Es niño', ['#9CC7E8', '#FFFFFF', '#E7D3B0', '#13284A'], {}, { estilo: 'Pastel' }],
      ['revelacion', '¿Niña o niño?', ['#F7B6D2', '#9CC7E8', '#FFFFFF', '#FFE38A'], { globorevelacion: true, humo: true, confeti: true }, { evento: 'revelacion' }],
    ] },
  ];
  // Para quién (pedido del dueño: "diferencia entre niño y niña, sepáralos bastante, y algo neutral"). Lo que no está aquí es para todos.
  const PARA = {
    nina: 'futbol-ellas mar-sirenas mar-sirenita reino-princesas reino-frozen reino-rapunzel reino-unicornios reino-hadas dinosaurios-rosa espacio-lunas circo-pastel heroes-heroinas gamer-kpop personajes-gabby personajes-encanto baby-esnina',
    nino: 'futbol-clasico futbol-parrilla mar-tiburones reino-caballeros dinosaurios-clasico dinosaurios-jurasico espacio-astronautas espacio-cohetes heroes-clasico heroes-spiderman ciencia-robots gamer-clasico gamer-retro piratas-clasico personajes-toystory personajes-cars baby-esnino',
  };
  const paraDe = id => PARA.nina.split(' ').includes(id) ? 'nina' : PARA.nino.split(' ').includes(id) ? 'nino' : 'todos';
  const GRUPOS = [['nino', 'Niño', 'Para <em>niños</em>'], ['nina', 'Niña', 'Para <em>niñas</em>'], ['todos', 'Para todos', 'Para <em>todos</em>']];
  const PAQ = [];
  FAM.forEach(f => f.subs.forEach(([id, n, colores, extra = {}, mas = {}]) => {
    const evento = mas.evento || f.evento || 'cumple', cumple = evento === 'cumple';
    const sel = { ...(cumple ? { ...SHOW, ...DECO } : {}), ...f.sel };
    Object.entries(extra).forEach(([k, v]) => { if (k === 'edad') return; if (v === false) delete sel[k]; else sel[k] = v; });
    PAQ.push({ id: f.id + '-' + id, fam: f, n, para: paraDe(f.id + '-' + id), E: { evento, edad: cumple ? String(extra.edad || f.edad) : '', temaKey: '', tema: f.id === 'personajes' || f.id === 'baby' ? n : `${f.n}: ${n.toLowerCase()}`, colores, estilo: mas.estilo || '', ninos: f.ninos, adultos: cumple ? CATALOGO.adultosPara(extra.edad || f.edad, f.ninos) : f.adultos, lugar: f.lugar, tamano: '', sel, custom: {}, nombreNino: '' } });
  }));
  window.PAQUETES = PAQ; window.PAQ_FAM = FAM; window.PAQ_GRUPOS = GRUPOS;

  /* ---------- Temáticas (tematicas.html): cada una con su vista previa y sus variantes; todo lleva a su paquete ---------- */
  // Tres grupos bien separados: niños, niñas y para todos. Una temática aparece en cada grupo que tiene variantes suyas.
  const tarjeta = (f, g) => {
    const subs = f.subs.filter(([id]) => paraDe(f.id + '-' + id) === g);
    if (!subs.length) return '';
    // Al pasar el cursor, la burbuja grande se abre y muestra la ilustración de la temática (pedido del dueño, 12/12)
    const ilus = window.TEMAS_ILUS && TEMAS_ILUS[f.id] ? TEMAS_ILUS[f.id].svg({}).replace('<svg ', '<svg preserveAspectRatio="xMidYMid slice" ').replace(/role="img" aria-label="[^"]*"/, 'aria-hidden="true" focusable="false"') : '';
    return `<article class="tarj-tema" id="${f.id}-${g}">
      <a class="tt-arte" href="paquetes.html?p=${f.id}-${subs[0][0]}" style="${subs[0][2].map((c, i) => `--t${i}:${c}`).join(';')}" aria-label="${esc(f.n)}: ${esc(subs[0][1])}">${ilus ? `<span class="tt-ilus">${ilus}</span>` : ''}<i class="bur"></i><i class="bur"></i><i class="bur"></i></a>
      <b>${esc(f.n)}</b><span class="tt-ed">${f.edades}</span>
      <p class="tt-subs">${subs.map(([id, n]) => `<a href="paquetes.html?p=${f.id}-${id}">${esc(n)}</a>`).join('')}</p></article>`;
  };
  $$('[data-temas-paq]').forEach(el => {
    el.innerHTML = GRUPOS.map(([g, , tit]) => `<div class="tem-grupo" data-para="${g}" id="para-${g}">
      <h3 class="tem-para">${tit}</h3>
      <div class="grilla-temas">${FAM.filter(f => f.edades).map(f => tarjeta(f, g)).join('')}</div></div>`).join('');
    // Con cursor, la burbuja se abre al pasar por la tarjeta (la primera vez revienta en un poco de confeti).
    // En celular no hay cursor: se abre sola cuando la tarjeta llega al centro de la pantalla.
    const quieto = /[?&]estatico/.test(location.search) || matchMedia('(prefers-reduced-motion: reduce)').matches;
    $$('.tarj-tema', el).forEach(t => t.addEventListener('pointerenter', e => {
      if (e.pointerType !== 'mouse' || t.dataset.reventada || !window.CNConfeti) return;
      t.dataset.reventada = '1';
      const b = $('.bur', t), r = b && b.getBoundingClientRect();
      if (r) CNConfeti.lanzar(r.left + r.width / 2, r.top + r.height / 2, { n: 16, fuerza: .32, abre: Math.PI * 2 });
    }));
    if (!quieto && matchMedia('(hover: none)').matches && 'IntersectionObserver' in window) {
      const ver = new IntersectionObserver(es => es.forEach(x => x.target.classList.toggle('abierta', x.isIntersecting)), { rootMargin: '-38% 0px -38% 0px' });
      $$('.tarj-tema', el).forEach(t => ver.observe(t));
    }
  });

  const raiz = $('[data-paquetes]');
  if (!raiz || !window.PLAN_ZONAS || !window.PLAN_FIESTA || !window.CATALOGO) return;
  const CFG = window.CN_CONFIG || {}, K = window.CATALOGO;

  /* ---------- lo que se puede personalizar ---------- */
  const OPC = {
    toldo: { campo: 'toldo', clave: 'var', n: 'Toldo', ops: [['velo', 'Telas de colores'], ['cortinas', 'Cortinas blancas'], ['marco', 'Marco forrado'], ['luces', 'Luces y banderines'], ['velas', 'Velas de sombra'], ['franjas', 'Toldo a rayas'], ['circo', 'Carpa de circo']] },
    pista: { campo: 'pista', clave: 'forma', n: 'Pista', ops: [['semi', 'Medio círculo'], ['circulo', 'Círculo'], ['trapecio', 'Trapecio'], ['rect', 'Rectángulo']] },
    mesatorta: { campo: 'mesatorta', clave: 'var', n: 'Mesa de la torta', ops: [['clasica', 'Clásica'], ['redonda', 'Panel redondo'], ['organico', 'Nube de globos'], ['flecos', 'Cortina de flecos']], texto: v => v !== 'clasica' },
    entrada: { campo: 'entrada', clave: 'var', n: 'Entrada', ops: [['columnas', 'Columnas de globos'], ['arco', 'Arco de globos'], ['letrero', 'Letrero de bienvenida'], ['marco', 'Marco con globos']], texto: v => v === 'letrero' || v === 'marco' },
    mesaBaja: { campo: 'mesaN', clave: 'var', n: 'Mesas de los chicos', ops: [['cojines', 'Cojines en el piso'], ['puffs', 'Puffs'], ['picnic', 'Bancas de picnic']] },
  };
  const ESTILOS = [['', 'Como la temática'], ['Pastel', 'Pastel'], ['Elegante', 'Elegante'], ['Natural', 'Natural'], ['Minimalista', 'Minimalista']];
  const actual = (E, op, plan) => {
    const c = E.custom[op.campo];
    if (c && c[op.clave]) return c[op.clave];
    if (op.campo === 'pista') return plan.forma;
    if (op.campo === 'mesaN') return plan.bancas ? 'picnic' : 'cojines';
    if (op.campo === 'entrada') return E.sel.arco ? 'arco' : 'columnas';
    return op.ops[0][0];
  };

  /* ---------- texto: lo que incluye y el mensaje ---------- */
  const LUG = id => (K.lugares.find(l => l.id === id) || {}).n || '';
  function incluye(E) {
    const out = [];
    Object.entries(E.sel).forEach(([id, v]) => {
      const it = K.item(id); if (!it || !v) return;
      out.push(Array.isArray(v) && v.length ? `${it.n}: ${v.join(', ').toLowerCase()}` : it.n);
    });
    return out;
  }
  const datos = E => [`${E.ninos} niños${E.adultos ? ` y ${E.adultos} adultos` : ''}`, LUG(E.lugar)].filter(Boolean).join(' · ');
  function mensaje(P, E, plan) {
    const pers = Object.entries(OPC).filter(([t]) => plan.objetos.some(o => o.tipo === t)).map(([, op]) => {
      const v = actual(E, op, plan), nom = (op.ops.find(x => x[0] === v) || [])[1], c = E.custom[op.campo] || {};
      return `${op.n}: ${nom}${c.lineas && op.texto && op.texto(v) ? ` («${c.lineas.filter(Boolean).join(' ')}»)` : ''}`;
    });
    return [`¡Hola, Casa Nube! Me interesa el paquete «${P.fam.n === P.n ? P.n : P.fam.n + ' · ' + P.n}».`,
      E.evento === 'cumple' ? `• Cumpleaños${E.nombreNino ? ` de ${E.nombreNino}` : ''}${E.edad ? `, ${E.edad} ${E.edad === '1' ? 'año' : 'años'}` : ''}` : `• ${(K.eventos.find(x => x.id === E.evento) || {}).n || ''}`,
      `• Invitados: ${datos(E)}`,
      E.estilo ? `• Colores: ${E.estilo.toLowerCase()}` : '',
      pers.length ? `• Así lo quiero: ${pers.join(' · ')}` : '',
      `• Incluye: ${incluye(E).join(', ')}`,
      '¿Me ayudan a reservar?'].filter(Boolean).join('\n');
  }
  const wa = txt => `https://wa.me/${CFG.whatsapp || ''}?text=${encodeURIComponent(txt)}`;

  /* ---------- la vitrina: temáticas, subtipos y la vista previa ---------- */
  // primero para quién (niño, niña o para todos), luego la temática y su variante
  let G = 'todos', P = PAQ.find(x => x.para === G);
  const famsEl = $('[data-paq-fams]', raiz), subsEl = $('[data-paq-subs]', raiz), paraEl = $('[data-paq-para]', raiz), sec = raiz.closest('.paq-sec') || raiz;
  const ini = new URLSearchParams(location.search).get('p');
  if (ini) { P = PAQ.find(x => x.id === ini) || PAQ.find(x => x.fam.id === ini) || P; G = P.para; }
  const delGrupo = f => PAQ.filter(x => x.fam === f && x.para === G);
  paraEl.innerHTML = GRUPOS.map(([g, n]) => `<button type="button" class="paq-g" data-g="${g}" aria-pressed="false"><i class="bur" aria-hidden="true"></i>${n}</button>`).join('');
  function pintarFams() {
    sec.dataset.para = G;
    $$('[data-g]', paraEl).forEach(b => b.setAttribute('aria-pressed', b.dataset.g === G));
    famsEl.innerHTML = FAM.filter(f => delGrupo(f).length).map(f => { const l = delGrupo(f); return `<button type="button" class="paq-fam" data-fam="${f.id}" aria-pressed="false"><span class="paq-pal">${l[0].E.colores.slice(0, 3).map(c => `<i style="background:${c}"></i>`).join('')}</span>${esc(f.n)}<small>${l.length}</small></button>`; }).join('');
  }
  function pintarSubs() {
    subsEl.innerHTML = delGrupo(P.fam).map(x => `<button type="button" class="chip" data-sub="${x.id}" aria-pressed="${P.id === x.id}">${esc(x.n)}</button>`).join('');
    $$('[data-fam]', famsEl).forEach(b => b.setAttribute('aria-pressed', b.dataset.fam === P.fam.id));
  }
  pintarFams();
  function mostrar() {
    pintarSubs();
    const E = JSON.parse(JSON.stringify(P.E)), plan = PLAN_ZONAS.armar(E), pal = PLAN_FIESTA.paleta(E);
    window.CN_PAQUETE = { E, plan, pal };
    document.dispatchEvent(new CustomEvent('cn:paquete', { detail: window.CN_PAQUETE }));
    const info = $('[data-paq-info]', raiz);
    info.classList.add('cambia');
    setTimeout(() => {
      $('[data-paq-fam-n]', raiz).textContent = P.fam.n;
      $('[data-paq-tit]', raiz).textContent = P.n;
      $('[data-paq-datos]', raiz).textContent = datos(E);
      $('[data-paq-pal]', raiz).innerHTML = pal.map(c => `<i style="background:${c}"></i>`).join('');
      $('[data-paq-incluye]', raiz).innerHTML = incluye(E).slice(0, 12).map(x => `<li>${esc(x)}</li>`).join('');
      $('[data-paq-wa]', raiz).href = wa(mensaje(P, E, plan));
      info.classList.remove('cambia');
    }, 160);
  }
  paraEl.addEventListener('click', e => { const b = e.target.closest('[data-g]'); if (!b || b.dataset.g === G) return; G = b.dataset.g; P = PAQ.find(x => x.para === G); pintarFams(); mostrar(); });
  famsEl.addEventListener('click', e => { const b = e.target.closest('[data-fam]'); if (!b) return; P = PAQ.find(x => x.fam.id === b.dataset.fam && x.para === G); mostrar(); });
  subsEl.addEventListener('click', e => { const b = e.target.closest('[data-sub]'); if (!b) return; P = PAQ.find(x => x.id === b.dataset.sub); mostrar(); });
  mostrar();

  /* ---------- el estudio ---------- */
  const est = $('#estudio');
  if (!est) return;
  const escena = $('.est-escena .vista3d', est), panel = $('[data-est-pieza]', est);
  let E = null, plan = null, pal = null, elegido = null, volver = null;
  const nombreTipo = t => ({ mesaBaja: 'Mesas de los chicos', mesaA: 'Mesas de los papás', banca: 'Bancas para las nanas', mesatorta: 'Mesa de la torta', pista: 'Pista', toldo: 'Toldo', entrada: 'Entrada', escenario: 'Escenario del show', telon: 'Telón' }[t]);
  function emitir() {
    plan = PLAN_ZONAS.armar(E); pal = PLAN_FIESTA.paleta(E);
    window.CN_ESTUDIO = { E, plan, pal };
    document.dispatchEvent(new CustomEvent('cn:estudio', { detail: window.CN_ESTUDIO }));
    $('[data-est-wa]', est).href = wa(mensaje(P, E, plan));
    $('[data-est-cifras]', est).textContent = `${datos(E)} · unos ${plan.area > 300 ? Math.round(plan.area / 50) * 50 : Math.round(plan.area / 10) * 10} m²`;
    piezas();
    if (elegido) marcar();
  }
  function piezas() {
    const vistos = new Map();
    plan.objetos.forEach(o => { if (!vistos.has(o.tipo)) vistos.set(o.tipo, o); });
    const orden = [...vistos.keys()].sort((a, b) => (OPC[b] ? 1 : 0) - (OPC[a] ? 1 : 0));
    $('[data-est-piezas]', est).innerHTML = orden.filter(t => t !== 'guirnaldas').map(t => { const o = vistos.get(t), n = nombreTipo(t) || o.nombre; return `<button type="button" class="est-ch${OPC[t] ? ' es-op' : ''}" data-tipo="${esc(t)}" aria-pressed="${elegido && elegido.tipo === t}">${esc(n)}</button>`; }).join('');
  }
  function objeto() { const l = plan.objetos.filter(o => o.tipo === elegido.tipo); return l[Math.min(elegido.i, l.length - 1)] || null; }
  function marcar() {
    const o = objeto();
    escena.dispatchEvent(new CustomEvent('cn:marcar', { detail: o ? o.key : null }));
    if (!o) return;
    const grande = o.tipo === 'toldo', w = grande ? Math.min(o.w, 7.2) : o.w, d = grande ? Math.min(o.d, 5.6) : o.d;
    window.CN_PIEZA = { E: { lugar: '' }, pal, plan: { W: w + 1.6, H: d + 1.6, objetos: [{ ...o, w, d, x: 0, z: 0, key: 'p:' + o.key }], globales: {} } };
    document.dispatchEvent(new CustomEvent('cn:pieza', { detail: window.CN_PIEZA }));
  }
  function elegir(tipo, i = 0) {
    elegido = { tipo, i };
    $$('[data-tipo]', est).forEach(b => b.setAttribute('aria-pressed', b.dataset.tipo === tipo));
    const o = objeto(); if (!o) return;
    panel.hidden = false; est.classList.add('con-pieza');
    $('[data-pieza-tit]', est).textContent = nombreTipo(tipo) || o.nombre;
    const op = OPC[tipo], opc = $('[data-pieza-opc]', est), txt = $('[data-pieza-texto]', est);
    if (op) {
      const v = actual(E, op, plan);
      opc.innerHTML = op.ops.map(([k, n]) => `<button type="button" class="est-op" data-op="${k}" aria-pressed="${k === v}">${esc(n)}</button>`).join('');
      txt.hidden = !(op.texto && op.texto(v));
      if (!txt.hidden) { const l = (E.custom[op.campo] || {}).lineas || defecto(op.campo); $$('input', txt).forEach((inp, i) => { inp.value = l[i] || ''; }); }
    } else { opc.innerHTML = ''; txt.hidden = true; }
    $('[data-pieza-nota]', est).hidden = !!op;
    marcar();
  }
  const defecto = campo => campo === 'entrada' ? ['¡Bienvenidos!', E.nombreNino ? 'a la fiesta de ' + E.nombreNino : ''] : E.evento === 'cumple' ? ['Feliz cumpleaños', E.nombreNino || ''] : [E.tema || ''];
  $('[data-pieza-opc]', est).addEventListener('click', e => {
    const b = e.target.closest('[data-op]'); if (!b || !elegido) return;
    const op = OPC[elegido.tipo];
    E.custom[op.campo] = { ...(E.custom[op.campo] || {}), [op.clave]: b.dataset.op };
    if (op.campo === 'mesatorta' || op.campo === 'entrada') E.custom[op.campo].lineas = E.custom[op.campo].lineas || defecto(op.campo);
    emitir(); elegir(elegido.tipo, elegido.i);
    if (window.CNConfeti && !matchMedia('(prefers-reduced-motion: reduce)').matches) { const r = b.getBoundingClientRect(); CNConfeti.lanzar(r.left + r.width / 2, r.top, { n: 18, fuerza: .45 }); }
  });
  let tTexto = 0;
  $('[data-pieza-texto]', est).addEventListener('input', () => {
    clearTimeout(tTexto);
    tTexto = setTimeout(() => { const op = OPC[elegido.tipo]; E.custom[op.campo] = { ...(E.custom[op.campo] || {}), lineas: $$('[data-pieza-texto] input', est).map(i => i.value.trim().slice(0, 28)) }; emitir(); }, 450);
  });
  $('[data-est-piezas]', est).addEventListener('click', e => { const b = e.target.closest('[data-tipo]'); if (b) elegir(b.dataset.tipo); });
  escena.addEventListener('cn:elegir', e => {
    if (!e.detail) return;
    const l = plan.objetos.filter(o => o.tipo === e.detail.tipo);
    elegir(e.detail.tipo, Math.max(0, l.findIndex(o => o.key === e.detail.key)));
  });
  $('[data-est-estilo]', est).innerHTML = ESTILOS.map(([k, n]) => `<button type="button" class="chip chip-s" data-estilo="${k}">${n}</button>`).join('');
  $('[data-est-estilo]', est).addEventListener('click', e => { const b = e.target.closest('[data-estilo]'); if (!b) return; E.estilo = b.dataset.estilo; $$('[data-estilo]', est).forEach(x => x.setAttribute('aria-pressed', x === b)); emitir(); if (elegido) elegir(elegido.tipo, elegido.i); });
  let tNom = 0;
  $('[data-est-nombre]', est).addEventListener('input', e => { clearTimeout(tNom); tNom = setTimeout(() => { E.nombreNino = e.target.value.trim().slice(0, 24); emitir(); if (elegido) elegir(elegido.tipo, elegido.i); }, 450); });
  $$('[data-est-num]', est).forEach(inp => inp.addEventListener('change', () => { const k = inp.dataset.estNum, v = Math.max(k === 'ninos' ? 5 : 0, Math.min(200, Math.round(+inp.value || 0))); inp.value = v; E[k] = v;
    // los adultos siguen a los niños hasta que la familia los cambia a mano
    if (k === 'adultos') E.adultosMano = true;
    else if (!E.adultosMano && E.evento === 'cumple') { E.adultos = CATALOGO.adultosPara(E.edad, v) ?? E.adultos; const a = $('[data-est-num="adultos"]', est); if (a) a.value = E.adultos; }
    emitir(); }));
  $('[data-est-armar]', est).addEventListener('click', () => { try { localStorage.setItem('cn-fiesta-v1', JSON.stringify({ ...E, tamano: '' })); } catch (e) { /* sin almacenamiento */ } });

  function abrir() {
    E = JSON.parse(JSON.stringify(P.E)); elegido = null; volver = document.activeElement;
    $('[data-est-fam]', est).textContent = P.fam.n;
    $('[data-est-tit]', est).textContent = P.n;
    $('[data-est-nombre]', est).value = '';
    $('[data-est-nombre]', est).closest('label').hidden = E.evento !== 'cumple';
    $$('[data-est-num]', est).forEach(inp => { inp.value = E[inp.dataset.estNum]; });
    $$('[data-estilo]', est).forEach(x => x.setAttribute('aria-pressed', x.dataset.estilo === E.estilo));
    panel.hidden = true; est.classList.remove('con-pieza');
    est.hidden = false; document.documentElement.classList.add('estudio-abierto');
    requestAnimationFrame(() => { est.classList.add('abierto'); emitir(); elegir('toldo'); });
    setTimeout(() => $('[data-est-cerrar]', est).focus(), 60);
  }
  function cerrar() {
    est.classList.remove('abierto'); document.documentElement.classList.remove('estudio-abierto');
    setTimeout(() => { est.hidden = true; }, 380);
    if (volver) volver.focus();
  }
  $$('[data-estudio-abrir]').forEach(b => b.addEventListener('click', abrir));
  $('[data-est-cerrar]', est).addEventListener('click', cerrar);
  est.addEventListener('keydown', e => { if (e.key === 'Escape') cerrar(); });
})();
