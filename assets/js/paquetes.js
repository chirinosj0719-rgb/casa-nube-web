/* Casa Nube · Temáticas, paquetes y Personalizar (tematicas.html, paquetes.html y personalizar.html).
   v9 (12/12): "en los paquetes vamos a poner toda la cantidad posible de temáticas y darles una vista previa de esa temática tal
   cual, y ayudarlos a personalizarla".
   v10 (15/12), pedidos del dueño:
   - Paquetes por temática con personajes a elegir (fondo del mar: Bob Esponja, La Sirenita; reino encantado: Bella Durmiente,
     Rapunzel, caballeros; superhéroes: Batman, Superman; piratas: Jack Sparrow, Tinker Bell…) y temáticas nuevas: princesas,
     películas y videojuegos y caricaturas. Bautizo aparte del baby shower.
   - v12 (17/12): las 24 temáticas y sus personajes son los de MATERIAL/1 Paquetes, cada una con "Otro a pedido", y el paquete
     se arma para 20, 30, 40, 50, 60, 80, 100, 125, 150 o 200 personas. Sin precios: solo la estructura (paquetes completos: MATERIAL/1 Paquetes, de 03_servicios_y_precios/_scripts/material.py).
   - "Agrega cosas reales, no simplemente arcoíris y nubes o gamer": cada paquete muestra lo que trae de verdad (juego, show,
     carritos, decoración, mobiliario), con fotos reales donde las hay.
   - Personalizar se abre en su propia página (personalizar.html), con la cotización estimada; en celular pide abrirse en la computadora.
   - Edades nuevas: "Hasta 5 años", "6 a 12 años", "13 años a más"…
   Los nombres de personajes van solo como texto (sin dibujos ni fotos): las ilustraciones son genéricas (temas.js). */
