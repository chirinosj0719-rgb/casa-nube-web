/* Casa Nube · Catálogo de todo lo que puede tener una fiesta (sin precios).
   Fuente: los tipos de servicio de las fiestas infantiles en Lima.
   Lo usan "Arma tu fiesta" (cotiza.html) y la vista previa 3D (vista3d.js).
   item: { id, n: nombre, o: objeto 3D (opcional), tipos: [...] (opcional, se eligen varios), e: [edad mínima, edad máxima] (opcional) }
   La edad filtra lo que se muestra en el armador cuando es un cumpleaños y ya se eligió la edad (se puede ver todo). */
(function () {
  const CATALOGO = {
    eventos: [
      { id: 'cumple', n: 'Cumpleaños' },
      { id: 'baby', n: 'Baby shower' },
      { id: 'revelacion', n: 'Revelación de género' },
      { id: 'bautizo', n: 'Bautizo' },
      { id: 'comunion', n: 'Primera comunión' },
      { id: 'otra', n: 'Otra celebración' },
    ],
    lugares: [
      { id: 'casa', n: 'En casa', piso: 'casa' },
      { id: 'jardin', n: 'Jardín o terraza', piso: 'pasto' },
      { id: 'local', n: 'Local de eventos', piso: 'local' },
      { id: 'club', n: 'Club o casa de campo', piso: 'pasto' },
      { id: 'propongan', n: 'Aún no tenemos', piso: 'neutro' },
    ],
    // Tamaño del espacio que indica la familia (m²): la vista previa se adapta a lo elegido y avisa si queda chico.
    tamanos: [
      { id: 'chico', n: 'Pequeño', d: 'hasta 60 m²', max: 60 },
      { id: 'mediano', n: 'Mediano', d: '60 a 150 m²', max: 150 },
      { id: 'grande', n: 'Grande', d: '150 a 300 m²', max: 300 },
      { id: 'muy', n: 'Muy grande', d: 'más de 300 m²', max: 1e9 },
      { id: 'nose', n: 'No sabemos', d: 'lo vemos en la visita' },
    ],
    estilos: ['Colorida', 'Pastel', 'Elegante', 'Natural', 'Minimalista'],
    categorias: [
      { id: 'show', n: 'Show y animación', frase: 'Para que nadie se quede sentado.', items: [
        { id: 'mago', n: 'Mago', o: 'mago', e: [3, 14] },
        { id: 'payaso', n: 'Payaso', o: 'payaso', e: [2, 8] },
        { id: 'animadoras', n: 'Animadoras', o: 'animadora', e: [3, 14] },
        { id: 'horaloca', n: 'Hora loca', o: 'horaloca', e: [3, 14] },
        { id: 'robotled', n: 'Robot LED en la hora loca', o: 'robot', e: [5, 14] },
        { id: 'concursos', n: 'Concursos con premios', o: 'concursos', e: [4, 14] },
        { id: 'freestyle', n: 'Show de fútbol freestyle', o: 'figura', e: [5, 14] },
        { id: 'showprincesas', n: 'Show de princesas', o: 'princesa', e: [2, 9] },
        { id: 'titeres', n: 'Títeres', o: 'titeres', e: [1, 6] },
        { id: 'ventrilocuo', n: 'Ventrílocuo', o: 'figura', e: [3, 9] },
        { id: 'cuentos', n: 'Cuentacuentos', o: 'figura', e: [2, 7] },
        { id: 'burbujas', n: 'Show de burbujas gigantes', o: 'burbujas', e: [1, 9] },
        { id: 'ciencia', n: 'Show de ciencia', o: 'ciencia', e: [5, 14] },
        { id: 'globoflexia', n: 'Globoflexia', o: 'globoflexia', e: [2, 10] },
        { id: 'mimos', n: 'Mimos', o: 'figura', e: [3, 10] },
        { id: 'pintacaritas', n: 'Pintacaritas', o: 'pintacaritas', e: [2, 10] },
        { id: 'glitter', n: 'Glitter bar', o: 'pintacaritas', e: [5, 14] },
        { id: 'granja', n: 'Mini granja', o: 'granja', e: [1, 8] },
        { id: 'comediante', n: 'Animador para adultos', o: 'figura' },
      ] },
      { id: 'disfraces', n: 'Disfraces y personajes', frase: 'Que la temática llegue en persona.', items: [
        { id: 'munecos', n: 'Muñecos de la temática', o: 'muneco' },
        { id: 'princesas', n: 'Princesas y príncipes', o: 'princesa', e: [2, 9] },
        { id: 'heroesvivo', n: 'Superhéroes en vivo', o: 'heroe', e: [3, 10] },
        { id: 'disfrazcumple', n: 'Disfraz para el cumpleañero' },
        { id: 'disfracesinv', n: 'Disfraces para los invitados' },
        { id: 'accesorios', n: 'Accesorios: capas, coronas, sombreros' },
        { id: 'figuras', n: 'Figuras grandes de la temática', o: 'figuraGrande' },
      ] },
      { id: 'juegos', n: 'Inflables y juegos', frase: 'Saltar, correr, competir.', items: [
        // los tipos salen de inflables.js (la lista que edita el dueño)
        { id: 'inflable', n: 'Inflables', o: 'inflable', tipos: (window.CN_INFLABLES || []).map(x => x.tipo) },
        { id: 'futbol', n: 'Fútbol (cancha, arcos y árbitro)', o: 'cancha', tipos: ['Partido', 'Clínica con profesores', 'Penales y retos'], e: [4, 14] },
        { id: 'cama', n: 'Cama elástica', o: 'cama', e: [3, 14] },
        { id: 'softplay', n: 'Soft play y piscina de pelotas', o: 'softplay', e: [1, 4] },
        { id: 'bebes', n: 'Juegos para bebés', o: 'bebes', e: [1, 3] },
        { id: 'mecanicos', n: 'Juegos mecánicos', o: 'mecanico', tipos: ['Carrusel', 'Mini tren', 'Avioncitos'], e: [1, 8] },
        { id: 'circuitoautos', n: 'Circuito de carritos eléctricos', o: 'circuitoautos', e: [3, 9] },
        { id: 'autos', n: 'Carritos chocones', o: 'autos', e: [5, 14] },
        { id: 'toro', n: 'Toro mecánico', o: 'toro', e: [6, 14] },
        { id: 'circuito', n: 'Circuitos y gymkanas', o: 'circuito', e: [4, 14] },
        { id: 'tesoro', n: 'Búsqueda del tesoro', o: 'tesoro', e: [4, 14] },
        { id: 'tradicionales', n: 'Juegos tradicionales: sacos, soga y más', o: 'tradicionales', e: [4, 14] },
        { id: 'talleres', n: 'Talleres', o: 'talleres', tipos: ['Slime', 'Pintura', 'Decorar cupcakes', 'Manualidades'], e: [3, 14] },
        { id: 'futbolburbuja', n: 'Fútbol burbuja', o: 'futbolburbuja', e: [8, 14] },
        { id: 'paintball', n: 'Paintball infantil', o: 'paintball', e: [8, 14] },
        { id: 'arqueria', n: 'Arquería con flechas de espuma', o: 'arqueria', e: [7, 14] },
        { id: 'lasertag', n: 'Laser tag', o: 'lasertag', e: [7, 14] },
        { id: 'feria', n: 'Juegos de feria: tiro al sapo, pesca, fulbito', o: 'feria', e: [3, 14] },
        { id: 'gamer', n: 'Zona gamer', o: 'gamer', e: [6, 14] },
        { id: 'camiongamer', n: 'Camión gamer', o: 'camion', e: [6, 14] },
        { id: 'vr', n: 'Realidad virtual', o: 'vr', e: [7, 14] },
        { id: 'karaoke', n: 'Karaoke', o: 'karaoke', e: [5, 14] },
      ] },
      { id: 'deco', n: 'Decoración', frase: 'El mundo de la temática, de verdad.', items: [
        { id: 'decotematica', n: 'Decoración temática completa', o: 'decotematica' },
        { id: 'arco', n: 'Arco de globos', o: 'arco' },
        { id: 'helio', n: 'Globos con helio', o: 'helio' },
        { id: 'photocall', n: 'Photocall', o: 'photocall' },
        { id: 'mesatorta', n: 'Mesa de torta decorada', o: 'mesatorta' },
        { id: 'centros', n: 'Centros de mesa', o: 'centros' },
        { id: 'neon', n: 'Letrero de neón con su nombre', o: 'neon' },
        { id: 'gigantografia', n: 'Gigantografías', o: 'gigantografia' },
        { id: 'lucesdeco', n: 'Guirnaldas de luces', o: 'guirnaldas' },
        { id: 'toldo', n: 'Toldo', o: 'toldo' },
        { id: 'pinata', n: 'Piñata', o: 'pinata' },
        { id: 'trono', n: 'Silla trono para el cumpleañero', o: 'trono' },
        { id: 'topper', n: 'Cake topper' },
      ] },
      { id: 'comida', n: 'Catering salado', frase: 'Lo que se te antoje, nosotros lo conseguimos.', libre: '¿Algo que no puede faltar?', items: [
        // v12 (17/12): las opciones de catering de MATERIAL/2 Catálogo de servicios
        { id: 'bocaditos', n: 'Bocaditos salados: empanaditas, enrollados, tequeños y mini pizzas', o: 'bocaditos' },
        { id: 'bocadulces', n: 'Bocaditos dulces: alfajores, trufas, pie de limón y cupcakes', o: 'mesadulces' },
        { id: 'sanguches', n: 'Sanguchitos y triples', o: 'estacion' },
        { id: 'tequenos', n: 'Tequeños y empanaditas', o: 'bocaditos' },
        { id: 'menuinfantil', n: 'Menú infantil servido en la mesa', o: 'menuinfantil', e: [2, 14] },
        { id: 'cajita', n: 'Menú infantil en cajita', o: 'estacion', e: [2, 14] },
        { id: 'hotdogs', n: 'Hot dogs', o: 'estacion' },
        { id: 'hamburguesas', n: 'Hamburguesas', o: 'estacion' },
        { id: 'pizzas', n: 'Pizzas', o: 'estacion' },
        { id: 'salchipapas', n: 'Salchipapas', o: 'estacion' },
        { id: 'nuggets', n: 'Nuggets con papitas', o: 'estacion' },
        { id: 'pollo', n: 'Pollo a la brasa', o: 'estacion' },
        { id: 'polloadultos', n: 'Pollo a la brasa o parrilla para adultos', o: 'buffet' },
        { id: 'anticuchos', n: 'Anticuchos', o: 'estacion' },
        { id: 'parrilla', n: 'Parrilla', o: 'parrilla' },
        { id: 'comidaadultos', n: 'Buffet para los adultos', o: 'buffet' },
        { id: 'bebidas', n: 'Bebidas: gaseosas, chicha morada, limonada y agua', o: 'bebidas' },
        { id: 'barra', n: 'Barra de cócteles para adultos', o: 'barra' },
        { id: 'mozos', n: 'Mozos' },
      ] },
      { id: 'dulces', n: 'Catering dulce y carritos', frase: 'Torta, dulces y antojos: si se puede conseguir, lo conseguimos.', items: [
        { id: 'torta', n: 'Torta temática', o: 'torta' },
        { id: 'mesadulces', n: 'Mesa de dulces temática', o: 'mesadulces' },
        { id: 'carritos', n: 'Carritos de antojos', o: 'carrito', tipos: ['Canchita', 'Algodón de azúcar', 'Raspadilla', 'Helados', 'Churros', 'Waffles o crepes', 'Mini donuts'] },
        { id: 'cupcakes', n: 'Cupcakes decorados', o: 'mesadulces' },
        { id: 'galletas', n: 'Galletas decoradas', o: 'mesadulces' },
        { id: 'galletasrellenas', n: 'Galletas rellenas', o: 'mesadulces' },
        { id: 'alfajores', n: 'Alfajores', o: 'mesadulces' },
        { id: 'chocolates', n: 'Chocolates y wafers', o: 'mesadulces' },
        { id: 'gomitas', n: 'Gomitas, masmelos y caramelos', o: 'mesadulces' },
        { id: 'fruta', n: 'Brochetas de fruta', o: 'mesadulces' },
        { id: 'postres', n: 'Gelatinas y postres en vasitos', o: 'mesadulces' },
        { id: 'fuente', n: 'Fuente de chocolate', o: 'fuente' },
      ] },
      { id: 'musica', n: 'Música y luces', frase: 'La pista nunca se queda vacía.', items: [
        { id: 'dj', n: 'DJ', o: 'dj' },
        { id: 'sonido', n: 'Equipo de sonido y micrófono', o: 'parlantes' },
        { id: 'minidisco', n: 'Luces de fiesta', o: 'disco' },
        { id: 'proyector', n: 'Proyector y pantalla', o: 'pantalla' },
      ] },
      { id: 'foto', n: 'Foto y video', frase: 'Para guardar cada momento.', items: [
        { id: 'fotografo', n: 'Fotógrafo', o: 'fotografo' },
        { id: 'video', n: 'Video de la fiesta', o: 'fotografo' },
        { id: 'drone', n: 'Video con drone', o: 'drone' },
        { id: 'cabina360', n: 'Cabina 360', o: 'cabina360' },
        { id: 'fotocabina', n: 'Fotocabina con impresión', o: 'fotocabina' },
      ] },
      { id: 'momentos', n: 'Momentos especiales', frase: 'Para baby showers, revelaciones y sorpresas.', items: [
        { id: 'globorevelacion', n: 'Globo gigante de revelación', o: 'globorevelacion' },
        { id: 'confeti', n: 'Cañones de confeti', o: 'confeti' },
        { id: 'humo', n: 'Humo de colores', o: 'humo' },
        { id: 'maquinaburbujas', n: 'Máquina de burbujas', o: 'maquinaburbujas' },
        { id: 'juegosbaby', n: 'Juegos para el baby shower' },
        { id: 'mesaregalos', n: 'Mesa de regalos', o: 'mesaregalos' },
      ] },
      { id: 'recuerdos', n: 'Invitaciones y recuerdos', frase: 'Antes y después de la fiesta.', items: [
        { id: 'invitaciones', n: 'Invitaciones', tipos: ['Digitales', 'Impresas'] },
        { id: 'sorpresas', n: 'Bolsitas de sorpresas' },
        { id: 'recuerdos', n: 'Recuerdos personalizados' },
        { id: 'kitgalletas', n: 'Kit de galletas para decorar' },
        { id: 'giftbox', n: 'Caja de regalo personalizada' },
        { id: 'medallas', n: 'Medallas o trofeos para todos' },
      ] },
      { id: 'servicios', n: 'Mobiliario y servicios', frase: 'Lo que no se ve, pero se nota.', items: [
        { id: 'lounge', n: 'Sala lounge para adultos', o: 'lounge' },
        { id: 'manteleria', n: 'Mantelería y vajilla' },
        { id: 'ninera', n: 'Niñeras o cuidadoras' },
        { id: 'limpieza', n: 'Limpieza' },
        { id: 'generador', n: 'Grupo electrógeno', o: 'generador' },
        { id: 'banos', n: 'Baños portátiles', o: 'banos' },
        { id: 'movilidad', n: 'Movilidad para invitados' },
      ] },
    ],
    // Ideas de temática (propuestas: la familia puede pedir cualquier otra).
    // Las doce ilustradas están en temas.js; estas llevan su paleta para la vista previa.
    // v10 (15/12): el dueño dejó solo estas ideas y sumó Ben 10 y caricaturas para los más grandes; baby shower y bautizo van aparte.
    // Princesas, películas y videojuegos ya son temáticas con paquete (paquetes.js).
    ideas: {
      bebes: [['Ositos', ['#C99A6E', '#F3E1C7', '#9CC7E8', '#FFFFFF']], ['Jardín de mariposas', ['#F7B6D2', '#B7A9E8', '#A8DB98', '#FFF2B3']], ['Luna y estrellas', ['#1B2A47', '#FFE38A', '#FFFFFF', '#BFDDF5']], ['Patitos', ['#FFD95A', '#7EC8E3', '#FFFFFF', '#F59E42']]],
      ninos: [['Unicornios', ['#F7B6D2', '#B7A9E8', '#9EE6D9', '#FFFFFF']], ['Sirenas', ['#5EC4C8', '#B7A9E8', '#F7B6D2', '#F3DDB0']], ['Construcción', ['#FFC93C', '#3A3A3A', '#FF8A3D', '#FFFFFF']], ['Bomberos', ['#E5484D', '#FFC93C', '#3A3A3A', '#FFFFFF']]],
      grandes: [['Chef y pastelería', ['#F7B6D2', '#FFFFFF', '#F3DDB0', '#E5484D']], ['Fiesta neón', ['#FF3FA4', '#3FE0FF', '#B4FF3F', '#1B1037']], ['Ben 10', ['#3FCF5A', '#1B1B1B', '#FFFFFF', '#9AA6B8']], ['Caricaturas', ['#FFC83D', '#4A9BEA', '#FF7DB0', '#3FCF9B']]],
      baby: [['Oh, baby', ['#BFDDF5', '#F7D9E3', '#FFFFFF', '#E7D3B0']], ['Osito y globos', ['#C99A6E', '#BFDDF5', '#FFFFFF', '#F3E1C7']], ['Pequeña estrella', ['#FFE38A', '#1B2A47', '#FFFFFF', '#BFDDF5']], ['Safari bebé', ['#E7D3B0', '#A8DB98', '#F6E3A3', '#FFFFFF']], ['¿Niña o niño?', ['#F7B6D2', '#9CC7E8', '#FFFFFF', '#FFE38A']], ['Nubes', ['#BFDDF5', '#FFFFFF', '#E9EEF5', '#9DB8F0']], ['Abejita', ['#FFD24A', '#FFFFFF', '#3A3A3A', '#F3E1C7']], ['Bosque encantado', ['#A8DB98', '#E7D3B0', '#FFFFFF', '#C1773F']], ['Elefantito', ['#A7B8C8', '#BFDDF5', '#F7D9E3', '#FFFFFF']], ['Globos aerostáticos', ['#FF8A65', '#4FC3F7', '#FFD54F', '#FFFFFF']]],
      bautizo: [['Angelitos', ['#FFFFFF', '#E7D3B0', '#BFDDF5', '#F3E1C7']], ['Blanco y dorado', ['#FFFFFF', '#E2C275', '#F6F1E7', '#BFDDF5']], ['Palomita y nubes', ['#BFDDF5', '#FFFFFF', '#E7D3B0', '#9DB8F0']], ['Flores', ['#F7D9E3', '#A8DB98', '#FFFFFF', '#FFE38A']]],
    },
    // Paletas para temáticas escritas a mano (se elige una según el texto).
    paletas: [['#4A9BEA', '#FFC93C', '#FF7DB0', '#3FCF9B'], ['#E5484D', '#FFC93C', '#2E6BA8', '#FFFFFF'], ['#B7A9E8', '#F7B6D2', '#9EE6D9', '#FFF2B3'], ['#6DBB7A', '#F2B35E', '#F6E3A3', '#2E6BA8'], ['#FF8A3D', '#4FC3F7', '#FFD54F', '#FFFFFF'], ['#6C5CE7', '#00C2A8', '#FF5E7E', '#FFE38A']],
  };
  // Adultos según la edad (lo dijo el dueño): hasta los 9 años los chicos van con sus papás, así que hay
  // tantos adultos como niños o más (bebés: más); desde los 10, más niños que adultos.
  CATALOGO.adultosPara = (edad, ninos) => {
    const e = +edad, n = +ninos || 0;
    if (!e) return null;
    return Math.max(5, Math.round(n * (e <= 3 ? 1.3 : e <= 9 ? 1 : .4) / 5) * 5);
  };
  // En baby shower, revelación y bautizo, primero lo que más se pide en esas celebraciones
  CATALOGO.orden = ev => {
    const prim = { baby: ['momentos', 'deco', 'comida', 'dulces', 'foto'], revelacion: ['momentos', 'deco', 'comida', 'dulces', 'foto'], bautizo: ['deco', 'comida', 'dulces', 'foto', 'momentos'], comunion: ['deco', 'comida', 'dulces', 'foto', 'momentos'] }[ev];
    if (!prim) return CATALOGO.categorias.filter(c => c.id !== 'momentos').concat(CATALOGO.categorias.filter(c => c.id === 'momentos'));
    return prim.map(id => CATALOGO.categorias.find(c => c.id === id)).concat(CATALOGO.categorias.filter(c => !prim.includes(c.id)));
  };
  CATALOGO.item = id => { for (const c of CATALOGO.categorias) { const i = c.items.find(x => x.id === id); if (i) return { ...i, cat: c.id }; } return null; };

  // Ideas según la temática y la celebración (pedido del 11/12/2026: "dependiendo de lo que sea el cumpleaños… cuando es de
  // fútbol es más de hot dogs, hamburguesas, canchita; cuando es de princesas, galletitas decoradas, show de princesas").
  // Son sugerencias: se muestran arriba de las categorías y la familia agrega las que quiera. "id:tipo" elige un tipo.
  const SUG = [
    [/f[uú]tbol|deport|olimpiad|cancha|mundial/, ['futbol:Partido', 'hotdogs', 'hamburguesas', 'carritos:Canchita', 'parrilla', 'bebidas', 'medallas', 'freestyle']],
    [/princes|reino|hada|unicornio|encantad|castillo/, ['showprincesas', 'princesas', 'galletas', 'cupcakes', 'mesadulces', 'trono', 'carritos:Algodón de azúcar', 'pintacaritas']],
    [/h[eé]roe|super/, ['heroesvivo', 'concursos', 'circuito', 'hotdogs', 'pizzas', 'carritos:Canchita', 'medallas']],
    [/dino|jur[aá]sic|selva|safari/, ['tesoro', 'figuras', 'pintacaritas', 'salchipapas', 'hotdogs', 'carritos:Algodón de azúcar', 'pinata']],
    [/ciencia|laborator|espacio|astronaut|planeta|robot/, ['ciencia', 'talleres:Slime', 'burbujas', 'pizzas', 'carritos:Raspadilla', 'cupcakes']],
    [/gamer|videojuego|consola|ne[oó]n|retro/, ['gamer', 'camiongamer', 'vr', 'pizzas', 'hamburguesas', 'carritos:Canchita', 'robotled']],
    [/pirata|fondo del mar|sirena|playa|hawai|oc[eé]ano/, ['tesoro', 'pintacaritas', 'carritos:Raspadilla', 'carritos:Helados', 'salchipapas', 'cupcakes']],
    [/circo|payas/, ['payaso', 'globoflexia', 'mimos', 'carritos:Canchita', 'carritos:Algodón de azúcar', 'hotdogs']],
    [/auto|carrera|cami[oó]n|construc|bombero|tren/, ['circuitoautos', 'circuito', 'hotdogs', 'hamburguesas', 'carritos:Canchita', 'medallas']],
    [/arco[ií]ris|nube|osit|patit|granja|mariposa|globos aerost/, ['titeres', 'burbujas', 'softplay', 'mesadulces', 'cupcakes', 'bocaditos', 'comidaadultos']],
  ];
  const SUG_EVENTO = {
    baby: ['juegosbaby', 'mesadulces', 'galletas', 'bocaditos', 'comidaadultos', 'bebidas', 'mesaregalos', 'photocall'],
    revelacion: ['globorevelacion', 'humo', 'confeti', 'mesadulces', 'galletas', 'bocaditos', 'comidaadultos', 'bebidas'],
    bautizo: ['comidaadultos', 'bocaditos', 'mesadulces', 'galletas', 'bebidas', 'centros', 'fotografo'],
    comunion: ['comidaadultos', 'bocaditos', 'mesadulces', 'galletas', 'bebidas', 'centros', 'fotografo'],
  };
  CATALOGO.sugerencias = e => {
    const txt = `${e.tema || ''} ${e.temaKey || ''}`.toLowerCase();
    const porTema = (SUG.find(([re]) => re.test(txt)) || [])[1];
    const lista = SUG_EVENTO[e.evento] && !(e.evento === 'promo' && porTema) ? SUG_EVENTO[e.evento] : porTema || [];
    return lista.filter(s => { const [id, tp] = s.split(':'), it = CATALOGO.item(id); return it && (!tp || (it.tipos || []).includes(tp)); });
  };
  // fiestas guardadas antes de la v7: los hot dogs y las pizzas eran tipos de carrito y ahora son estaciones del catering
  CATALOGO.migrar = sel => {
    const l = Array.isArray(sel.carritos) ? sel.carritos : null;
    if (!l) return sel;
    [['Hot dogs', 'hotdogs'], ['Pizzas', 'pizzas']].forEach(([tp, id]) => { if (l.includes(tp)) { sel[id] = true; } });
    sel.carritos = l.filter(tp => tp !== 'Hot dogs' && tp !== 'Pizzas');
    if (!sel.carritos.length) delete sel.carritos;
    return sel;
  };
  window.CATALOGO = CATALOGO;
})();
