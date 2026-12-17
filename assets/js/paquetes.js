/* Casa Nube · Temáticas, paquetes y Personalizar (tematicas.html, paquetes.html y personalizar.html).
   v9 (12/12): "en los paquetes vamos a poner toda la cantidad posible de temáticas y darles una vista previa de esa temática tal
   cual, y ayudarlos a personalizarla".
   v10 (15/12), pedidos del dueño:
   - Paquetes por temática con personajes a elegir (fondo del mar: Bob Esponja, La Sirenita; reino encantado: Bella Durmiente,
     Rapunzel, caballeros; superhéroes: Batman, Superman; piratas: Jack Sparrow, Tinker Bell…) y temáticas nuevas: princesas,
     películas y videojuegos y caricaturas. Bautizo aparte del baby shower.
   - Cada temática con su paquete predeterminado según el número de personas: tallas S (hasta 40), M (70), L (100) y XL (150).
     Sin precios: solo la estructura (paquetes completos: MATERIAL/1 Paquetes, de 03_servicios_y_precios/_scripts/material.py).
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
      sel: { futbol: ['Partido'], inflable: ['Con obstáculos'], carritos: ['Canchita', 'Raspadilla'], hotdogs: true, hamburguesas: true, medallas: true }, subs: [
      ['clasico', 'Clásico', ['#5BAE6E', '#FFFFFF', '#13284A', '#F6E3A3']],
      ['mundialista', 'Mundialista', ['#E9B949', '#2E8B57', '#FFFFFF', '#13284A'], { freestyle: true }],
      ['equipo', 'Con los colores de su equipo', ['#E5484D', '#FFFFFF', '#13284A', '#F3DDB0']],
      ['parrilla', 'Fútbol y parrilla', ['#5BAE6E', '#C1773F', '#FFFFFF', '#F6E3A3'], { parrilla: true, comidaadultos: true }],
      ['clinica', 'Clínica con profesores', ['#2E6BA8', '#FFFFFF', '#5BAE6E', '#FFC93C'], { futbol: ['Clínica con profesores', 'Penales y retos'] }],
      ['ellas', 'Fútbol para ellas', ['#FF7DB0', '#FFFFFF', '#5BAE6E', '#13284A'], {}, { para: 'nina' }],
    ] },
    { id: 'princesas', edades: 'Hasta 9 años', n: 'Princesas', para: 'nina', edad: 5, ninos: 40, adultos: 30, lugar: 'local',
      personajes: 'Blancanieves, Cenicienta, Aurora, Ariel, Bella, Jasmín, Pocahontas, Mulán, Tiana, Rapunzel, Mérida, Moana, Elsa y Anna, y otras a pedido',
      deco: 'Backdrop de castillo, arco de globos en los colores de la princesa y mesa principal con corona', show: 'Animadora caracterizada de la princesa, coronación del cumpleañero y una corona para cada invitado',
      sel: { showprincesas: true, princesas: true, accesorios: true, trono: true, inflable: ['Castillo'], carritos: ['Algodón de azúcar', 'Canchita'], galletas: true, centros: true, comidaadultos: true }, subs: [
      ['todas', 'Todas las princesas', ['#F7B6D2', '#B7A9E8', '#FFE38A', '#FFFFFF']],
      ['elsa', 'Elsa y Anna', ['#9CD6FF', '#E9F4FF', '#B7A9E8', '#FFFFFF']],
      ['ariel', 'Ariel', ['#3FB5A8', '#A98BF0', '#E5484D', '#F3DDB0']],
      ['bella', 'Bella', ['#FFD45A', '#F3DDB0', '#E5484D', '#FFFFFF']],
      ['moana', 'Moana', ['#3FB5A8', '#E59A3C', '#F7B6D2', '#F3DDB0']],
      ['cenicienta', 'Cenicienta', ['#BFDDF5', '#FFFFFF', '#B7A9E8', '#FFE38A']],
      ['otra', 'Otra princesa', ['#F7B6D2', '#FFE38A', '#B7A9E8', '#FFFFFF']],
    ] },
    { id: 'mar', edades: 'Hasta 9 años', n: 'Fondo del mar', para: 'todos', edad: 4, ninos: 40, adultos: 30, lugar: 'jardin',
      personajes: 'Bob Esponja, La Sirenita y otros a pedido',
      deco: 'Backdrop marino, globos azul y turquesa, redes y conchas', show: 'Show de burbujas, personaje caracterizado y búsqueda del tesoro',
      sel: { burbujas: true, munecos: true, tesoro: true, pintacaritas: true, inflable: ['Tobogán'], carritos: ['Raspadilla', 'Helados'], salchipapas: true }, subs: [
      ['clasico', 'Clásico', ['#5DB8DA', '#2E86B5', '#FF8A7A', '#F3DDB0']],
      ['bobesponja', 'Bob Esponja', ['#FFD43B', '#4FC3F7', '#C1773F', '#FFFFFF']],
      ['sirenita', 'La Sirenita', ['#3FB5A8', '#A98BF0', '#E5484D', '#F3DDB0'], { showprincesas: true }, { para: 'nina' }],
      ['nemo', 'Nemo', ['#FF8A3D', '#FFFFFF', '#2E86B5', '#5DB8DA']],
      ['babyshark', 'Baby Shark', ['#FFD43B', '#4FC3F7', '#FF7DB0', '#FFFFFF']],
      ['tiburones', 'Tiburones', ['#2E6BA8', '#9AA6B8', '#FFFFFF', '#FFC93C'], {}, { para: 'nino' }],
    ] },
    { id: 'reino', edades: 'Hasta 9 años', n: 'Reino encantado', para: 'todos', edad: 6, ninos: 50, adultos: 40, lugar: 'local',
      personajes: 'Bella Durmiente, Rapunzel y caballeros',
      deco: 'Torre y castillo, guirnaldas de flores y estandartes', show: 'Animadora princesa o caballero y entrega de escudos y coronas',
      sel: { showprincesas: true, globoflexia: true, accesorios: true, inflable: ['Castillo'], carritos: ['Algodón de azúcar', 'Canchita'], galletas: true, trono: true, centros: true, comidaadultos: true }, subs: [
      ['mixto', 'Princesas y caballeros', ['#B7A9E8', '#2E6BA8', '#FFE38A', '#F7D9E3'], { heroesvivo: true }],
      ['bella', 'Bella Durmiente', ['#F7B6D2', '#B7A9E8', '#FFE38A', '#FFFFFF'], { princesas: true }, { para: 'nina' }],
      ['rapunzel', 'Rapunzel', ['#B79CE8', '#FFD45A', '#F7B6D2', '#FFFFFF'], { princesas: true }, { para: 'nina' }],
      ['hadas', 'Hadas', ['#C9B6F2', '#A8DB98', '#FFF2B3', '#F7B6D2'], {}, { para: 'nina' }],
      ['caballeros', 'Caballeros y dragones', ['#2E6BA8', '#C9A227', '#9AA6B8', '#E5484D'], { showprincesas: false, heroesvivo: true }, { para: 'nino' }],
    ] },
    { id: 'dinosaurios', edades: 'Hasta 9 años', n: 'Dinosaurios', para: 'nino', edad: 5, ninos: 40, adultos: 20, lugar: 'jardin',
      deco: 'Volcán, hojas de selva, huellas y huevos de dinosaurio', show: 'Show de magia, excavación de fósiles y búsqueda del tesoro',
      sel: { mago: true, inflable: ['Castillo'], tesoro: true, pintacaritas: true, figuras: true, carritos: ['Algodón de azúcar', 'Canchita'], hotdogs: true }, subs: [
      ['clasico', 'Clásico', ['#6DBB7A', '#F2B35E', '#DDEFD3', '#13284A']],
      ['jurasico', 'Aventura jurásica', ['#4E7A3A', '#E59A3C', '#F6E3A3', '#3A3A3A'], { circuito: true }],
      ['bebes', 'Dinos bebés', ['#A8DB98', '#F7B6D2', '#BFDDF5', '#FFFFFF'], { softplay: true }, { para: 'todos' }],
      ['rosa', 'Dinos en rosa', ['#F7B6D2', '#A8DB98', '#FFE38A', '#FFFFFF'], {}, { para: 'nina' }],
    ] },
    { id: 'espacio', edades: '6 a 12 años', n: 'Espacio', para: 'nino', edad: 7, ninos: 40, adultos: 20, lugar: 'local',
      personajes: 'Astronautas, cohetes y planetas',
      deco: 'Planetas colgantes, backdrop de galaxia y estrellas', show: 'Show de ciencia y misión espacial por equipos',
      sel: { ciencia: true, circuito: true, inflable: ['Con obstáculos'], vr: true, carritos: ['Canchita', 'Helados'], pizzas: true, minidisco: true }, subs: [
      ['astronautas', 'Astronautas', ['#13284A', '#6C63D9', '#FFE38A', '#F7B6D2']],
      ['planetas', 'Planetas', ['#FF8A3D', '#4A9BEA', '#FFC93C', '#13284A'], {}, { para: 'todos' }],
      ['cohetes', 'Cohetes', ['#E5484D', '#FFFFFF', '#2E6BA8', '#FFC93C']],
      ['galaxia', 'Galaxia neón', ['#1B1037', '#FF3FA4', '#3FE0FF', '#B4FF3F'], { robotled: true }, { para: 'todos' }],
      ['lunas', 'Luna y estrellas', ['#1B2A47', '#F7B6D2', '#FFE38A', '#FFFFFF'], {}, { para: 'nina' }],
    ] },
    { id: 'heroes', edades: '6 a 12 años', n: 'Superhéroes', para: 'nino', edad: 7, ninos: 60, adultos: 30, lugar: 'club',
      personajes: 'Batman, Superman y otros a pedido',
      deco: 'Backdrop de ciudad y globos en los colores del héroe elegido', show: 'Personaje caracterizado, entrenamiento de héroes y una capa para cada niño',
      sel: { heroesvivo: true, concursos: true, circuito: true, accesorios: true, inflable: ['Con obstáculos'], carritos: ['Canchita', 'Churros'], hotdogs: true }, subs: [
      ['clasico', 'Clásico', ['#2E6BA8', '#E5484D', '#FFC93C', '#13284A']],
      ['batman', 'Batman', ['#1B1B1B', '#FFC93C', '#9AA6B8', '#FFFFFF']],
      ['superman', 'Superman', ['#2E6BA8', '#E5484D', '#FFC93C', '#FFFFFF']],
      ['spiderman', 'Spider-Man', ['#E5484D', '#2E6BA8', '#13284A', '#FFFFFF']],
      ['heroinas', 'Superheroínas', ['#FF7DB0', '#A98BF0', '#FFC93C', '#13284A'], {}, { para: 'nina' }],
    ] },
    { id: 'piratas', edades: '6 a 9 años', n: 'Piratas', para: 'nino', edad: 6, ninos: 40, adultos: 20, lugar: 'jardin',
      personajes: 'Jack Sparrow, Tinker Bell y las hadas piratas',
      deco: 'Barco o cofre, mapa del tesoro y redes', show: 'Búsqueda del tesoro, parche y espada de espuma para cada niño, y show pirata',
      sel: { tesoro: true, munecos: true, accesorios: true, pintacaritas: true, inflable: ['Tobogán'], carritos: ['Raspadilla', 'Helados'], salchipapas: true }, subs: [
      ['clasico', 'Clásico', ['#4A9BEA', '#A0673A', '#FFE38A', '#13284A']],
      ['jack', 'Jack Sparrow', ['#A0673A', '#E5484D', '#F3DDB0', '#13284A']],
      ['tinker', 'Tinker Bell y las hadas piratas', ['#6DBB7A', '#FFE38A', '#2E86B5', '#F7B6D2'], {}, { para: 'nina' }],
      ['tesoro', 'La isla del tesoro', ['#E7C27A', '#4E9C5D', '#2E86B5', '#A0673A'], { tradicionales: true }, { para: 'todos' }],
    ] },
    { id: 'peliculas', ilus: 'peliculas', edades: 'Hasta 9 años', n: 'Películas', para: 'todos', edad: 5, ninos: 40, adultos: 30, lugar: 'jardin',
      personajes: 'Cars (Rayo McQueen, Dinoco), La Sirenita y otras a pedido',
      deco: 'Según la película: en Cars, pista, banderas a cuadros y conos', show: 'Personaje caracterizado, carrera de carritos y foto en el podio',
      sel: { munecos: true, circuitoautos: true, medallas: true, inflable: ['Castillo'], carritos: ['Canchita', 'Algodón de azúcar'], hotdogs: true }, subs: [
      ['rayo', 'Cars: Rayo McQueen', ['#E5484D', '#FFC93C', '#13284A', '#FFFFFF'], {}, { para: 'nino' }],
      ['dinoco', 'Cars: Dinoco', ['#4FC3F7', '#FFC93C', '#13284A', '#FFFFFF'], {}, { para: 'nino' }],
      ['sirenita', 'La Sirenita', ['#3FB5A8', '#A98BF0', '#E5484D', '#F3DDB0'], { circuitoautos: false, showprincesas: true }, { para: 'nina' }],
      ['toystory', 'Toy Story', ['#4A9BEA', '#FFC93C', '#E5484D', '#C1773F']],
      ['encanto', 'Encanto', ['#3FCF9B', '#FFC93C', '#A98BF0', '#FFFFFF'], { circuitoautos: false }, { para: 'nina' }],
      ['otra', 'Otra película', ['#E5484D', '#FFC83D', '#4A9BEA', '#FFFFFF']],
    ] },
    { id: 'gamer', edades: '8 a 12 años', n: 'Videojuegos y series', para: 'todos', edad: 10, ninos: 50, adultos: 20, lugar: 'local',
      personajes: 'Videojuegos, Ben 10 y series animadas',
      deco: 'Zona gamer con pantallas, luces de color y backdrop del juego elegido', show: 'Estaciones de videojuegos, torneo y animador de retos',
      sel: { gamer: true, concursos: true, karaoke: true, minidisco: true, robotled: true, carritos: ['Canchita', 'Churros'], hotdogs: true, pizzas: true, cabina360: true, neon: true }, subs: [
      ['clasico', 'Videojuegos', ['#2A2350', '#6C5CE7', '#00C2A8', '#FF5E7E']],
      ['minecraft', 'Minecraft', ['#5BAE6E', '#8B5A3C', '#7DB5E8', '#3A3A3A']],
      ['roblox', 'Roblox', ['#E5484D', '#13284A', '#FFFFFF', '#9AA6B8']],
      ['stumble', 'Stumble Guys', ['#FFC93C', '#4A9BEA', '#FF7DB0', '#3FCF9B']],
      ['ben10', 'Ben 10', ['#3FCF5A', '#1B1B1B', '#FFFFFF', '#9AA6B8'], {}, { para: 'nino' }],
      ['caricaturas', 'Series animadas', ['#FFC83D', '#4A9BEA', '#FF7DB0', '#3FCF9B']],
      ['kpop', 'Guerreras del K-pop', ['#FF3FA4', '#A98BF0', '#3FE0FF', '#1B1037'], { gamer: false, animadoras: true }, { para: 'nina' }],
    ] },
    { id: 'circo', edades: 'Hasta 5 años', n: 'Circo', para: 'todos', edad: 4, ninos: 40, adultos: 30, lugar: 'jardin',
      personajes: 'Payasos, malabaristas y domador',
      deco: 'Carpa a rayas, banderines y mesa de feria', show: 'Show de circo o payaso y juegos de kermés',
      sel: { payaso: true, globoflexia: true, mimos: true, inflable: ['Castillo'], feria: true, carritos: ['Canchita', 'Algodón de azúcar'], hotdogs: true }, subs: [
      ['clasico', 'Clásico', ['#E5484D', '#FFFFFF', '#FFC93C', '#4A9BEA']],
      ['pastel', 'Circo pastel', ['#F7B6D2', '#BFDDF5', '#FFE38A', '#FFFFFF'], {}, { para: 'nina' }],
      ['carnaval', 'Carnaval', ['#FF7DB0', '#3FCF9B', '#FFC93C', '#4FC3F7']],
    ] },
    { id: 'safari', edades: 'Hasta 5 años', n: 'Safari', para: 'todos', edad: 3, ninos: 30, adultos: 30, lugar: 'jardin',
      deco: 'Hojas de selva, animales de cartón y globos en tonos de tierra', show: 'Títeres, mini granja y pintacaritas de animales',
      sel: { titeres: true, granja: true, inflable: ['Castillo'], pintacaritas: true, carritos: ['Algodón de azúcar', 'Canchita'], bocaditos: true, comidaadultos: true }, subs: [
      ['clasico', 'Clásico', ['#E7C27A', '#E59A3C', '#4E9C5D', '#F6E3A3']],
      ['selva', 'Selva', ['#4E9C5D', '#FFC93C', '#E5484D', '#F6E3A3']],
      ['bebes', 'Animalitos bebés', ['#E7D3B0', '#A8DB98', '#F6E3A3', '#FFFFFF'], { softplay: true, bebes: true }],
      ['reyleon', 'El Rey León', ['#E59A3C', '#C1773F', '#FFD45A', '#4E9C5D']],
    ] },
    { id: 'ciencia', edades: '6 a 12 años', n: 'Ciencia loca', para: 'todos', edad: 9, ninos: 30, adultos: 10, lugar: 'jardin',
      deco: 'Laboratorio de colores: tubos de ensayo, burbujas y batas', show: 'Show de ciencia y taller de slime',
      sel: { ciencia: true, talleres: ['Slime'], burbujas: true, sonido: true, carritos: ['Raspadilla', 'Canchita'], pizzas: true }, subs: [
      ['clasico', 'Clásico', ['#7FD1AE', '#9B7BE0', '#FFB27A', '#E4F4EC']],
      ['slime', 'Laboratorio de slime', ['#B4FF3F', '#3FE0FF', '#FF3FA4', '#FFFFFF']],
      ['robots', 'Robots', ['#9AA6B8', '#4A9BEA', '#FF8A3D', '#E9EEF5'], { robotled: true }, { para: 'nino' }],
    ] },
    { id: 'arcoiris', edades: 'Hasta 5 años', n: 'Primeros añitos', para: 'todos', edad: 1, ninos: 30, adultos: 40, lugar: 'jardin',
      deco: 'Tonos suaves, peluches, flores o estrellas, y globos con helio', show: 'Títeres, soft play y burbujas',
      sel: { titeres: true, burbujas: true, softplay: true, bebes: true, inflable: ['Para bebés'], carritos: ['Algodón de azúcar', 'Mini donuts'], mesadulces: true, helio: true, centros: true, bocaditos: true, comidaadultos: true, lounge: true }, subs: [
      ['primer', 'Primer añito', ['#BFDDF5', '#F7D9E3', '#FFE38A', '#FFFFFF'], {}, { estilo: 'Pastel' }],
      ['ositos', 'Ositos', ['#C99A6E', '#F3E1C7', '#9CC7E8', '#FFFFFF']],
      ['mariposas', 'Jardín de mariposas', ['#F7B6D2', '#A8DB98', '#FFE38A', '#FFFFFF'], {}, { estilo: 'Pastel' }],
      ['patitos', 'Patitos', ['#FFD95A', '#7EC8E3', '#FFFFFF', '#F59E42']],
      ['luna', 'Luna y estrellas', ['#1B2A47', '#FFE38A', '#BFDDF5', '#FFFFFF']],
      ['clasico', 'Arcoíris y nubes', ['#FF8A7A', '#FFB27A', '#FFE38A', '#BFDDF5'], {}, { estilo: 'Pastel' }],
    ] },
    { id: 'granja', edades: 'Hasta 5 años', n: 'Granja', para: 'todos', edad: 2, ninos: 30, adultos: 40, lugar: 'jardin',
      deco: 'Fardos de paja, cercas de madera y animalitos', show: 'Mini granja y títeres',
      sel: { granja: true, titeres: true, softplay: true, inflable: ['Para bebés'], carritos: ['Algodón de azúcar', 'Canchita'], bocaditos: true, comidaadultos: true, centros: true }, subs: [
      ['clasico', 'Clásico', ['#E5484D', '#F6E3A3', '#6DBB7A', '#FFFFFF']],
      ['zenon', 'La granja de Zenón', ['#4FC3F7', '#FFC93C', '#E5484D', '#6DBB7A']],
    ] },
    { id: 'personajes', edades: 'Hasta 9 años', n: 'Personajes', para: 'todos', edad: 4, ninos: 40, adultos: 30, lugar: 'jardin',
      personajes: 'El personaje que elija la familia',
      deco: 'Backdrop, globos y mesa principal en los colores del personaje', show: 'Muñeco del personaje y animadoras',
      sel: { munecos: true, animadoras: true, inflable: ['Castillo'], pintacaritas: true, carritos: ['Algodón de azúcar', 'Canchita'], hotdogs: true }, subs: [
      ['gabby', 'La casa de muñecas de Gabby', ['#F7B6D2', '#A98BF0', '#4FC3F7', '#FFFFFF'], {}, { para: 'nina' }],
      ['stitch', 'Stitch', ['#4A9BEA', '#B7A9E8', '#3FCF9B', '#FFFFFF'], { carritos: ['Raspadilla', 'Helados'] }],
      ['peppa', 'Peppa Pig', ['#FF9CC8', '#E5484D', '#6DBB7A', '#FFFFFF'], { edad: 3 }],
      ['mickey', 'Mickey y Minnie', ['#E5484D', '#13284A', '#FFC93C', '#FFFFFF']],
      ['bluey', 'Bluey', ['#7DB5E8', '#F2A65A', '#2E5E9E', '#F6E3A3'], { edad: 3 }],
      ['pocoyo', 'Pocoyó', ['#4FC3F7', '#FFC93C', '#FF7DB0', '#FFFFFF'], { edad: 2 }],
      ['patrulla', 'Patrulla Canina', ['#2E6BA8', '#E5484D', '#FFC93C', '#FFFFFF'], {}, { para: 'nino' }],
    ] },
    // v11 (16/12): Chef y pastelería y Fiesta neón, como en los paquetes de MATERIAL (antes solo eran ideas sueltas)
    { id: 'chef', edades: '6 a 12 años', n: 'Chef y pastelería', para: 'todos', edad: 8, ninos: 30, adultos: 20, lugar: 'local',
      deco: 'Delantales, mesa de trabajo y utensilios', show: 'Taller de decorar cupcakes, con gorro y delantal para cada niño',
      sel: { talleres: ['Decorar cupcakes'], accesorios: true, cupcakes: true, carritos: ['Mini donuts', 'Algodón de azúcar'], pizzas: true }, subs: [
      ['clasico', 'Chef y pastelería', ['#F7B6D2', '#FFFFFF', '#F3DDB0', '#E5484D']],
    ] },
    { id: 'neon', edades: '10 años a más', n: 'Fiesta neón', para: 'todos', edad: 12, ninos: 50, adultos: 20, lugar: 'local',
      deco: 'Luces UV, pulseras luminosas y pista de baile', show: 'DJ con luces, hora loca neón y maquillaje fluorescente',
      sel: { dj: true, minidisco: true, horaloca: true, robotled: true, neon: true, pintacaritas: true, carritos: ['Canchita', 'Churros'], hotdogs: true, pizzas: true }, subs: [
      ['clasico', 'Fiesta neón', ['#1B1037', '#FF3FA4', '#3FE0FF', '#B4FF3F']],
    ] },
    { id: 'baby', n: 'Baby shower', evento: 'baby', para: 'todos', ninos: 10, adultos: 50, lugar: 'local',
      deco: 'Mesa de dulces, arco de globos y señalética para los invitados', show: 'Juegos de baby shower, mesa de regalos y cabina de fotos',
      sel: { juegosbaby: true, mesaregalos: true, mesadulces: true, galletas: true, bocaditos: true, decotematica: true, arco: true, helio: true, photocall: true, mesatorta: true, torta: true, comidaadultos: true, bebidas: true, lounge: true, fotocabina: true }, subs: [
      ['ohbaby', 'Oh, baby', ['#BFDDF5', '#F7D9E3', '#FFFFFF', '#E7D3B0'], {}, { estilo: 'Pastel' }],
      ['osito', 'Osito y globos', ['#C99A6E', '#BFDDF5', '#FFFFFF', '#F3E1C7']],
      ['nubes', 'Nubes', ['#BFDDF5', '#FFFFFF', '#E9EEF5', '#9DB8F0']],
      ['estrella', 'Pequeña estrella', ['#FFE38A', '#1B2A47', '#FFFFFF', '#BFDDF5']],
      ['esnina', 'Es niña', ['#F7B6D2', '#FFFFFF', '#F3E1C7', '#FFE38A'], {}, { estilo: 'Pastel', para: 'nina' }],
      ['esnino', 'Es niño', ['#9CC7E8', '#FFFFFF', '#E7D3B0', '#13284A'], {}, { estilo: 'Pastel', para: 'nino' }],
      ['revelacion', '¿Niña o niño? Revelación', ['#F7B6D2', '#9CC7E8', '#FFFFFF', '#FFE38A'], { globorevelacion: true, humo: true, confeti: true }, { evento: 'revelacion' }],
    ] },
    { id: 'bautizo', n: 'Bautizo', evento: 'bautizo', para: 'todos', ninos: 10, adultos: 40, lugar: 'local',
      deco: 'Blanco y dorado o tonos suaves, mesa principal sobria y flores', show: 'Recepción tranquila, mesa de postres y recuerdos',
      sel: { mesadulces: true, mesatorta: true, torta: true, decotematica: true, arco: true, centros: true, bocaditos: true, comidaadultos: true, bebidas: true, lounge: true, recuerdos: true, fotografo: true }, subs: [
      ['blanco', 'Blanco y dorado', ['#FFFFFF', '#E2C275', '#F6F1E7', '#BFDDF5'], {}, { estilo: 'Elegante' }],
      ['suave', 'Tonos suaves', ['#BFDDF5', '#F7D9E3', '#FFFFFF', '#E7D3B0'], {}, { estilo: 'Pastel' }],
      ['flores', 'Flores', ['#F7D9E3', '#A8DB98', '#FFFFFF', '#FFE38A'], {}, { estilo: 'Natural' }],
      ['angelitos', 'Angelitos', ['#FFFFFF', '#BFDDF5', '#FFE38A', '#F7D9E3']],
    ] },
  ];
  const GRUPOS = [['nino', 'Niño', 'Para <em>niños</em>'], ['nina', 'Niña', 'Para <em>niñas</em>'], ['todos', 'Para todos', 'Para <em>todos</em>']];

  /* ---------- tallas por número de personas (MATERIAL/1 Paquetes) ---------- */
  const TALLAS = [['S', 40], ['M', 70], ['L', 100], ['XL', 150]];
  const MAX = Object.fromEntries(TALLAS);
  const tallaDe = total => (TALLAS.find(([, m]) => total <= m) || TALLAS[3])[0];
  const CARRITOS = ['Canchita', 'Algodón de azúcar', 'Raspadilla', 'Helados', 'Churros', 'Mini donuts'];
  // El paquete en una talla: niños y adultos en la proporción de la temática; dos carritos (tres desde 46 niños) y un juego más desde 46 niños
  function conTalla(P, t) {
    const E = JSON.parse(JSON.stringify(P.E)), f = P.fam, total = MAX[t] || MAX[P.talla];
    E.ninos = Math.max(5, Math.round(total * f.ninos / (f.ninos + f.adultos)));
    E.adultos = total - E.ninos; E.adultosMano = true; E.talla = t;
    if (E.evento === 'cumple') {
      const car = Array.isArray(E.sel.carritos) ? E.sel.carritos.slice(0, 2) : [], quiere = E.ninos >= 46 ? 3 : 2;
      for (const c of CARRITOS) { if (car.length >= quiere) break; if (!car.includes(c)) car.push(c); }
      E.sel.carritos = car;
      if (Array.isArray(E.sel.inflable) && E.sel.inflable.length) {
        const inf = E.sel.inflable.slice(0, 1);
        if (E.ninos >= 46) inf.push(['Castillo', 'Tobogán', 'Con obstáculos'].find(x => !inf.includes(x)));
        E.sel.inflable = inf;
      }
    }
    return E;
  }

  const PAQ = [];
  FAM.forEach(f => f.subs.forEach(([id, n, colores, extra = {}, mas = {}]) => {
    const evento = mas.evento || f.evento || 'cumple', cumple = evento === 'cumple';
    const sel = { ...(cumple ? { ...SHOW, ...DECO } : {}), ...f.sel };
    Object.entries(extra).forEach(([k, v]) => { if (k === 'edad') return; if (v === false) delete sel[k]; else sel[k] = v; });
    const edad = cumple ? String(extra.edad || f.edad) : '';
    const tema = f.id === 'personajes' || f.id === 'baby' || f.id === 'bautizo' || f.id === 'peliculas' ? n.replace(/^Cars: /, 'Cars, ') : `${f.n}: ${n.toLowerCase()}`;
    const E = { evento, edad, temaKey: '', tema, colores, estilo: mas.estilo || '', ninos: f.ninos, adultos: cumple ? CATALOGO.adultosPara(edad, f.ninos) ?? f.adultos : f.adultos, adultosMano: false, lugar: f.lugar, tamano: '', sel, custom: {}, nombreNino: '' };
    PAQ.push({ id: f.id + '-' + id, fam: f, n, para: mas.para || f.para || 'todos', talla: tallaDe(E.ninos + E.adultos), E });
  }));
  window.PAQUETES = PAQ; window.PAQ_FAM = FAM; window.PAQ_GRUPOS = GRUPOS;

  const ilusDe = (f, w) => {
    const t = window.TEMAS_ILUS && TEMAS_ILUS[f.ilus || f.id];
    return t ? t.svg(w ? { w } : {}).replace(/role="img" aria-label="[^"]*"/, 'aria-hidden="true" focusable="false"') : '';
  };

  /* ---------- Temáticas (tematicas.html): un índice tipográfico con ilustraciones 3D ---------- */
  // v12 (17/12): cada temática lleva una ilustración 3D mate de juguete (estilo hotlunch.co), hecha en 05_web/ilus3d/.
  // Las temáticas con personaje lo recuerdan por sus colores, su silueta o un emblema parecido, nunca con el logo exacto.
  // La ilustración va dentro de la línea del título y, al pasar el cursor, se abre en grande e inclinada al costado
  // (como paulkalkbrenner.net y coaika.co). Al pasar por un personaje que tiene su propia escena, cambia a esa escena.
  const ILUS_TEMA = { futbol: 'futbol', princesas: 'princesas', mar: 'mar', reino: 'reino', dinosaurios: 'dinosaurios', espacio: 'espacio', heroes: 'heroes', piratas: 'piratas', peliculas: 'peliculas', gamer: 'videojuegos', circo: 'circo', safari: 'safari', ciencia: 'ciencia', arcoiris: 'arcoiris', granja: 'granja', personajes: 'dibujitos', chef: 'chef', neon: 'neon', baby: 'baby', bautizo: 'bautizo', unicornios: 'unicornios', construccion: 'construccion', revelacion: 'revelacion', finano: 'finano', dibujitos: 'dibujitos', videojuegos: 'videojuegos' };
  const ILUS_SUB = { 'heroes-batman': 'batman', 'heroes-superman': 'superman', 'heroes-spiderman': 'spiderman', 'princesas-elsa': 'elsa', 'princesas-ariel': 'sirenita', 'princesas-rapunzel': 'rapunzel', 'reino-rapunzel': 'rapunzel', 'mar-sirenita': 'sirenita', 'peliculas-sirenita': 'sirenita', 'peliculas-rayo': 'autos', 'peliculas-dinoco': 'autos', 'gamer-minecraft': 'bloques', 'gamer-mario': 'plomero', 'videojuegos-minecraft': 'bloques', 'videojuegos-mario': 'plomero', 'personajes-patrulla': 'perritos', 'dibujitos-patrulla': 'perritos', 'baby-revelacion': 'revelacion' };
  const ILUS = k => `assets/img/temas3d/${k}-c.jpg`;
  window.CN_ILUS_TEMA = ILUS_TEMA; window.CN_ILUS_SUB = ILUS_SUB;
  const GIROS = [-4, 3, -2, 5, -3, 2, -5, 4];
  const conFoto = (n, foto) => {
    if (!foto) return esc(n);
    const pill = `<span class="ti-foto" aria-hidden="true"><img src="assets/img/temas3d/${foto}-p.jpg" alt="" loading="lazy" decoding="async"></span>`;
    const p = n.split(' ');
    return p.length > 1 ? `${esc(p[0])} ${pill} ${esc(p.slice(1).join(' '))}` : `${esc(n)} ${pill}`;
  };
  const fila = (f, g, i) => {
    const subs = PAQ.filter(x => x.fam === f && (g === 'celebra' || x.para === g));
    if (!subs.length) return '';
    const foto = ILUS_TEMA[f.id] || '';
    return `<article class="tarj-tema ti" id="${f.id}-${g}" data-img="${foto}" style="--giro:${GIROS[i % GIROS.length]}deg">
      <a class="ti-nom" href="paquetes.html?p=${subs[0].id}">${conFoto(f.n, foto)}</a>
      <div class="ti-meta"><span class="tt-ed">${f.edades || 'Para toda la familia'}</span><p class="tt-subs">${subs.map(x => `<a href="paquetes.html?p=${x.id}"${ILUS_SUB[x.id] ? ` data-img="${ILUS_SUB[x.id]}"` : ''}>${esc(x.n)}</a>`).join('')}</p></div></article>`;
  };
  $$('[data-temas-paq]').forEach(el => {
    const cumple = FAM.filter(f => !f.evento), otras = FAM.filter(f => f.evento);
    const grupo = (g, tit, lista) => `<div class="tem-grupo" data-para="${g}" id="para-${g}">
      <h3 class="tem-para">${tit}</h3>
      <div class="ti-lista">${lista.map((f, i) => fila(f, g, i)).join('')}<figure class="ti-flota" aria-hidden="true"><img alt=""></figure></div></div>`;
    el.innerHTML = GRUPOS.map(([g, , tit]) => grupo(g, tit, cumple)).join('') + grupo('celebra', 'Baby shower <em>y bautizo</em>', otras);
    const quieto = /[?&]estatico/.test(location.search) || matchMedia('(prefers-reduced-motion: reduce)').matches;
    const puntero = matchMedia('(hover: hover) and (pointer: fine)').matches;
    $$('.ti-lista', el).forEach(lista => {
      const flota = $('.ti-flota', lista), img = $('img', flota);
      const mostrar = (t, k) => { img.src = ILUS(k); flota.style.setProperty('--y', (t.offsetTop + t.offsetHeight / 2) + 'px'); };
      $$('.tt-subs a[data-img]', lista).forEach(a => {
        a.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse' && puntero) { mostrar(a.closest('.ti'), a.dataset.img); flota.classList.add('on'); } });
        a.addEventListener('pointerleave', () => { const t = a.closest('.ti'); if (t.dataset.img) img.src = ILUS(t.dataset.img); });
      });
      $$('.ti', lista).forEach(t => t.addEventListener('pointerenter', e => {
        if (e.pointerType !== 'mouse' || !puntero) return;
        if (t.dataset.img) {
          img.src = ILUS(t.dataset.img);
          const y = t.offsetTop + t.offsetHeight / 2;
          flota.style.setProperty('--y', y + 'px'); flota.style.setProperty('--giro', getComputedStyle(t).getPropertyValue('--giro'));
          flota.classList.add('on');
        } else flota.classList.remove('on');
        // la primera vez que el cursor llega a una temática suelta un poco de confeti
        if (quieto || t.dataset.reventada || !window.CNConfeti) return;
        t.dataset.reventada = '1';
        const f = $('.ti-foto', t) || $('.ti-nom', t), r = f.getBoundingClientRect();
        CNConfeti.lanzar(r.left + r.width * .7, r.top + r.height * .3, { n: 12, fuerza: .28, abre: Math.PI * 2 });
      }));
      lista.addEventListener('pointerleave', () => flota.classList.remove('on'));
    });
  });
  // "Y muchas más": las ideas de catalogo.js que todavía no son una temática con paquete, en una sola frase
  $$('[data-mas-ideas]').forEach(el => {
    if (!window.CATALOGO) return;
    const ya = new Set(PAQ.flatMap(p => [p.fam.n, p.n]).map(s => s.toLowerCase()));
    const ev = { baby: '&evento=baby', bautizo: '&evento=bautizo' };
    const l = Object.entries(CATALOGO.ideas).flatMap(([g, xs]) => xs.filter(([n]) => !ya.has(n.toLowerCase())).map(([n]) => [n, g]));
    el.innerHTML = l.map(([n, g], i) => `<a href="cotiza.html?tema=${encodeURIComponent(n)}${ev[g] || ''}">${esc(i ? n.charAt(0).toLowerCase() + n.slice(1) : n)}</a>`).join(', ')
      + ` o <a href="cotiza.html">la que ustedes imaginen</a>.`;
  });

  if (!window.PLAN_ZONAS || !window.PLAN_FIESTA || !window.CATALOGO) return;
  const CFG = window.CN_CONFIG || {}, K = window.CATALOGO;

  /* ---------- lo que incluye cada paquete, de verdad, con fotos reales donde hay ---------- */
  const FOTO = n => n ? `assets/img/fotos/${n}-c.jpg` : '';
  const lista = l => l.length > 1 ? `${l.slice(0, -1).join(', ')} y ${l[l.length - 1]}` : l[0] || '';
  const nomTipo = (id, v) => { const it = K.item(id); return !it ? '' : Array.isArray(v) && v.length ? `${it.n.replace(/ \(.*\)$/, '')}: ${v.join(', ').toLowerCase()}` : it.n; };
  function incluye(P, E) {
    const f = P.fam, s = E.sel, out = [], n = E.ninos, a = E.adultos, total = n + a;
    const add = (tit, txt, foto) => out.push({ tit, txt, foto });
    if (E.evento === 'cumple') {
      add('Coordinación', `Un coordinador que responde por toda la fiesta${total >= 100 ? ', con un asistente' : ''}, y ${Math.ceil(n / 20)} ${Math.ceil(n / 20) === 1 ? 'persona' : 'personas'} de apoyo.`, '');
      const shows = ['mago', 'payaso', 'showprincesas', 'heroesvivo', 'munecos', 'titeres', 'burbujas', 'ciencia', 'globoflexia', 'pintacaritas', 'granja', 'freestyle'].filter(k => s[k]).map(k => K.item(k).n.toLowerCase());
      add('Show y animación', `Animadora por 3 horas y hora loca${shows.length ? `; además, ${lista(shows)}` : ''}. ${f.show ? f.show + '.' : ''}`, s.payaso ? 'payaso' : 'animadoras');
      const juegos = [];
      if (Array.isArray(s.inflable)) s.inflable.forEach(t => juegos.push(((window.CN_INFLABLES || []).find(x => x.tipo === t) || {}).n || 'Inflable'));
      ['futbol', 'circuito', 'circuitoautos', 'tesoro', 'feria', 'softplay', 'bebes', 'gamer', 'vr', 'karaoke', 'talleres', 'tradicionales', 'concursos'].forEach(k => { if (s[k]) juegos.push(nomTipo(k, s[k])); });
      if (juegos.length) add('Juegos', lista(juegos) + '.', s.futbol ? 'futbol' : s.gamer ? 'consola-amigos' : s.softplay ? 'bebe-burbujas' : 'tobogan');
      if (Array.isArray(s.carritos) && s.carritos.length) add(`${s.carritos.length} carritos`, lista(s.carritos.map(c => c.toLowerCase())) + '.', 'algodon-entrega');
      add('Música', 'DJ con equipo de sonido y luces.', 'baile-nina');
      add('Decoración', `${f.deco}. Torta, cupcakes temáticos y piñata.`, 'arco-globos');
      add('Mobiliario', `Mesas y sillas para ${n} niños y ${a} adultos, y toldo.`, 'mesas-bajas');
      const comida = ['hotdogs', 'hamburguesas', 'salchipapas', 'pizzas', 'bocaditos', 'parrilla', 'comidaadultos'].filter(k => s[k]).map(k => K.item(k).n.toLowerCase());
      add('Comida y bebidas', comida.length ? `${lista(comida)}, y bebidas. El menú final se define con la familia.` : 'Se definen con la familia.', s.hotdogs ? 'hotdogs' : 'comiendo-jardin');
      add('Invitación', 'Digital, con la temática.', '');
    } else {
      add('Coordinación', 'Un coordinador que responde por toda la celebración.', '');
      add('Decoración', `${f.deco}.`, E.evento === 'bautizo' ? 'mesa-baby' : 'baby');
      const mom = ['juegosbaby', 'mesaregalos', 'globorevelacion', 'humo', 'confeti', 'fotocabina', 'fotografo', 'recuerdos'].filter(k => s[k]).map(k => K.item(k).n.toLowerCase());
      if (mom.length) add(E.evento === 'revelacion' ? 'La revelación' : 'Momentos', lista(mom) + '.', E.evento === 'revelacion' ? 'revelacion' : '');
      add('Dulces', 'Mesa de dulces, torta y galletas decoradas.', 'mesa-postres');
      add('Comida y bebidas', 'Bocaditos, buffet para los invitados y bebidas. El menú final se define con la familia.', '');
      add('Mobiliario', `Mesas, sillas y sala lounge para ${total} invitados.`, 'mesa-rosa');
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
    return [`¡Hola, Casa Nube! Me interesa el paquete «${P.fam.n === P.n ? P.n : P.fam.n + ' · ' + P.n}», talla ${E.talla || P.talla}.`,
      E.evento === 'cumple' ? `• Cumpleaños${E.nombreNino ? ` de ${E.nombreNino}` : ''}${E.edad ? `, ${+E.edad >= 13 ? '13 años a más' : `${E.edad} ${E.edad === '1' ? 'año' : 'años'}`}` : ''}` : `• ${(K.eventos.find(x => x.id === E.evento) || {}).n || ''}`,
      `• Invitados: ${datos(E)}`,
      E.estilo ? `• Colores: ${E.estilo.toLowerCase()}` : '',
      pers.length ? `• Así lo quiero: ${pers.join(' · ')}` : '',
      ...extra,
      '¿Me ayudan a reservar?'].filter(Boolean).join('\n');
  }
  const wa = txt => `https://wa.me/${CFG.whatsapp || ''}?text=${encodeURIComponent(txt)}`;

  /* ---------- lo que se puede personalizar ---------- */
  const OPC = {
    toldo: { campo: 'toldo', clave: 'var', n: 'Toldo', ops: [['velo', 'Telas de colores'], ['cortinas', 'Cortinas blancas'], ['marco', 'Marco forrado'], ['luces', 'Luces y banderines'], ['velas', 'Velas de sombra'], ['franjas', 'Toldo a rayas'], ['circo', 'Carpa de circo']] },
    pista: { campo: 'pista', clave: 'forma', n: 'Pista', ops: [['semi', 'Medio círculo'], ['circulo', 'Círculo'], ['trapecio', 'Trapecio'], ['rect', 'Rectángulo']] },
    mesatorta: { campo: 'mesatorta', clave: 'var', n: 'Mesa de la torta', ops: [['clasica', 'Clásica'], ['redonda', 'Panel redondo'], ['organico', 'Nube de globos'], ['flecos', 'Cortina de flecos']], texto: v => v !== 'clasica' },
    entrada: { campo: 'entrada', clave: 'var', n: 'Entrada', ops: [['columnas', 'Columnas de globos'], ['arco', 'Arco de globos'], ['letrero', 'Letrero de bienvenida'], ['marco', 'Marco con globos']], texto: v => v === 'letrero' || v === 'marco' },
    mesaBaja: { campo: 'mesaN', clave: 'var', n: 'Mesas de los chicos', ops: [['cojines', 'Cojines en el piso'], ['puffs', 'Puffs'], ['picnic', 'Bancas de picnic']] },
  };
  const ESTILOS = [['', 'Como la temática'], ['Pastel', 'Pastel'], ['Elegante', 'Elegante'], ['Natural', 'Natural'], ['Minimalista', 'Minimalista']];
  function actual(E, op, plan) {
    const c = E.custom[op.campo];
    if (c && c[op.clave]) return c[op.clave];
    if (op.campo === 'pista') return plan.forma;
    if (op.campo === 'mesaN') return plan.bancas ? 'picnic' : 'cojines';
    if (op.campo === 'entrada') return E.sel.arco ? 'arco' : 'columnas';
    return op.ops[0][0];
  }
  const q = new URLSearchParams(location.search);
  const buscar = id => PAQ.find(x => x.id === id) || PAQ.find(x => x.fam.id === id);

  /* ---------- la vitrina (paquetes.html): para quién, la temática, el personaje, la talla y la vista previa ---------- */
  const raiz = $('[data-paquetes]');
  if (raiz) {
    let G = 'todos', P = PAQ.find(x => x.para === G), T = P.talla;
    const famsEl = $('[data-paq-fams]', raiz), subsEl = $('[data-paq-subs]', raiz), paraEl = $('[data-paq-para]', raiz), tallasEl = $('[data-paq-tallas]', raiz), sec = raiz.closest('.paq-sec') || raiz;
    if (q.get('p') && buscar(q.get('p'))) { P = buscar(q.get('p')); G = P.para; T = MAX[q.get('t')] ? q.get('t') : P.talla; }
    const delGrupo = f => PAQ.filter(x => x.fam === f && x.para === G);
    paraEl.innerHTML = GRUPOS.map(([g, n]) => `<button type="button" class="paq-g" data-g="${g}" aria-pressed="false"><i class="bur" aria-hidden="true"></i>${n}</button>`).join('');
    tallasEl.innerHTML = TALLAS.map(([t, m]) => `<button type="button" class="paq-talla" data-t="${t}" aria-pressed="false"><b>${t}</b><span>hasta ${m} personas</span></button>`).join('');
    const pintarFams = () => {
      sec.dataset.para = G;
      $$('[data-g]', paraEl).forEach(b => b.setAttribute('aria-pressed', b.dataset.g === G));
      famsEl.innerHTML = FAM.filter(f => delGrupo(f).length).map(f => { const l = delGrupo(f); return `<button type="button" class="paq-fam" data-fam="${f.id}" aria-pressed="false"><span class="paq-pal">${l[0].E.colores.slice(0, 3).map(c => `<i style="background:${c}"></i>`).join('')}</span>${esc(f.n)}${f.edades ? `<small>${f.edades}</small>` : ''}</button>`; }).join('');
    };
    const pintarSubs = () => {
      $('[data-paq-subs-tit]', raiz).textContent = P.fam.personajes ? 'Elige el personaje' : 'Elige el estilo';
      subsEl.innerHTML = delGrupo(P.fam).map(x => `<button type="button" class="chip" data-sub="${x.id}" aria-pressed="${P.id === x.id}">${esc(x.n)}</button>`).join('');
      $$('[data-fam]', famsEl).forEach(b => b.setAttribute('aria-pressed', b.dataset.fam === P.fam.id));
      $$('[data-t]', tallasEl).forEach(b => b.setAttribute('aria-pressed', b.dataset.t === T));
    };
    pintarFams();
    const mostrar = () => {
      pintarSubs();
      const E = conTalla(P, T), plan = PLAN_ZONAS.armar(E), pal = PLAN_FIESTA.paleta(E);
      window.CN_PAQUETE = { E, plan, pal };
      document.dispatchEvent(new CustomEvent('cn:paquete', { detail: window.CN_PAQUETE }));
      const info = $('[data-paq-info]', raiz);
      info.classList.add('cambia');
      setTimeout(() => {
        $('[data-paq-fam-n]', raiz).textContent = P.fam.n;
        $('[data-paq-tit]', raiz).textContent = P.n;
        $('[data-paq-datos]', raiz).textContent = `Talla ${T} · ${datos(E)}`;
        $('[data-paq-pal]', raiz).innerHTML = pal.map(c => `<i style="background:${c}"></i>`).join('');
        const pj = $('[data-paq-personajes]', raiz); pj.hidden = !P.fam.personajes; pj.textContent = P.fam.personajes ? `Personajes: ${P.fam.personajes}.` : '';
        $('[data-paq-incluye]', raiz).innerHTML = incluye(P, E).map(x => `<li${x.foto ? '' : ' class="sin-foto"'}>${x.foto ? `<img src="${FOTO(x.foto)}" alt="" loading="lazy" width="200" height="200">` : '<i aria-hidden="true"></i>'}<div><b>${esc(x.tit)}</b><span>${esc(x.txt)}</span></div></li>`).join('');
        $('[data-paq-wa]', raiz).href = wa(mensaje(P, E, null, [`• Incluye: ${incluye(P, E).map(x => x.tit.toLowerCase()).join(', ')}`]));
        $('[data-paq-personalizar]', raiz).href = `personalizar.html?p=${P.id}&t=${T}`;
        info.classList.remove('cambia');
      }, 160);
    };
    paraEl.addEventListener('click', e => { const b = e.target.closest('[data-g]'); if (!b || b.dataset.g === G) return; G = b.dataset.g; P = PAQ.find(x => x.para === G); T = P.talla; pintarFams(); mostrar(); });
    famsEl.addEventListener('click', e => { const b = e.target.closest('[data-fam]'); if (!b) return; P = PAQ.find(x => x.fam.id === b.dataset.fam && x.para === G); T = P.talla; mostrar(); });
    subsEl.addEventListener('click', e => { const b = e.target.closest('[data-sub]'); if (!b) return; P = PAQ.find(x => x.id === b.dataset.sub); mostrar(); });
    tallasEl.addEventListener('click', e => { const b = e.target.closest('[data-t]'); if (!b) return; T = b.dataset.t; mostrar(); });
    mostrar();
  }

  /* ---------- Personalizar (personalizar.html): el paquete en grande; cada cosa se toca y se abre sola ---------- */
  const est = $('#estudio');
  // en celular la página pide abrirse en la computadora (personalizar.html no carga la vista 3D): aquí no hay nada que armar
  if (!est || matchMedia('(max-width: 860px)').matches) return;
  const P = buscar(q.get('p')) || PAQ[0];
  const escena = $('.est-escena .vista3d', est), panel = $('[data-est-pieza]', est), PR = window.CN_PRECIOS;
  let E = conTalla(P, MAX[q.get('t')] ? q.get('t') : P.talla), plan = null, pal = null, elegido = null;
  const nombreTipo = t => ({ mesaBaja: 'Mesas de los chicos', mesaA: 'Mesas de los papás', banca: 'Bancas para las nanas', mesatorta: 'Mesa de la torta', pista: 'Pista', toldo: 'Toldo', entrada: 'Entrada', escenario: 'Escenario del show', telon: 'Telón' }[t]);
  const precioTxt = () => {
    if (!PR) return '';
    const r = PR.estimar(E.sel, K);
    return r.n ? (r.lo === r.hi ? PR.soles(r.lo) : `${PR.soles(r.lo)} – ${PR.soles(r.hi)}`) : '';
  };
  function emitir() {
    plan = PLAN_ZONAS.armar(E); pal = PLAN_FIESTA.paleta(E);
    window.CN_ESTUDIO = { E, plan, pal };
    document.dispatchEvent(new CustomEvent('cn:estudio', { detail: window.CN_ESTUDIO }));
    const pr = precioTxt();
    $('[data-est-wa]', est).href = wa(mensaje(P, E, plan, [`• Incluye: ${incluye(P, E).map(x => x.tit.toLowerCase()).join(', ')}`, pr && `• Cotización estimada en la web: ${pr}`]));
    $('[data-est-cifras]', est).textContent = `${datos(E)} · unos ${plan.area > 300 ? Math.round(plan.area / 50) * 50 : Math.round(plan.area / 10) * 10}\u00a0m²`;
    const pe = $('[data-est-precio]', est); pe.hidden = !pr; if (pr) $('b', pe).textContent = pr;
    try { localStorage.setItem('cn-fiesta-v1', JSON.stringify({ ...E, tamano: '' })); } catch (e) { /* sin almacenamiento */ }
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
  $('[data-est-estilo]', est).innerHTML = ESTILOS.map(([k, n]) => `<button type="button" class="chip chip-s" data-estilo="${k}" aria-pressed="${k === E.estilo}">${n}</button>`).join('');
  $('[data-est-estilo]', est).addEventListener('click', e => { const b = e.target.closest('[data-estilo]'); if (!b) return; E.estilo = b.dataset.estilo; $$('[data-estilo]', est).forEach(x => x.setAttribute('aria-pressed', x === b)); emitir(); if (elegido) elegir(elegido.tipo, elegido.i); });
  let tNom = 0;
  $('[data-est-nombre]', est).addEventListener('input', e => { clearTimeout(tNom); tNom = setTimeout(() => { E.nombreNino = e.target.value.trim().slice(0, 24); emitir(); if (elegido) elegir(elegido.tipo, elegido.i); }, 450); });
  $$('[data-est-num]', est).forEach(inp => inp.addEventListener('change', () => { const k = inp.dataset.estNum, v = Math.max(k === 'ninos' ? 5 : 0, Math.min(200, Math.round(+inp.value || 0))); inp.value = v; E[k] = v; emitir(); }));

  $('[data-est-fam]', est).textContent = P.fam.n;
  $('[data-est-tit]', est).textContent = P.n;
  $('[data-est-nombre]', est).closest('label').hidden = E.evento !== 'cumple';
  $$('[data-est-num]', est).forEach(inp => { inp.value = E[inp.dataset.estNum]; });
  $('[data-est-volver]', est).href = `paquetes.html?p=${P.id}&t=${E.talla}`;
  document.title = `Personalizar ${P.fam.n === P.n ? P.n : P.fam.n + ' · ' + P.n} · Casa Nube`;
  emitir(); elegir('toldo');
})();