(function () {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  /* ---------- las temáticas ---------- */
  const SHOW = { horaloca: true, animadoras: true, dj: true };
  const DECO = { decotematica: true, mesatorta: true, torta: true, toldo: true, arco: true, photocall: true, pinata: true, bebidas: true, cupcakes: true, invitaciones: ['Digitales'] };
  // subs: [id, nombre, colores, lo que agrega o cambia, { para, estilo, evento }]. para: nino | nina | todos (si no, el de la temática)
  const FAM = [
    { id: 'futbol', edades: '6 años a más', n: 'Fútbol', para: 'nino', edad: 9, ninos: 60, adultos: 30, lugar: 'club',
      deco: 'Banderines, arcos y señalética de estadio en los colores elegidos', show: 'Partido con árbitro y medallas para todos',
      sel: { futbol: ['Partido'], inflable: ['Con obstáculos'], carritos: ['Canchita', 'Raspadilla'], hotdogs: true, hamburguesas: true, medallas: true }, subs: [] },
    { id: 'princesas', edades: 'Hasta 9 años', n: 'Princesas', para: 'nina', edad: 5, ninos: 40, adultos: 30, lugar: 'local',
      deco: 'Backdrop de castillo, arco de globos en los colores de la princesa y mesa principal con corona', show: 'Animadora caracterizada de la princesa, coronación del cumpleañero y una corona para cada invitado',
      sel: { showprincesas: true, princesas: true, accesorios: true, trono: true, inflable: ['Castillo'], carritos: ['Algodón de azúcar', 'Canchita'], galletas: true, centros: true, comidaadultos: true }, subs: [] },
    { id: 'mar', edades: 'Hasta 9 años', n: 'Fondo del mar', para: 'todos', edad: 4, ninos: 40, adultos: 30, lugar: 'jardin',
      deco: 'Backdrop marino, globos azul y turquesa, redes y conchas', show: 'Show de burbujas, personaje caracterizado y búsqueda del tesoro',
      sel: { burbujas: true, munecos: true, tesoro: true, pintacaritas: true, inflable: ['Tobogán'], carritos: ['Raspadilla', 'Helados'], salchipapas: true }, subs: [] },
    { id: 'reino', edades: 'Hasta 9 años', n: 'Reino encantado', para: 'todos', edad: 6, ninos: 50, adultos: 40, lugar: 'local',
      deco: 'Torre y castillo, guirnaldas de flores y estandartes', show: 'Animadora princesa o caballero y entrega de escudos y coronas',
      sel: { showprincesas: true, globoflexia: true, accesorios: true, inflable: ['Castillo'], carritos: ['Algodón de azúcar', 'Canchita'], galletas: true, trono: true, centros: true, comidaadultos: true }, subs: [] },
    { id: 'dinosaurios', edades: 'Hasta 9 años', n: 'Dinosaurios', para: 'nino', edad: 5, ninos: 40, adultos: 20, lugar: 'jardin',
      deco: 'Volcán, hojas de selva, huellas y huevos de dinosaurio', show: 'Show de magia, excavación de fósiles y búsqueda del tesoro',
      sel: { mago: true, inflable: ['Castillo'], tesoro: true, pintacaritas: true, figuras: true, carritos: ['Algodón de azúcar', 'Canchita'], hotdogs: true }, subs: [] },
    { id: 'espacio', edades: '6 a 12 años', n: 'Espacio', para: 'nino', edad: 7, ninos: 40, adultos: 20, lugar: 'local',
      deco: 'Planetas colgantes, backdrop de galaxia y estrellas', show: 'Show de ciencia y misión espacial por equipos',
      sel: { ciencia: true, circuito: true, inflable: ['Con obstáculos'], vr: true, carritos: ['Canchita', 'Helados'], pizzas: true, minidisco: true }, subs: [] },
    { id: 'heroes', edades: '6 a 12 años', n: 'Superhéroes', para: 'nino', edad: 7, ninos: 60, adultos: 30, lugar: 'club',
      deco: 'Backdrop de ciudad y globos en los colores del héroe elegido', show: 'Personaje caracterizado, entrenamiento de héroes y una capa para cada niño',
      sel: { heroesvivo: true, concursos: true, circuito: true, accesorios: true, inflable: ['Con obstáculos'], carritos: ['Canchita', 'Churros'], hotdogs: true }, subs: [] },
    { id: 'piratas', edades: '6 a 9 años', n: 'Piratas', para: 'nino', edad: 6, ninos: 40, adultos: 20, lugar: 'jardin',
      deco: 'Barco o cofre, mapa del tesoro y redes', show: 'Búsqueda del tesoro, parche y espada de espuma para cada niño, y show pirata',
      sel: { tesoro: true, munecos: true, accesorios: true, pintacaritas: true, inflable: ['Tobogán'], carritos: ['Raspadilla', 'Helados'], salchipapas: true }, subs: [] },
    { id: 'peliculas', ilus: 'peliculas', edades: 'Hasta 9 años', n: 'Películas', para: 'todos', edad: 5, ninos: 40, adultos: 30, lugar: 'jardin',
      deco: 'Según la película: en Cars, pista, banderas a cuadros y conos', show: 'Personaje caracterizado, carrera de carritos y foto en el podio',
      sel: { munecos: true, circuitoautos: true, medallas: true, inflable: ['Castillo'], carritos: ['Canchita', 'Algodón de azúcar'], hotdogs: true }, subs: [] },
    { id: 'gamer', edades: '8 a 12 años', n: 'Videojuegos y series', para: 'todos', edad: 10, ninos: 50, adultos: 20, lugar: 'local',
      deco: 'Zona gamer con pantallas, luces de color y backdrop del juego elegido', show: 'Estaciones de videojuegos, torneo y animador de retos',
      sel: { gamer: true, concursos: true, karaoke: true, minidisco: true, robotled: true, carritos: ['Canchita', 'Churros'], hotdogs: true, pizzas: true, cabina360: true, neon: true }, subs: [] },
    { id: 'circo', edades: 'Hasta 5 años', n: 'Circo', para: 'todos', edad: 4, ninos: 40, adultos: 30, lugar: 'jardin',
      deco: 'Carpa a rayas, banderines y mesa de feria', show: 'Show de circo o payaso y juegos de kermés',
      sel: { payaso: true, globoflexia: true, mimos: true, inflable: ['Castillo'], feria: true, carritos: ['Canchita', 'Algodón de azúcar'], hotdogs: true }, subs: [] },
    { id: 'safari', edades: 'Hasta 5 años', n: 'Safari', para: 'todos', edad: 3, ninos: 30, adultos: 30, lugar: 'jardin',
      deco: 'Hojas de selva, animales de cartón y globos en tonos de tierra', show: 'Títeres, mini granja y pintacaritas de animales',
      sel: { titeres: true, granja: true, inflable: ['Castillo'], pintacaritas: true, carritos: ['Algodón de azúcar', 'Canchita'], bocaditos: true, comidaadultos: true }, subs: [] },
    { id: 'ciencia', edades: '6 a 12 años', n: 'Ciencia loca', para: 'todos', edad: 9, ninos: 30, adultos: 10, lugar: 'jardin',
      deco: 'Laboratorio de colores: tubos de ensayo, burbujas y batas', show: 'Show de ciencia y taller de slime',
      sel: { ciencia: true, talleres: ['Slime'], burbujas: true, sonido: true, carritos: ['Raspadilla', 'Canchita'], pizzas: true }, subs: [] },
    { id: 'arcoiris', edades: 'Hasta 5 años', n: 'Primeros añitos', para: 'todos', edad: 1, ninos: 30, adultos: 40, lugar: 'jardin',
      deco: 'Tonos suaves, peluches, flores o estrellas, y globos con helio', show: 'Títeres, soft play y burbujas',
      sel: { titeres: true, burbujas: true, softplay: true, bebes: true, inflable: ['Para bebés'], carritos: ['Algodón de azúcar', 'Mini donuts'], mesadulces: true, helio: true, centros: true, bocaditos: true, comidaadultos: true, lounge: true }, subs: [] },
    { id: 'granja', edades: 'Hasta 5 años', n: 'Granja', para: 'todos', edad: 2, ninos: 30, adultos: 40, lugar: 'jardin',
      deco: 'Fardos de paja, cercas de madera y animalitos', show: 'Mini granja y títeres',
      sel: { granja: true, titeres: true, softplay: true, inflable: ['Para bebés'], carritos: ['Algodón de azúcar', 'Canchita'], bocaditos: true, comidaadultos: true, centros: true }, subs: [] },
    { id: 'personajes', edades: 'Hasta 9 años', n: 'Personajes', para: 'todos', edad: 4, ninos: 40, adultos: 30, lugar: 'jardin',
      deco: 'Backdrop, globos y mesa principal en los colores del personaje', show: 'Muñeco del personaje y animadoras',
      sel: { munecos: true, animadoras: true, inflable: ['Castillo'], pintacaritas: true, carritos: ['Algodón de azúcar', 'Canchita'], hotdogs: true }, subs: [] },
    // v11 (16/12): Chef y pastelería y Fiesta neón, como en los paquetes de MATERIAL (antes solo eran ideas sueltas)
    { id: 'chef', edades: '6 a 12 años', n: 'Chef y pastelería', para: 'todos', edad: 8, ninos: 30, adultos: 20, lugar: 'local',
      deco: 'Delantales, mesa de trabajo y utensilios', show: 'Taller de decorar cupcakes, con gorro y delantal para cada niño',
      sel: { talleres: ['Decorar cupcakes'], accesorios: true, cupcakes: true, carritos: ['Mini donuts', 'Algodón de azúcar'], pizzas: true }, subs: [] },
    { id: 'neon', edades: '10 años a más', n: 'Fiesta neón', para: 'todos', edad: 12, ninos: 50, adultos: 20, lugar: 'local',
      deco: 'Luces UV, pulseras luminosas y pista de baile', show: 'DJ con luces, hora loca neón y maquillaje fluorescente',
      sel: { dj: true, minidisco: true, horaloca: true, robotled: true, neon: true, pintacaritas: true, carritos: ['Canchita', 'Churros'], hotdogs: true, pizzas: true }, subs: [] },
    { id: 'baby', n: 'Baby shower', evento: 'baby', para: 'todos', ninos: 10, adultos: 50, lugar: 'local',
      deco: 'Mesa de dulces, arco de globos y señalética para los invitados', show: 'Juegos de baby shower, mesa de regalos y cabina de fotos',
      sel: { juegosbaby: true, mesaregalos: true, mesadulces: true, galletas: true, bocaditos: true, decotematica: true, arco: true, helio: true, photocall: true, mesatorta: true, torta: true, comidaadultos: true, bebidas: true, lounge: true, fotocabina: true }, subs: [] },
    { id: 'bautizo', n: 'Bautizo', evento: 'bautizo', para: 'todos', ninos: 10, adultos: 40, lugar: 'local',
      deco: 'Blanco y dorado o tonos suaves, mesa principal sobria y flores', show: 'Recepción tranquila, mesa de postres y recuerdos',
      sel: { mesadulces: true, mesatorta: true, torta: true, decotematica: true, arco: true, centros: true, bocaditos: true, comidaadultos: true, bebidas: true, lounge: true, recuerdos: true, fotografo: true }, subs: [] },
    { id: 'unicornios', n: 'Unicornios', para: 'nina', edad: 5, ninos: 36, adultos: 24, lugar: 'jardin',
      sel: { animadoras: true, pintacaritas: true, glitter: true, accesorios: true, inflable: ['Castillo'], carritos: ['Algodón de azúcar', 'Canchita'], galletas: true, centros: true, comidaadultos: true }, subs: [] },
    { id: 'construccion', n: 'Construcción y bomberos', para: 'nino', edad: 5, ninos: 36, adultos: 24, lugar: 'jardin',
      sel: { concursos: true, circuito: true, accesorios: true, figuras: true, inflable: ['Tobogán'], carritos: ['Canchita', 'Churros'], hotdogs: true }, subs: [] },
    { id: 'revelacion', n: 'Revelación de género', evento: 'revelacion', para: 'todos', ninos: 8, adultos: 42, lugar: 'local',
      sel: { globorevelacion: true, humo: true, confeti: true, mesadulces: true, mesatorta: true, torta: true, decotematica: true, arco: true, helio: true, bocaditos: true, comidaadultos: true, bebidas: true, lounge: true, fotografo: true }, subs: [] },
    // 18/12 (el dueño): Primera comunión reemplaza a Fin de año; es un evento de familia, como el bautizo
    { id: 'comunion', n: 'Primera comunión', evento: 'comunion', para: 'todos', ninos: 10, adultos: 40, lugar: 'local',
      deco: 'Blanco y dorado o tonos suaves, mesa principal sobria y flores', show: 'Recepción tranquila, mesa de postres y recuerdos',
      sel: { mesadulces: true, mesatorta: true, torta: true, decotematica: true, arco: true, centros: true, bocaditos: true, comidaadultos: true, bebidas: true, lounge: true, recuerdos: true, fotografo: true }, subs: [] },
  ];

  /* ---------- v12 (17/12): las temáticas y sus personajes salen de MATERIAL/1 Paquetes ----------
     paquetes-material.js lo genera 03_servicios_y_precios/_scripts/paquetes_web.py desde material.py, así la web y los Excel
     tienen la misma lista. Cada temática suma "Otro a pedido" para el personaje o la idea que no está en la lista. */
  const MAT_ID = { heroes: 'Superhéroes', princesas: 'Princesas', peliculas: 'Películas', personajes: 'Dibujitos y series infantiles', gamer: 'Videojuegos y series', mar: 'Fondo del mar y sirenas', dinosaurios: 'Dinosaurios', espacio: 'Espacio', futbol: 'Fútbol', piratas: 'Piratas', circo: 'Circo', safari: 'Safari', granja: 'Granja', ciencia: 'Ciencia loca', arcoiris: 'Primeros añitos', unicornios: 'Unicornios', construccion: 'Construcción y bomberos', chef: 'Chef y pastelería', neon: 'Fiesta neón', reino: 'Reino encantado', baby: 'Baby shower', revelacion: 'Revelación de género', bautizo: 'Bautizo', comunion: 'Primera comunión' };
  const NINA = /princesa|barbie|superhero[ií]nas|mujer maravilla|capitana|elsa|rapunzel|ariel|bella|cenicienta|aurora|blancanieves|moana|jasm[ií]n|tiana|mul[aá]n|m[eé]rida|pocahontas|sof[ií]a|gabby|hello kitty|little pony|k-pop|sirenas|sirenita|mariposas|floral/i;
  const NINO = /spider|batman|superman|avengers|iron man|capit[aá]n am|hulk|flash|liga de la justicia|cars|jurassic|jack sparrow|one piece|ben 10|dragon ball|free fire|caballeros|drag[oó]n|^construcci|^bomberos|marshall|selecci|alianza|universitario|sporting|real madrid|barcelona|messi|cristiano/i;
  const MATS = (window.PAQ_MATERIAL || { temas: [] }).temas;
  const orden = f => { const i = MATS.findIndex(t => t.n === MAT_ID[f.id]); return i < 0 ? 99 : i; };
  FAM.sort((a, b) => orden(a) - orden(b));
  FAM.forEach(f => {
    const m = MATS.find(t => t.n === MAT_ID[f.id]); if (!m) return;
    const frase = t => t.charAt(0).toUpperCase() + t.slice(1);
    f.mat = m; f.n = m.n.replace(/ \(.*\)$/, ''); f.edades = m.ed; f.deco = frase(m.deco); f.show = m.show;
    const total = f.evento && f.evento !== 'promo' ? 50 : 60;
    f.ninos = Math.max(5, Math.round(total * m.pct)); f.adultos = total - f.ninos;
    const nombres = m.pj.map(p => p[1].replace(/ \(sin personaje\)$/, ''));
    f.personajes = m.pj.length > 1 && !f.evento ? nombres.join(', ') : '';
    f.subs = m.pj.map(([id, , , pal], i) => [id, nombres[i], pal, {}, { para: NINA.test(nombres[i]) ? 'nina' : NINO.test(nombres[i]) ? 'nino' : f.para }])
      .concat([['otro', 'Otro a pedido', m.pj[0][3], {}, { para: f.para, todo: true }]]);
  });
  // v15 (17/12, el dueño): para niñas, Superhéroes se llama Superheroínas
  const nomFam = (f, para) => f.id === 'heroes' && para === 'nina' ? 'Superheroínas' : f.n;
  window.CN_NOM_FAM = nomFam;
  const GRUPOS = [['nino', 'Niño', 'Para <em>niños</em>'], ['nina', 'Niña', 'Para <em>niñas</em>'], ['todos', 'Para todos', 'Para <em>todos</em>']];

  /* ---------- tallas por número de personas (MATERIAL/1 Paquetes): de 20 a 200 ---------- */
  const TALLAS = ((window.PAQ_MATERIAL || {}).tallas || [20, 30, 40, 50, 60, 80, 100, 125, 150, 200]).map(n => [String(n), n]);
  const MAX = Object.fromEntries(TALLAS);
  const tallaDe = total => (TALLAS.find(([, m]) => total <= m) || TALLAS[TALLAS.length - 1])[0];
  // v15 (17/12, el dueño): en la web, tres tamaños aproximados en vez de diez; MATERIAL/1 sigue con todas las tallas
  const TRES = [['40', 'Chica'], ['80', 'Mediana'], ['150', 'Grande']].filter(([t]) => MAX[t]);
  const TRES_DE = t => { const n = +t || 0; return n <= 55 ? '40' : n <= 110 ? '80' : '150'; };
  const deNinos = ev => ev === 'cumple' || ev === 'promo';
  const CARRITOS = ['Canchita', 'Algodón de azúcar', 'Raspadilla', 'Helados', 'Churros', 'Mini donuts'];
  // El paquete en una talla (reglas de MATERIAL): niños y adultos en la proporción de la temática; carritos: 2, 3 desde 46 niños
  // y 4 desde 100; juegos: 1, 2 desde 46 niños y 3 desde 100
  function conTalla(P, t) {
    const E = JSON.parse(JSON.stringify(P.E)), f = P.fam, total = MAX[t] || MAX[P.talla];
    E.ninos = Math.max(5, Math.round(total * f.ninos / (f.ninos + f.adultos)));
    E.adultos = total - E.ninos; E.adultosMano = true; E.talla = String(total);
    if (deNinos(E.evento)) {
      const car = Array.isArray(E.sel.carritos) ? E.sel.carritos.slice(0, 2) : [], quiere = 2 + (E.ninos >= 46) + (E.ninos >= 100);
      for (const c of CARRITOS) { if (car.length >= quiere) break; if (!car.includes(c)) car.push(c); }
      E.sel.carritos = car;
      if (Array.isArray(E.sel.inflable) && E.sel.inflable.length) {
        const inf = E.sel.inflable.slice(0, 1);
        ['Castillo', 'Tobogán', 'Con obstáculos'].forEach(x => { if (inf.length < 1 + (E.ninos >= 46) + (E.ninos >= 100) && !inf.includes(x)) inf.push(x); });
        E.sel.inflable = inf;
      }
    }
    return E;
  }

  const PAQ = [];
  FAM.forEach(f => f.subs.forEach(([id, n, colores, extra = {}, mas = {}]) => {
    const evento = mas.evento || f.evento || 'cumple', cumple = deNinos(evento);
    const sel = { ...(cumple ? { ...SHOW, ...DECO } : {}), ...f.sel };
    Object.entries(extra).forEach(([k, v]) => { if (k === 'edad') return; if (v === false) delete sel[k]; else sel[k] = v; });
    const edad = cumple ? String(extra.edad || f.edad) : '';
    const tema = f.id === 'personajes' || f.id === 'baby' || f.id === 'bautizo' || f.id === 'comunion' || f.id === 'peliculas' ? n.replace(/^Cars: /, 'Cars, ') : `${f.n}: ${n.toLowerCase()}`;
    const E = { evento, edad, temaKey: '', tema, colores, estilo: mas.estilo || '', ninos: f.ninos, adultos: cumple ? CATALOGO.adultosPara(edad, f.ninos) ?? f.adultos : f.adultos, adultosMano: false, lugar: f.lugar, tamano: '', sel, custom: {}, nombreNino: '' };
    PAQ.push({ id: f.id + '-' + id, fam: f, n, para: mas.para || f.para || 'todos', todo: !!mas.todo, talla: tallaDe(E.ninos + E.adultos), E });
  }));
  window.PAQUETES = PAQ; window.PAQ_FAM = FAM; window.PAQ_GRUPOS = GRUPOS;

  const ilusDe = (f, w) => {
    const t = window.TEMAS_ILUS && TEMAS_ILUS[f.ilus || f.id];
    return t ? t.svg(w ? { w } : {}).replace(/role="img" aria-label="[^"]*"/, 'aria-hidden="true" focusable="false"') : '';
  };

  /* ---------- Temáticas (tematicas.html): un índice tipográfico con ilustraciones 3D ---------- */
  // v12 (17/12): cada temática lleva una ilustración 3D mate de juguete (estilo hotlunch.co), hecha en 05_web/ilus3d/.
  // Las temáticas con personaje lo recuerdan por sus colores, su silueta o un emblema parecido, nunca con el logo exacto.
  // v15 (17/12, el dueño: "que la foto aparezca de otra manera" y ordenar los espacios): la ilustración ya no va dentro
  // del título; cada fila tiene su foto en una columna propia, un poco girada, que se endereza al pasar. v13: al pasar
  // el cursor, el fondo de la lista toma los colores de la temática y el título crece un poco. Al pasar por un personaje,
  // la miniatura cambia a su escena (si tiene) y el fondo, a sus colores. v14 (17/12, "le falta más"): cada fila trae sus
  // colores, la decoración y el show de MATERIAL/1 (deco y show de cada familia) y enlaces a su paquete y a la vista 3D.
  const ILUS_TEMA = { futbol: 'futbol', princesas: 'princesas', mar: 'mar', reino: 'reino', dinosaurios: 'dinosaurios', espacio: 'espacio', heroes: 'heroes', piratas: 'piratas', peliculas: 'peliculas', gamer: 'videojuegos', circo: 'circo', safari: 'safari', ciencia: 'ciencia', arcoiris: 'arcoiris', granja: 'granja', personajes: 'dibujitos', chef: 'chef', neon: 'neon', baby: 'baby', bautizo: 'bautizo', unicornios: 'unicornios', construccion: 'construccion', revelacion: 'revelacion', comunion: 'comunion', dibujitos: 'dibujitos', videojuegos: 'videojuegos' };
  const ILUS_SUB = { 'heroes-batman': 'batman', 'heroes-superman': 'superman', 'heroes-spider-man': 'spiderman', 'heroes-iron-man': 'ironman', 'heroes-hulk': 'hulk', 'heroes-avengers': 'martillo', 'heroes-capitan-america': 'escudo', 'heroes-mujer-maravilla': 'heroinas', 'heroes-capitana-marvel': 'heroinas', 'heroes-superheroinas': 'heroinas', 'princesas-elsa-y-anna-frozen': 'elsa', 'princesas-ariel-la-sirenita': 'sirenita', 'princesas-rapunzel': 'rapunzel', 'reino-rapunzel': 'rapunzel', 'mar-la-sirenita': 'sirenita', 'peliculas-la-sirenita': 'sirenita', 'peliculas-cars': 'autos', 'peliculas-frozen': 'elsa', 'gamer-minecraft': 'bloques', 'gamer-mario-bros': 'plomero', 'personajes-paw-patrol': 'perritos', 'construccion-paw-patrol-marshall-y-rubble': 'perritos' };
  const ILUS = k => `assets/img/temas3d/${k}-c.jpg`, VID = k => `assets/img/temas3d/${k}.mp4`;
  window.CN_ILUS_TEMA = ILUS_TEMA; window.CN_ILUS_SUB = ILUS_SUB;
  // 18/12: las ilustraciones nuevas (ChatGPT, MATERIAL/10 ChatGPT/3 Resultados) van fijas; los bucles de las viejas se quitaron
  const CON_VIDEO = new Set();
  const pal3 = c => (c || []).slice(0, 3).join(',');
  const fila = (f, g, i) => {
    const subs = PAQ.filter(x => x.fam === f && (g === 'celebra' || x.para === g || x.todo));
    if (!subs.some(x => !x.todo)) return '';
    // v17 (17/12, el dueño: "pon todo"): en Niño y Niña también salen los personajes que son para todos
    const todosLos = g === 'celebra' || g === 'todos' ? subs : PAQ.filter(x => x.fam === f && (x.para === g || x.para === 'todos') && !x.todo);
    const foto = (f.id === 'heroes' && g === 'nina' ? 'heroinas' : ILUS_TEMA[f.id]) || '';
    // v16 (17/12, el dueño): en vez de la lista de nombres, unos pocos íconos propios (emblemas.js); al pasar por uno
    // la foto cambia a la escena de ese personaje (si tiene) y el fondo toma sus colores
    const EM = window.CN_EMBLEMAS || {}, embs = todosLos.filter(x => !x.todo && EM[x.id]);
    const iconos = embs.length ? `<p class="ti-emb">${embs.map(x => `<a href="paquetes.html?p=${x.id}" data-img="${ILUS_SUB[x.id] || ''}" data-c="${pal3(x.E.colores)}" data-n="${esc(x.n)}" aria-label="${esc(x.n)}">${EM[x.id]}</a>`).join('')}</p>` : '';
    return `<article class="tarj-tema ti" id="${f.id}-${g}" data-img="${foto}" data-c="${pal3(subs[0].E.colores)}">
      ${foto ? `<a class="ti-foto" href="paquetes.html?p=${subs[0].id}" tabindex="-1" aria-hidden="true" style="--giro:${i % 2 ? 2.2 : -2.4}deg"><img src="${ILUS(foto)}" alt="" loading="lazy" decoding="async" width="1000" height="667"></a>` : '<span class="ti-foto"></span>'}
      <a class="ti-nom" href="paquetes.html?p=${subs[0].id}">${esc(nomFam(f, g))}</a>
      <div class="ti-meta">${iconos || `<span class="tt-ed"><span class="tt-pal" aria-hidden="true">${(subs[0].E.colores || []).slice(0, 4).map(c => `<i style="background:${c}"></i>`).join('')}</span></span>`}
        <p class="tt-ir"><a href="paquetes.html?p=${subs[0].id}">Ver el paquete</a><a href="personalizar.html?p=${subs[0].id}">Verla en 3D</a></p></div></article>`;
  };
  $$('[data-temas-paq]').forEach(el => {
    const cumple = FAM.filter(f => !f.evento || f.evento === 'promo'), otras = FAM.filter(f => f.evento && f.evento !== 'promo');
    const grupo = (g, tit, lista) => `<div class="tem-grupo" data-para="${g}" id="para-${g}">
      <h3 class="tem-para">${tit}</h3>
      <div class="ti-lista"><div class="ti-aura" aria-hidden="true"></div>${lista.map((f, i) => fila(f, g, i)).join('')}</div></div>`;
    el.innerHTML = GRUPOS.map(([g, , tit]) => grupo(g, tit, cumple)).join('') + grupo('celebra', 'Eventos <em>de la familia</em>', otras);
    const quieto = /[?&]estatico/.test(location.search) || matchMedia('(prefers-reduced-motion: reduce)').matches;
    const puntero = matchMedia('(hover: hover) and (pointer: fine)').matches;
    $$('.ti-lista', el).forEach(lista => {
      const aura = $('.ti-aura', lista);
      const teñir = (c, t) => { const [a1, a2, a3] = (c || '').split(','); if (!a1) return; if (t) aura.style.setProperty('--y', (t.offsetTop + t.offsetHeight / 2) + 'px'); aura.style.setProperty('--a1', a1); aura.style.setProperty('--a2', a2 || a1); aura.style.setProperty('--a3', a3 || a2 || a1); aura.classList.add('on'); };
      // 18/12 (el dueño: "la foto cambia de manera muy intensa"): la ilustración del personaje entra encima con un fundido
      // suave y al salir se desvanece; solo se usan las ilustraciones nuevas (los personajes sin la suya solo tiñen el fondo)
      const miniatura = (t, k) => {
        const fo = $('.ti-foto', t); if (!fo || !$('img', fo)) return;
        let capas = $$('.ti-capa', fo);
        if (!capas.length) capas = [0, 1].map(() => { const c = document.createElement('img'); c.className = 'ti-capa'; c.alt = ''; c.decoding = 'async'; fo.appendChild(c); return c; });
        const ver = capas.find(c => c.classList.contains('ver'));
        if (!k || k === t.dataset.img) { capas.forEach(c => c.classList.toggle('ver', false)); fo.dataset.k = ''; return; }
        if (fo.dataset.k === k) return; fo.dataset.k = k;
        const nueva = capas.find(c => c !== ver) || capas[0], src = ILUS(k);
        const poner = () => { if (fo.dataset.k !== k) return; fo.appendChild(nueva); requestAnimationFrame(() => nueva.classList.add('ver')); if (ver) setTimeout(() => { if (fo.dataset.k === k) ver.classList.toggle('ver', false); }, 420); };
        if (nueva.getAttribute('src') === src && nueva.complete) poner(); else { nueva.onload = poner; nueva.src = src; }
      };
      $$('.ti-emb a', lista).forEach(a => {
        const entra = () => { const t = a.closest('.ti'); teñir(a.dataset.c, t); miniatura(t, a.dataset.img || t.dataset.img); a.classList.add('on'); };
        const sale = () => { const t = a.closest('.ti'); teñir(t.dataset.c); miniatura(t, ''); a.classList.remove('on'); };
        a.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse' && puntero) entra(); });
        a.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse' && puntero) sale(); });
        a.addEventListener('focus', entra); a.addEventListener('blur', sale);
      });
      $$('.ti', lista).forEach(t => t.addEventListener('pointerenter', e => {
        if (e.pointerType !== 'mouse' || !puntero) return;
        teñir(t.dataset.c, t);
        // la primera vez que el cursor llega a una temática suelta un poco de confeti
        if (quieto || t.dataset.reventada || !window.CNConfeti) return;
        t.dataset.reventada = '1';
        const f = $('.ti-foto', t) || $('.ti-nom', t), r = f.getBoundingClientRect();
        CNConfeti.lanzar(r.left + r.width * .7, r.top + r.height * .3, { n: 12, fuerza: .28, abre: Math.PI * 2 });
      }));
      lista.addEventListener('pointerleave', () => aura.classList.remove('on'));
    });
    // v16: cada foto trae su bucle animado de 3 s (site.js, CN.bucles); al pasar por un ícono, miniatura() le cambia el video
    if (window.CN && CN.bucles) CN.bucles(el);
  });
  // "Y muchas más": las ideas de catalogo.js que todavía no son una temática con paquete, en una sola frase
  $$('[data-mas-ideas]').forEach(el => {
    if (!window.CATALOGO) return;
    const ya = new Set(PAQ.flatMap(p => [p.fam.n, p.n]).map(s => s.toLowerCase()));
    const ev = { baby: '&evento=baby', bautizo: '&evento=bautizo', comunion: '&evento=comunion' };
    const l = Object.entries(CATALOGO.ideas).flatMap(([g, xs]) => xs.filter(([n]) => !ya.has(n.toLowerCase())).map(([n]) => [n, g]));
    el.innerHTML = l.map(([n, g], i) => `<a href="cotiza.html?tema=${encodeURIComponent(n)}${ev[g] || ''}" target="_blank" rel="noopener">${esc(i ? n.charAt(0).toLowerCase() + n.slice(1) : n)}</a>`).join(', ')
      + ` o <a href="cotiza.html" target="_blank" rel="noopener">la que ustedes imaginen</a>.`;
  });

  if (!window.PLAN_ZONAS || !window.PLAN_FIESTA || !window.CATALOGO) return;
  const CFG = window.CN_CONFIG || {}, K = window.CATALOGO;

  /* ---------- lo que incluye cada paquete, de verdad, con fotos reales donde hay ---------- */
  const FOTO = n => !n ? '' : n.startsWith('assets/') ? n : `assets/img/fotos/${n}-c.jpg`;
  const frase = t => t.charAt(0).toUpperCase() + t.slice(1);
  const lista = l => l.length > 1 ? `${l.slice(0, -1).join(', ')} y ${l[l.length - 1]}` : l[0] || '';
  const nomTipo = (id, v) => { const it = K.item(id); return !it ? '' : Array.isArray(v) && v.length ? `${it.n}: ${v.join(', ').toLowerCase()}` : it.n; };
  function incluye(P, E) {
    const f = P.fam, s = E.sel, out = [], n = E.ninos, a = E.adultos, total = n + a;
    const add = (tit, txt, foto) => out.push({ tit, txt, foto });
    const pl = (k, uno, varios) => `${k} ${k === 1 ? uno : varios}`;
    const anim = 1 + (n >= 60) + (n >= 120), apoyo = Math.ceil(n / 20), mozos = Math.max(1, Math.ceil(total / 30));
    const mesasN = Math.ceil(n / 8), mesasA = Math.ceil(a / 10), toldo = Math.max(25, Math.ceil(total * 1.2 / 5) * 5);
    if (deNinos(E.evento)) {
      add('Coordinación', `Un coordinador que responde por toda la fiesta${total >= 100 ? ', con un asistente' : ''}, ${pl(apoyo, 'persona', 'personas')} de apoyo con los niños y ${pl(mozos, 'mozo', 'mozos')}.`, 'fiesta-montaje');
      const shows = ['mago', 'payaso', 'showprincesas', 'heroesvivo', 'munecos', 'titeres', 'burbujas', 'ciencia', 'globoflexia', 'pintacaritas', 'granja', 'freestyle'].filter(k => s[k]).map(k => K.item(k).n.toLowerCase());
      add('Show y animación', `${anim === 1 ? 'Una animadora' : pl(anim, '', 'animadoras')} por 3 horas y hora loca${shows.length ? `; además, ${lista(shows)}` : ''}. ${f.show ? f.show + '.' : ''}`, s.payaso ? 'payaso' : 'animadoras');
      const juegos = [];
      // v15 (17/12, el dueño): cada inflable con su medida (la de inflables.js, aproximada hasta cotizar el modelo)
      const m2 = v => String(v).replace('.', ',');
      if (Array.isArray(s.inflable)) s.inflable.forEach(t => { const x = (window.CN_INFLABLES || []).find(y => y.tipo === t) || {}; juegos.push(`${x.n || 'Inflable'}${x.medida ? ` de ${m2(x.medida[0])} × ${m2(x.medida[1])} m aprox.` : ''}`); });
      ['futbol', 'circuito', 'circuitoautos', 'tesoro', 'feria', 'softplay', 'bebes', 'gamer', 'vr', 'karaoke', 'talleres', 'tradicionales', 'concursos'].forEach(k => { if (s[k]) juegos.push(nomTipo(k, s[k])); });
      if (juegos.length) add('Juegos', frase(lista(juegos.map(x => x.toLowerCase()))) + '.', s.futbol ? 'futbol' : s.gamer ? 'consola-amigos' : s.softplay ? 'bebe-burbujas' : 'tobogan');
      if (Array.isArray(s.carritos) && s.carritos.length) add('Carritos opcionales', `${frase(lista(s.carritos.map(c => c.toLowerCase())))}, si los quieren. Se cambian o se quitan en Personalizar.`, 'algodon-entrega');
      add('Música', 'DJ con equipo de sonido y luces.', 'baile-nina');
      add('Decoración', `${f.deco}. Torta de ${total} porciones, ${n} cupcakes temáticos, ${n >= 80 ? '2 piñatas' : 'piñata'} y ${n} sorpresas.`, 'arco-globos');
      add('Mobiliario', `${pl(mesasN, 'mesa', 'mesas')} con sillitas para ${n} niños y ${pl(mesasA, 'mesa', 'mesas')} para ${a} adultos${s.toldo ? `, y toldo de ${toldo} m²` : ''}.`, 'mesas-bajas');
      const comida = ['hotdogs', 'hamburguesas', 'salchipapas', 'pizzas', 'cajita', 'parrilla', 'comidaadultos', 'polloadultos'].filter(k => s[k]).map(k => K.item(k).n.toLowerCase());
      add('Comida y bebidas', `${comida.length ? frase(lista(comida)) + ', ' : ''}${Math.ceil((n * 5 + a * 7) * 1.1)} bocaditos salados, ${Math.ceil(total * 3 * 1.1)} dulces y ${Math.ceil(total * .6)} litros de bebidas. El menú final se define con la familia.`, s.hotdogs ? 'hotdogs' : 'comiendo-jardin');
      if (f.mat && f.mat.extras && f.mat.extras.length) add('De la temática', lista(f.mat.extras.map((x, i) => i ? x.charAt(0).toLowerCase() + x.slice(1) : x)) + '.', ILUS_TEMA[f.id] ? `assets/img/temas3d/${ILUS_SUB[P.id] || ILUS_TEMA[f.id]}-c.jpg` : 'gorros-fiesta');
      add('Invitación', 'Digital, con la temática.', 'cartel-arbol');
    } else {
      add('Coordinación', 'Un coordinador que responde por toda la celebración.', 'fiesta-montaje');
      add('Decoración', `${f.deco}.`, E.evento === 'bautizo' || E.evento === 'comunion' ? 'mesa-baby' : 'baby');
      const mom = ['juegosbaby', 'mesaregalos', 'globorevelacion', 'humo', 'confeti', 'fotocabina', 'fotografo', 'recuerdos'].filter(k => s[k]).map(k => K.item(k).n.toLowerCase());
      if (mom.length) add(E.evento === 'revelacion' ? 'La revelación' : 'Momentos', frase(lista(mom)) + '.', E.evento === 'revelacion' ? 'revelacion' : 'globos');
      add('Dulces', 'Mesa de dulces, torta y galletas decoradas.', 'mesa-postres');
      add('Comida y bebidas', `${Math.ceil((n * 5 + a * 7) * 1.1)} bocaditos salados, ${Math.ceil(total * 3 * 1.1)} dulces, buffet para ${total} invitados y ${Math.ceil(total * .6)} litros de bebidas, con ${pl(mozos, 'mozo', 'mozos')}. El menú final se define con la familia.`, 'mesa-familia');
      add('Mobiliario', `${pl(Math.ceil(total / 10), 'mesa', 'mesas')} con sillas para ${total} invitados y sala lounge${s.toldo ? `, y toldo de ${toldo} m²` : ''}.`, 'mesa-rosa');
    }
    return out;
  }
  const datos = E => `${E.ninos} niños${E.adultos ? ` y ${E.adultos} adultos` : ''}`;
  function mensaje(P, E, plan, extra = []) {
    const OPCm = typeof OPC === 'undefined' ? {} : OPC;
    const pers = plan ? Object.entries(OPCm).filter(([t]) => plan.objetos.some(o => o.tipo === t)).map(([, op]) => {
      const v = actual(E, op, plan), nom = (op.ops.find(x => x[0] === v) || [])[1], c = E.custom[op.campo] || {};
      return c[op.clave] ? `${op.n}: ${nom}${c.lineas && op.texto && op.texto(v) ? ` («${c.lineas.filter(Boolean).join(' ')}»)` : ''}` : '';
    }).filter(Boolean) : [];
    return [`¡Hola, Casa Nube! Me interesa el paquete «${E.famN || P.fam.n}», para unas ${E.talla || P.talla} personas.`,
      P.fam.personajes ? `• ${P.fam.id === 'futbol' ? 'Equipo' : 'Personaje'}: ${E.pj || 'se lo digo por aquí'}` : '',
      deNinos(E.evento) && E.evento === 'cumple' ? `• Cumpleaños${E.nombreNino ? ` de ${E.nombreNino}` : ''}` : `• ${(K.eventos.find(x => x.id === E.evento) || {}).n || ''}`,
      `• Invitados: ${datos(E)}`,
      E.estilo ? `• Colores: ${E.estilo.toLowerCase()}` : '',
      pers.length ? `• Así lo quiero: ${pers.join(' · ')}` : '',
      ...extra,
      '¿Me ayudan a reservar?'].filter(Boolean).join('\n');
  }
  const wa = txt => `https://wa.me/${CFG.whatsapp || ''}?text=${encodeURIComponent(txt)}`;

  /* ---------- lo que se puede personalizar ---------- */
  const OPC = {
    // v12: los toldos del catálogo de servicios (MATERIAL/2); "sin" quita el toldo del paquete
    toldo: { campo: 'toldo', clave: 'var', n: 'Toldo', ops: [['cerrado', 'Cerrado con telas a los costados'], ['abierto', 'Abierto, solo techo'], ['carpa', 'Tipo carpa'], ['transparente', 'Transparente'], ['sin', 'Sin toldo']] },
    pista: { campo: 'pista', clave: 'forma', n: 'Pista', ops: [['semi', 'Medio círculo'], ['circulo', 'Círculo'], ['trapecio', 'Trapecio'], ['rect', 'Rectángulo']] },
    mesatorta: { campo: 'mesatorta', clave: 'var', n: 'Mesa de la torta', ops: [['clasica', 'Clásica'], ['redonda', 'Panel redondo'], ['organico', 'Nube de globos'], ['flecos', 'Cortina de flecos']], texto: v => v !== 'clasica' },
    entrada: { campo: 'entrada', clave: 'var', n: 'Entrada', ops: [['columnas', 'Columnas de globos'], ['arco', 'Arco de globos'], ['letrero', 'Letrero de bienvenida'], ['marco', 'Marco con globos'], ['sin', 'Sin decoración en la entrada']], texto: v => v === 'letrero' || v === 'marco' },
    // 22/12 (el dueño: "también elige el escenario")
    escenario: { campo: 'escenario', clave: 'var', n: 'Escenario', ops: [['telon', 'Con el telón de la temática'], ['tarima', 'Tarima sencilla'], ['sin', 'Sin escenario']] },
    mesaBaja: { campo: 'mesaN', clave: 'var', n: 'Mesas de los chicos', ops: [['cojines', 'Cojines en el piso'], ['puffs', 'Puffs'], ['picnic', 'Bancas de picnic']] },
  };
  const ESTILOS = [['', 'Como la temática'], ['Pastel', 'Pastel'], ['Elegante', 'Elegante'], ['Natural', 'Natural'], ['Minimalista', 'Minimalista']];
  function actual(E, op, plan) {
    const c = E.custom[op.campo];
    if (op.campo === 'toldo' && !E.sel.toldo) return 'sin';
    if (c && c[op.clave]) return c[op.clave];
    if (op.campo === 'pista') return plan.forma;
    if (op.campo === 'mesaN') return plan.bancas ? 'picnic' : 'cojines';
    if (op.campo === 'entrada') return E.sel.arco ? 'arco' : 'columnas';
    if (op.campo === 'escenario') return E.sel.decotematica ? 'telon' : 'tarima';
    return op.ops[0][0];
  }
  const q = new URLSearchParams(location.search);
  const buscar = id => PAQ.find(x => x.id === id) || PAQ.find(x => x.fam.id === id);

  /* ---------- la vitrina (paquetes.html): para quién, la temática, el personaje, la talla y la vista previa ---------- */
  const raiz = $('[data-paquetes]');
  // 22/12 (el dueño): en el inicio, la vista previa del paquete de Spider-Man ya armado, solo para mirar
  if (document.querySelector('[data-global="CN_INICIO"]')) {
    const P0 = PAQ.find(x => x.id === 'heroes-spider-man');
    if (P0) {
      const E = conTalla(P0, '80'); E.pj = 'Spider-Man'; E.famN = 'Superhéroes';
      window.CN_INICIO = { E, plan: PLAN_ZONAS.armar(E), pal: PLAN_FIESTA.paleta(E) };
      document.dispatchEvent(new CustomEvent('cn:inicio', { detail: window.CN_INICIO }));
      // el 3D (three.js) carga solo cuando la sección se acerca a la pantalla
      const caja = document.querySelector('.v3-vista');
      const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { io.disconnect(); import('./vista3d.js'); } }, { rootMargin: '600px' });
      io.observe(caja);
    }
  }
  if (raiz) {
    // v13 (17/12, el dueño): Niño, Niña, Para todos y Eventos extra. Baby shower, revelación y fin de año solo van en
    // Eventos extra. 18/12 (el dueño: "la primera comunión, el bautizo… ya no es una fiesta, es un evento"): el bautizo y la
    // primera comunión solo salen en Eventos extra, ya no en Niño y Niña.
    // v15 (17/12, el dueño): sin edades; el personaje ya no es una fila de botones en medio de la página: es una sola
    // línea para escribir ("Elige tu personaje"; en fútbol, "tu equipo favorito"), con sugerencias. Si lo escrito se
    // parece a un personaje de la lista, la vista 3D toma sus colores. Tres tamaños en vez de diez.
    const GRUPOS_V = [...GRUPOS, ['extra', 'Eventos extra']];
    const esExtra = f => !!f.evento;
    const subsDe = (f, g) => PAQ.filter(x => x.fam === f && (g === 'extra' || esExtra(f) ? true : g === 'todos' ? x.para === 'todos' || x.todo : x.para === g || x.para === 'todos' || x.todo));
    const famsDe = g => FAM.filter(f => (g === 'extra' ? esExtra(f) : !esExtra(f)) && subsDe(f, g).some(x => !x.todo));
    const primero = (g, f) => subsDe(f || famsDe(g)[0], g).find(x => !x.todo);
    let G = 'todos', P = primero(G), T = TRES_DE(P.talla), PJ = '';
    const famsEl = $('[data-paq-fams]', raiz), paraEl = $('[data-paq-para]', raiz), tallasEl = $('[data-paq-tallas]', raiz), sec = raiz.closest('.paq-sec') || raiz;
    const pjEl = $('[data-paq-pj]', raiz), pjBtn = $('[data-paq-pj-btn]', raiz), pjLista = $('[data-paq-pj-lista]', raiz);
    const conP = !!(q.get('p') && buscar(q.get('p')));
    if (conP) { P = buscar(q.get('p')); G = esExtra(P.fam) ? 'extra' : P.todo ? P.fam.para || 'todos' : P.para; T = TRES_DE(q.get('t') || P.talla); if (!P.todo && P.fam.personajes) PJ = P.n.replace(/ \(.*\)$/, ''); }
    paraEl.innerHTML = GRUPOS_V.map(([g, n]) => `<button type="button" class="paq-g" data-g="${g}" aria-pressed="false"><i class="bur" aria-hidden="true"></i>${n}</button>`).join('');
    tallasEl.innerHTML = TRES.map(([t, nom]) => `<button type="button" class="paq-talla" data-t="${t}" aria-pressed="false"><small>${nom}</small><b>${t}</b><span>personas aprox.</span></button>`).join('');
    const ilusFam = f => f.id === 'heroes' && G === 'nina' ? 'heroinas' : ILUS_TEMA[f.id] || ILUS_SUB[(PAQ.find(x => x.fam === f && !x.todo) || {}).id] || 'heroes';
    const ilusDe = (P, pj) => (pj && !P.todo && ILUS_SUB[P.id]) || ilusFam(P.fam);
    const ilusEl = $('[data-paq-ilus]', raiz), abiertoEl = $('[data-paq-abierto]', raiz);
    let ABIERTO = false;
    const abrir = (si, ir) => {
      ABIERTO = si; sec.dataset.vista = si ? 'paquete' : 'elegir';
      if (ir) (si ? abiertoEl : paraEl).scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
    };
    const ponerIlus = k => {
      const caja = ilusEl.parentElement, src = ILUS(k);
      if (ilusEl.getAttribute('src') === src) return;
      const v = caja.querySelector('video'); if (v) v.remove(); caja.classList.remove('vivo');
      ilusEl.onerror = () => { ilusEl.onerror = null; ilusEl.src = ILUS(ilusFam(P.fam)); };
      // 18/12: al cambiar de personaje, la ilustración nueva entra con un fundido suave
      ilusEl.onload = () => { ilusEl.onload = null; if (!matchMedia('(prefers-reduced-motion: reduce)').matches) ilusEl.animate([{ opacity: 0, transform: 'scale(1.03)' }, { opacity: 1, transform: 'none' }], { duration: 520, easing: 'cubic-bezier(.2,.8,.2,1)' }); };
      ilusEl.src = src;
      if (CON_VIDEO.has(k) && window.CN && CN.bucles) CN.bucles(caja);
    };
    const pintarFams = () => {
      sec.dataset.para = G;
      $$('[data-g]', paraEl).forEach(b => b.setAttribute('aria-pressed', b.dataset.g === G));
      // v18 (17/12, el dueño): una tarjeta por temática (ilustración y nombre), sin la lista de nombres amontonada
      famsEl.innerHTML = famsDe(G).map(f => { const k = ilusFam(f); return `<button type="button" class="paq-card" data-fam="${f.id}" aria-pressed="false"><span class="paq-card-img ti-foto"><img src="${ILUS(k)}" alt="" loading="lazy" width="1000" height="667"></span><b>${esc(nomFam(f, G))}</b></button>`; }).join('');
      if (window.CN && CN.bucles) CN.bucles(famsEl);
    };
    // 18/12 (el dueño: "que no puedas escribir, sino que ahí ya te salga Toy Story, Peter Pan, Shrek"): el personaje se
    // elige de una lista con su ícono; el paquete es el mismo, solo cambian los colores y la decoración
    const EMB = id => (window.CN_EMBLEMAS || {})[id] || '';
    const limpio = n => n.replace(/ \(.*\)$/, '');
    const pintarPj = () => {
      const f = P.fam, l = subsDe(f, G).filter(x => !x.todo), hay = !!f.personajes;
      pjEl.hidden = !hay; if (!hay) return;
      const equipo = f.id === 'futbol', otro = subsDe(f, G).find(x => x.todo);
      $('[data-paq-pj-tit]', pjEl).textContent = equipo ? 'Elige tu equipo favorito' : 'Elige tu personaje';
      const op = (x, n) => `<li role="option" data-id="${x.id}" aria-selected="${x === P && (PJ || x.todo)}" tabindex="-1">${EMB(x.id) ? `<i class="paq-pj-ic">${EMB(x.id)}</i>` : '<i class="paq-pj-ic paq-pj-ic-vacio"></i>'}<span>${esc(n)}</span></li>`;
      pjLista.innerHTML = l.map(x => op(x, limpio(x.n))).join('') + (otro ? op(otro, equipo ? 'Otro equipo: lo conversamos' : 'Otro: lo conversamos por WhatsApp') : '');
      const elegido = PJ || P.todo ? P : null;
      pjBtn.innerHTML = elegido
        ? `${EMB(elegido.id) ? `<i class="paq-pj-ic">${EMB(elegido.id)}</i>` : ''}<span>${esc(elegido.todo ? 'Otro: lo conversamos' : limpio(elegido.n))}</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>`
        : `<span class="paq-pj-ph">${equipo ? 'Elige un equipo' : 'Elige uno'}</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>`;
    };
    const menuPj = abre => {
      pjLista.hidden = !abre; pjBtn.setAttribute('aria-expanded', abre);
      if (abre) { const o = $('[aria-selected="true"]', pjLista) || $('[role="option"]', pjLista); if (o) { o.focus({ preventScroll: true }); o.scrollIntoView({ block: 'nearest' }); } }
    };
    const elegirPj = id => {
      const x = PAQ.find(y => y.id === id); if (!x) return;
      P = x; PJ = x.todo ? '' : limpio(x.n); menuPj(false); pjBtn.focus({ preventScroll: true }); mostrar();
    };
    const pintarSel = () => {
      $$('[data-fam]', famsEl).forEach(b => b.setAttribute('aria-pressed', b.dataset.fam === P.fam.id));
      $$('[data-t]', tallasEl).forEach(b => b.setAttribute('aria-pressed', b.dataset.t === T));
    };
    pintarFams(); abrir(conP);
    const mostrar = () => {
      pintarSel(); pintarPj();
      const E = conTalla(P, T), plan = PLAN_ZONAS.armar(E), pal = PLAN_FIESTA.paleta(E);
      E.pj = PJ; E.famN = nomFam(P.fam, G); if (P.todo) { E.otro = PJ; E.tema = `${E.famN}: ${PJ || 'otro a pedido'}`; }
      window.CN_PAQUETE = { E, plan, pal };
      ponerIlus(ilusDe(P, PJ));
      document.dispatchEvent(new CustomEvent('cn:paquete', { detail: window.CN_PAQUETE }));
      const info = $('[data-paq-info]', raiz);
      info.classList.add('cambia');
      setTimeout(() => {
        $('[data-paq-fam-n]', raiz).textContent = 'Paquete';
        $('[data-paq-tit]', raiz).textContent = E.famN;
        const titPlano = $('.paq-plano .paq-incluye-tit', raiz); if (titPlano) titPlano.textContent = P.fam.evento ? 'Así se vería el evento' : 'Así se vería la fiesta';
        $('[data-paq-datos]', raiz).textContent = `Para unas ${T} personas · ${datos(E)}`;
        $('[data-paq-pal]', raiz).innerHTML = pal.map(c => `<i style="background:${c}"></i>`).join('');
        const pj = $('[data-paq-personajes]', raiz), m = P.fam.mat;
        pj.hidden = !m; pj.textContent = !m ? '' : `Juego estrella: ${m.juego.charAt(0).toLowerCase() + m.juego.slice(1)}.`;
        $('[data-paq-incluye]', raiz).innerHTML = incluye(P, E).map(x => `<li${x.foto ? '' : ' class="sin-foto"'}>${x.foto ? `<img src="${FOTO(x.foto)}" alt="" loading="lazy" width="200" height="200">` : '<i aria-hidden="true"></i>'}<div><b>${esc(x.tit)}</b><span>${esc(x.txt)}</span></div></li>`).join('');
        $('[data-paq-wa]', raiz).href = wa(mensaje(P, E, null, [`• Incluye: ${incluye(P, E).map(x => x.tit.toLowerCase()).join(', ')}`]));
        $('[data-paq-personalizar]', raiz).href = `personalizar.html?p=${P.id}&t=${T}&g=${G}${PJ ? '&pj=' + encodeURIComponent(PJ) : ''}`;
        info.classList.remove('cambia');
      }, 160);
    };
    paraEl.addEventListener('click', e => { const b = e.target.closest('[data-g]'); if (!b || b.dataset.g === G) return; G = b.dataset.g; P = primero(G); PJ = ''; pintarFams(); abrir(false); mostrar(); });
    $('[data-paq-volver]', raiz).addEventListener('click', () => abrir(false, true));
    // 18/12 (el dueño: "que no se abra en grande la ilustración... que se abra con una bonita transición hacia lo 3D"):
    // la ilustración de la tarjeta viaja a su lugar en el paquete y luego sube la vista 3D
    const planoEl = $('.paq-plano', raiz);
    const entra3D = () => { if (!planoEl) return; planoEl.classList.remove('entra'); void planoEl.offsetWidth; planoEl.classList.add('entra'); };
    const suave = !matchMedia('(prefers-reduced-motion: reduce)').matches && !!document.startViewTransition;
    famsEl.addEventListener('click', e => {
      const b = e.target.closest('[data-fam]'); if (!b) return;
      const cambiar = () => { P = primero(G, FAM.find(f => f.id === b.dataset.fam)); PJ = ''; mostrar(); abrir(true); entra3D(); };
      const irArriba = () => abiertoEl.scrollIntoView({ behavior: suave ? 'smooth' : 'auto', block: 'start' });
      if (!suave) { cambiar(); irArriba(); return; }
      const im = $('img', b); if (im) im.style.viewTransitionName = 'paq-ilus';
      ilusEl.parentElement.style.viewTransitionName = 'none';
      const vt = document.startViewTransition(async () => {
        if (im) im.style.viewTransitionName = '';
        ilusEl.parentElement.style.viewTransitionName = 'paq-ilus';
        cambiar();
        try { await Promise.race([ilusEl.decode(), new Promise(r => setTimeout(r, 400))]); } catch (_) {}
      });
      vt.finished.finally(() => { ilusEl.parentElement.style.viewTransitionName = ''; irArriba(); });
    });
    tallasEl.addEventListener('click', e => { const b = e.target.closest('[data-t]'); if (!b) return; T = b.dataset.t; mostrar(); });
    pjBtn.addEventListener('click', () => menuPj(pjLista.hidden));
    pjLista.addEventListener('click', e => { const o = e.target.closest('[role="option"]'); if (o) elegirPj(o.dataset.id); });
    pjLista.addEventListener('keydown', e => {
      const ops = $$('[role="option"]', pjLista), i = ops.indexOf(document.activeElement);
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); const o = ops[Math.max(0, Math.min(ops.length - 1, i + (e.key === 'ArrowDown' ? 1 : -1)))]; if (o) o.focus(); }
      else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (ops[i]) elegirPj(ops[i].dataset.id); }
      else if (e.key === 'Escape' || e.key === 'Tab') { menuPj(false); if (e.key === 'Escape') pjBtn.focus(); }
    });
    document.addEventListener('click', e => { if (!pjLista.hidden && !e.target.closest('.paq-pj-sel')) menuPj(false); });
    mostrar();
  }

  /* ---------- Personalizar (personalizar.html), v12 (17/12): por pasos, como fichas ----------
     El dueño: "una pregunta por pantalla: primero el toldo, después la siguiente; al final se ven todas las opciones juntas
     para moverlas en el plano". Cada ficha cambia el paquete en la vista 3D al instante; en las fichas de juegos, show,
     carritos y comida se agrega o se quita lo que sea. En la última, cada pieza se arrastra sobre el plano. */
  const est = $('#estudio');
  // en celular la página pide abrirse en la computadora (personalizar.html no carga la vista 3D): aquí no hay nada que armar
  if (!est || matchMedia('(max-width: 860px)').matches) return;
  const P = buscar(q.get('p')) || PAQ[0];
  const escena = $('.est-escena .vista3d', est);
  let E = conTalla(P, MAX[q.get('t')] ? q.get('t') : P.talla), plan = null, pal = null, elegido = null, paso = 0;
  E.custom.mover = {}; E.pj = (q.get('pj') || '').trim().slice(0, 60); E.famN = nomFam(P.fam, q.get('g') || P.para);
  if (P.todo) { E.otro = E.pj; E.tema = `${E.famN}: ${E.pj || 'otro a pedido'}`; }
  const BASE = JSON.parse(JSON.stringify(E.sel));
  const nombreTipo = t => ({ mesaBaja: 'Mesas de los chicos', mesaA: 'Mesas de los papás', banca: 'Bancas para las nanas', mesatorta: 'Mesa de la torta', pista: 'Pista', toldo: 'Toldo', entrada: 'Entrada', escenario: 'Escenario del show', telon: 'Telón' }[t]);
  // v15 (17/12, el dueño): sin cotización estimada en la web; el precio se da por WhatsApp, conversando con la familia
  const cat = id => (K.categorias.find(c => c.id === id) || { items: [] }).items;
  // v15 (17/12, el dueño): no se limita por edad; se ve todo el catálogo
  const lista3 = (ids, fuera = []) => ids.flatMap(c => cat(c)).filter(it => !fuera.includes(it.id));
  // lo que se agrega o se quita: [clave, nombre]; la clave es "id" o "id:tipo" (inflables y carritos)
  const conTipos = (id, tipos) => tipos.map(t => [id + ':' + t, t]);
  const PASOS = [
    { id: 'toldo', corto: 'Toldo', tit: '¿Qué <em>toldo</em> quieren?', txt: 'Es el techo de la fiesta: da sombra a la pista y a los papás, y se viste con los colores de la temática.', tipo: 'toldo', ver: () => true },
    { id: 'pista', corto: 'Pista', tit: '¿Qué forma tiene la <em>pista</em>?', txt: 'El centro de todo: aquí se baila, se juega y llega el show. Su tamaño crece con el número de niños.', tipo: 'pista', ver: () => plan.pista },
    { id: 'escenario', corto: 'Escenario', tit: '¿Cómo quieren el <em>escenario</em>?', txt: 'Aquí llega el show: con el telón de la temática detrás, una tarima sencilla o sin escenario.', tipo: 'escenario', ver: () => plan.objetos.some(o => o.tipo === 'escenario') || ((E.custom.escenario || {}).var === 'sin') },
    { id: 'mesatorta', corto: 'Torta', tit: '¿Cómo es la <em>mesa de la torta</em>?', txt: 'El rincón de las fotos. Escriban el saludo y lo ponemos sobre la mesa.', tipo: 'mesatorta', ver: () => plan.objetos.some(o => o.tipo === 'mesatorta') },
    { id: 'entrada', corto: 'Entrada', tit: '¿Cómo los reciben en la <em>entrada</em>?', txt: 'La primera foto de la fiesta: así reciben a cada invitado.', tipo: 'entrada', ver: () => true },
    { id: 'mesaBaja', corto: 'Mesas', tit: '¿Dónde se sientan <em>los chicos</em>?', txt: 'Entre juego y juego nunca se sientan todos a la vez: ponemos asientos para la mitad de los niños.', tipo: 'mesaBaja', ver: () => plan.objetos.some(o => o.tipo === 'mesaBaja') },
    { id: 'juegos', corto: 'Juegos', tit: '¿Qué <em>juegos</em> quieren?', txt: 'Toquen para sumar o quitar. Ya vienen marcados los del paquete.', items: () => [...conTipos('inflable', (window.CN_INFLABLES || []).map(x => x.tipo)).map(([k, t]) => [k, (((window.CN_INFLABLES || []).find(x => x.tipo === t) || {}).n || 'Inflable ' + t.toLowerCase())]), ...lista3(['juegos'], ['inflable']).map(it => [it.id, it.n])] },
    { id: 'show', corto: 'Show', tit: '¿Qué <em>show</em> y animación?', txt: 'El momento en que todos miran al centro. Elijan uno o varios.', items: () => lista3(['show', 'disfraces']).map(it => [it.id, it.n]) },
    { id: 'carritos', corto: 'Carritos', tit: '¿Quieren <em>carritos</em> de antojos?', txt: 'Son opcionales: elijan los que se les antojen, o ninguno.', items: () => conTipos('carritos', K.item('carritos').tipos) },
    { id: 'catering', corto: 'Comida', tit: '¿Qué <em>comida</em> y bebidas?', txt: 'Marquen lo que les provoca; el menú final lo cerramos juntos.', items: () => lista3(['comida', 'dulces'], ['carritos']).map(it => [it.id, it.n]) },
    { id: 'colores', corto: 'Colores', tit: '¿De qué <em>colores</em>?', txt: 'La temática ya trae su paleta. Si prefieren otro tono, aquí lo cambian.', estilos: true },
    { id: 'plan', corto: 'Tu plan', tit: 'Tu plan, <em>todo junto</em>', txt: 'Arrastren cualquier pieza para moverla. Tóquenla para cambiarla.', final: true },
  ];
  const tiene = k => { const [id, t] = k.split(':'); return t ? Array.isArray(E.sel[id]) && E.sel[id].includes(t) : !!E.sel[id]; };
  const alternar = k => {
    const [id, t] = k.split(':');
    if (t) { const l = Array.isArray(E.sel[id]) ? E.sel[id].slice() : []; const i = l.indexOf(t); if (i < 0) l.push(t); else l.splice(i, 1); if (l.length) E.sel[id] = l; else delete E.sel[id]; }
    else if (E.sel[id]) delete E.sel[id]; else E.sel[id] = true;
  };
  // lo que cambió respecto al paquete, para el mensaje de WhatsApp
  const cambios = () => {
    const claves = sel => Object.entries(sel).flatMap(([id, v]) => !v ? [] : Array.isArray(v) ? v.map(t => id + ':' + t) : [id]);
    const antes = new Set(claves(BASE)), ahora = new Set(claves(E.sel));
    const nom = k => { const [id, t] = k.split(':'); return !t ? (K.item(id) || { n: id }).n : id === 'inflable' ? (((window.CN_INFLABLES || []).find(x => x.tipo === t) || {}).n || 'Inflable ' + t.toLowerCase()) : id === 'carritos' ? 'carrito de ' + t.toLowerCase() : t; };
    const mas = [...ahora].filter(k => !antes.has(k)).map(nom), menos = [...antes].filter(k => !ahora.has(k)).map(nom);
    return [mas.length ? `• Agregar: ${mas.join(', ')}` : '', menos.length ? `• Quitar: ${menos.join(', ')}` : ''].filter(Boolean);
  };
  function emitir() {
    plan = PLAN_ZONAS.armar(E); pal = PLAN_FIESTA.paleta(E);
    // las piezas que la familia movió en el plano se quedan donde las dejó
    plan.objetos.forEach(o => { const m = E.custom.mover[o.key]; if (m) { o.x = m[0]; o.z = m[1]; } });
    window.CN_ESTUDIO = { E, plan, pal };
    document.dispatchEvent(new CustomEvent('cn:estudio', { detail: window.CN_ESTUDIO }));
    const movidas = Object.keys(E.custom.mover).length;
    $('[data-est-wa]', est).href = wa(mensaje(P, E, plan, [...cambios(), movidas ? `• Moví ${movidas} ${movidas === 1 ? 'pieza' : 'piezas'} en el plano` : '', `• Incluye: ${incluye(P, E).map(x => x.tit.toLowerCase()).join(', ')}`].filter(Boolean)));
    // v13: la vista previa recuerda al personaje con sus colores y un emblema; se explica una vez, sin prometer el logo
    const nota = $('[data-est-nota]', est);
    if (nota) { const quien = P.fam.personajes ? E.pj : ''; nota.hidden = !quien; if (quien) nota.textContent = `La vista previa de ${quien} usa sus colores y un emblema que lo recuerda. En la fiesta, la decoración va con el personaje.`; }
    try { localStorage.setItem('cn-fiesta-v1', JSON.stringify({ ...E, tamano: '' })); } catch (e) { /* sin almacenamiento */ }
  }
  const visibles = () => PASOS.filter(p => p.ver ? p.ver() : true);
  function objeto() { if (!elegido) return null; const l = plan.objetos.filter(o => o.tipo === elegido.tipo); return l[Math.min(elegido.i, l.length - 1)] || null; }
  function marcar() {
    const o = objeto(), mini = $('[data-ficha-mini]', est);
    escena.dispatchEvent(new CustomEvent('cn:marcar', { detail: o ? o.key : null }));
    mini.hidden = !o;
    if (!o) return;
    const grande = o.tipo === 'toldo', w = grande ? Math.min(o.w, 7.2) : o.w, d = grande ? Math.min(o.d, 5.6) : o.d;
    window.CN_PIEZA = { E: { lugar: '' }, pal, plan: { W: w + 1.6, H: d + 1.6, objetos: [{ ...o, w, d, x: 0, z: 0, key: 'p:' + o.key }], globales: {} } };
    document.dispatchEvent(new CustomEvent('cn:pieza', { detail: window.CN_PIEZA }));
  }
  const defecto = campo => campo === 'entrada' ? ['¡Bienvenidos!', E.nombreNino ? 'a la fiesta de ' + E.nombreNino : ''] : E.evento === 'cumple' ? ['Feliz cumpleaños', E.nombreNino || ''] : [E.tema || ''];
  const opsEl = $('[data-ficha-ops]', est), txtEl = $('[data-pieza-texto]', est), piezasEl = $('[data-est-piezas]', est);
  // las opciones de una pieza (en su ficha o, en la última, la pieza tocada)
  function pintarOps(tipo) {
    const op = OPC[tipo];
    if (!op) { opsEl.innerHTML = ''; txtEl.hidden = true; return; }
    const v = actual(E, op, plan);
    opsEl.innerHTML = op.ops.map(([k, n]) => `<button type="button" class="est-op${k === 'sin' ? ' es-sin' : ''}" data-op="${k}" aria-pressed="${k === v}">${esc(n)}</button>`).join('');
    txtEl.hidden = !(op.texto && op.texto(v));
    if (!txtEl.hidden) { const l = (E.custom[op.campo] || {}).lineas || defecto(op.campo); $$('input', txtEl).forEach((inp, i) => { inp.value = l[i] || ''; }); }
  }
  function ficha() {
    const pasos = visibles(); paso = Math.max(0, Math.min(paso, pasos.length - 1));
    const p = pasos[paso], ult = paso === pasos.length - 1;
    est.dataset.paso = p.id;
    // 22/12 (el dueño): un paso a la vez, empezando por el toldo; en vez de la fila de números, una barra de avance
    $('[data-est-pasos]', est).innerHTML = `<li class="est-barra" aria-hidden="true"><i style="width:${((paso + 1) / pasos.length * 100).toFixed(1)}%"></i></li>`;
    const fi = $('.est-ficha', est); if (fi.dataset.paso !== p.id) { fi.dataset.paso = p.id; fi.classList.remove('entra'); void fi.offsetWidth; fi.classList.add('entra'); }
    $('[data-ficha-num]', est).textContent = ult ? `Último paso` : `Paso ${paso + 1} de ${pasos.length}`;
    $('[data-ficha-tit]', est).innerHTML = p.tit;
    $('[data-ficha-txt]', est).textContent = p.txt;
    $('[data-est-atras]', est).hidden = paso === 0;
    $('[data-est-sig]', est).hidden = ult;
    $('[data-est-sig] span', est).textContent = paso === pasos.length - 2 ? 'Ver mi plan' : 'Siguiente';
    piezasEl.hidden = !p.final; $('[data-est-reordenar]', est).hidden = !p.final || !Object.keys(E.custom.mover).length;
    escena.dispatchEvent(new CustomEvent('cn:modo', { detail: { mover: !!p.final } }));
    opsEl.classList.toggle('es-lista', !!(p.items || p.estilos));
    if (p.tipo) { elegido = { tipo: p.tipo, i: 0 }; pintarOps(p.tipo); }
    else if (p.items) { elegido = null; txtEl.hidden = true; opsEl.innerHTML = p.items().map(([k, n]) => `<button type="button" class="est-tog" data-tog="${esc(k)}" aria-pressed="${tiene(k)}">${esc(n)}</button>`).join(''); }
    else if (p.estilos) { elegido = null; txtEl.hidden = true; opsEl.innerHTML = ESTILOS.map(([k, n]) => `<button type="button" class="est-op" data-estilo="${k}" aria-pressed="${k === E.estilo}">${n}</button>`).join(''); }
    else { piezas(); if (elegido) pintarOps(elegido.tipo); else { opsEl.innerHTML = ''; txtEl.hidden = true; } }
    marcar();
  }
  function piezas() {
    const vistos = new Map();
    plan.objetos.forEach(o => { if (!vistos.has(o.tipo)) vistos.set(o.tipo, o); });
    const orden = [...vistos.keys()].sort((a, b) => (OPC[b] ? 1 : 0) - (OPC[a] ? 1 : 0));
    piezasEl.innerHTML = orden.filter(t => t !== 'guirnaldas').map(t => { const o = vistos.get(t), n = nombreTipo(t) || o.nombre; return `<button type="button" class="est-ch${OPC[t] ? ' es-op' : ''}" data-tipo="${esc(t)}" aria-pressed="${!!elegido && elegido.tipo === t}">${esc(n)}</button>`; }).join('');
  }
  const confeti = b => { if (window.CNConfeti && !matchMedia('(prefers-reduced-motion: reduce)').matches) { const r = b.getBoundingClientRect(); CNConfeti.lanzar(r.left + r.width / 2, r.top, { n: 14, fuerza: .4 }); } };
  opsEl.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.op && elegido) {
      const op = OPC[elegido.tipo], v = b.dataset.op;
      if (op.campo === 'toldo') { if (v === 'sin') delete E.sel.toldo; else { E.sel.toldo = true; E.custom.toldo = { var: v }; } }
      else {
        E.custom[op.campo] = { ...(E.custom[op.campo] || {}), [op.clave]: v };
        if ((op.campo === 'mesatorta' || op.campo === 'entrada') && v !== 'sin') E.custom[op.campo].lineas = E.custom[op.campo].lineas || defecto(op.campo);
      }
      emitir(); if (est.dataset.paso === 'plan') { piezas(); pintarOps(elegido.tipo); marcar(); } else ficha();
    } else if (b.dataset.tog) { alternar(b.dataset.tog); b.setAttribute('aria-pressed', tiene(b.dataset.tog)); emitir(); }
    else if (b.dataset.estilo !== undefined) { E.estilo = b.dataset.estilo; $$('[data-estilo]', opsEl).forEach(x => x.setAttribute('aria-pressed', x === b)); emitir(); }
    else return;
    if (b.getAttribute('aria-pressed') === 'true') confeti(b);
  });
  let tTexto = 0;
  txtEl.addEventListener('input', () => {
    clearTimeout(tTexto);
    tTexto = setTimeout(() => { if (!elegido) return; const op = OPC[elegido.tipo]; E.custom[op.campo] = { ...(E.custom[op.campo] || {}), lineas: $$('input', txtEl).map(i => i.value.trim().slice(0, 28)) }; emitir(); elegido = { ...elegido }; marcar(); }, 450);
  });
  piezasEl.addEventListener('click', e => { const b = e.target.closest('[data-tipo]'); if (!b) return; elegido = { tipo: b.dataset.tipo, i: 0 }; piezas(); pintarOps(elegido.tipo); marcar(); });
  escena.addEventListener('cn:elegir', e => {
    if (!e.detail) return;
    const l = plan.objetos.filter(o => o.tipo === e.detail.tipo), i = Math.max(0, l.findIndex(o => o.key === e.detail.key));
    if (est.dataset.paso !== 'plan') { const k = visibles().findIndex(p => p.tipo === e.detail.tipo); if (k < 0) { paso = visibles().length - 1; } else paso = k; }
    elegido = { tipo: e.detail.tipo, i }; ficha();
    if (est.dataset.paso === 'plan') { elegido = { tipo: e.detail.tipo, i }; piezas(); pintarOps(elegido.tipo); marcar(); }
  });
  escena.addEventListener('cn:movido', e => { E.custom.mover[e.detail.key] = [e.detail.x, e.detail.z]; emitir(); $('[data-est-reordenar]', est).hidden = false; });
  $('[data-est-reordenar]', est).addEventListener('click', e => { E.custom.mover = {}; e.currentTarget.hidden = true; emitir(); });
  $('[data-est-pasos]', est).addEventListener('click', e => { const b = e.target.closest('[data-ir]'); if (!b) return; paso = +b.dataset.ir; elegido = null; ficha(); });
  $('[data-est-sig]', est).addEventListener('click', () => { paso++; elegido = null; ficha(); $('.est-ficha', est).scrollTop = 0; });
  $('[data-est-atras]', est).addEventListener('click', () => { paso--; elegido = null; ficha(); });
  $$('[data-est-mas]', est).forEach(b => b.addEventListener('click', () => { const inp = $(`[data-est-num="${b.dataset.estMas}"]`, est); inp.value = Math.round(((+inp.value || 0) + +b.dataset.d) / 5) * 5; inp.dispatchEvent(new Event('change')); }));
  $$('[data-est-num]', est).forEach(inp => inp.addEventListener('change', () => { const k = inp.dataset.estNum, v = Math.max(k === 'ninos' ? 5 : 0, Math.min(200, Math.round(+inp.value || 0))); inp.value = v; E[k] = v; E.custom.mover = {}; emitir(); ficha(); }));

  $('[data-est-fam]', est).textContent = E.famN;
  $('[data-est-tit]', est).textContent = E.pj || E.famN;
  $$('[data-est-num]', est).forEach(inp => { inp.value = E[inp.dataset.estNum]; });
  $('[data-est-volver]', est).href = `paquetes.html?p=${P.id}&t=${E.talla}`;
  document.title = `Personalizar ${E.famN}${E.pj ? ' · ' + E.pj : ''} · Casa Nube`;
  emitir(); ficha();
})();
