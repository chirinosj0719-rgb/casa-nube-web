/* Casa Nube · Modelos de fiesta para empezar en "Arma tu fiesta" (cotiza.html?ej=futbol).
   Cada uno es un estado completo del armador: celebración, edad, temática, invitados, lugar y lo elegido.
   v10 (15/12): rehechos con tamaños de fiesta reales (como las tallas de los paquetes: S hasta 40, M hasta 70,
   L hasta 100 personas), edades para los más grandes, princesas, bautizo y fiesta neón.
   `corto` es el texto del botón en el armador. Son modelos: la familia los cambia en el armador. */
window.EJEMPLOS = [
  { id: 'futbol', corto: 'Fútbol · 8 años', titulo: 'Cumpleaños de fútbol', boton: 'Personalizar mi fiesta de fútbol', datos: '45 niños y 35 adultos · club con cancha',
    E: { evento: 'cumple', edad: '8', temaKey: 'futbol', tema: 'Fútbol', ninos: 45, adultos: 35, lugar: 'club', tamano: '',
      sel: { futbol: ['Partido', 'Penales y retos'], animadoras: true, horaloca: true, dj: true, inflable: ['Con obstáculos'], carritos: ['Canchita', 'Raspadilla'], hamburguesas: true, bebidas: true, comidaadultos: true, decotematica: true, photocall: true, mesatorta: true, torta: true, medallas: true } } },
  { id: 'dinosaurios', corto: 'Dinosaurios · 5 años', titulo: 'Cumpleaños de dinosaurios', boton: 'Personalizar mi fiesta de dinosaurios', datos: '30 niños y 30 adultos · jardín de casa',
    E: { evento: 'cumple', edad: '5', temaKey: 'dinosaurios', tema: 'Dinosaurios', ninos: 30, adultos: 30, lugar: 'jardin', tamano: '',
      sel: { animadoras: true, horaloca: true, tesoro: true, pintacaritas: true, inflable: ['Castillo'], carritos: ['Algodón de azúcar', 'Canchita'], bocaditos: true, bebidas: true, decotematica: true, arco: true, figuras: true, pinata: true, mesatorta: true, torta: true, cupcakes: true, sorpresas: true } } },
  { id: 'princesas', corto: 'Princesas · 6 años', titulo: 'Cumpleaños de princesas', boton: 'Personalizar mi fiesta de princesas', datos: '50 niños y 40 adultos · local de eventos',
    E: { evento: 'cumple', edad: '6', temaKey: 'princesas', tema: 'Princesas', ninos: 50, adultos: 40, lugar: 'local', tamano: '',
      sel: { showprincesas: true, animadoras: true, horaloca: true, globoflexia: true, glitter: true, inflable: ['Castillo'], carritos: ['Algodón de azúcar', 'Helados'], bocaditos: true, bebidas: true, comidaadultos: true, decotematica: true, arco: true, trono: true, photocall: true, mesatorta: true, torta: true, cupcakes: true, galletas: true, fotografo: true, recuerdos: true } } },
  { id: 'heroes', corto: 'Superhéroes · 7 años', titulo: 'Cumpleaños de superhéroes', boton: 'Personalizar mi fiesta de superhéroes', datos: '70 niños y 60 adultos · club',
    E: { evento: 'cumple', edad: '7', temaKey: 'heroes', tema: 'Superhéroes', ninos: 70, adultos: 60, lugar: 'club', tamano: '',
      sel: { heroesvivo: true, animadoras: true, horaloca: true, concursos: true, circuito: true, inflable: ['Con obstáculos', 'Castillo'], dj: true, carritos: ['Canchita', 'Churros'], hotdogs: true, bebidas: true, comidaadultos: true, decotematica: true, photocall: true, mesatorta: true, torta: true, cupcakes: true, accesorios: true, fotografo: true } } },
  { id: 'gamer', corto: 'Videojuegos · 11 años', titulo: 'Cumpleaños de videojuegos', boton: 'Personalizar mi fiesta de videojuegos', datos: '30 niños y 15 adultos · local de eventos',
    E: { evento: 'cumple', edad: '11', temaKey: 'gamer', tema: 'Videojuegos', ninos: 30, adultos: 15, lugar: 'local', tamano: '',
      sel: { gamer: true, vr: true, lasertag: true, karaoke: true, dj: true, minidisco: true, robotled: true, horaloca: true, carritos: ['Canchita'], pizzas: true, bebidas: true, decotematica: true, neon: true, mesatorta: true, torta: true, cabina360: true } } },
  { id: 'neon', corto: 'Fiesta neón · 13 años', titulo: 'Fiesta neón de 13 años', boton: 'Personalizar mi fiesta neón', datos: '40 invitados y 10 adultos · local de eventos',
    E: { evento: 'cumple', edad: '13', temaKey: '', tema: 'Fiesta neón', ninos: 40, adultos: 10, lugar: 'local', tamano: '', estilo: 'Colorida',
      sel: { dj: true, minidisco: true, robotled: true, horaloca: true, karaoke: true, glitter: true, hamburguesas: true, bebidas: true, mesadulces: true, decotematica: true, neon: true, lucesdeco: true, mesatorta: true, torta: true, fotocabina: true, cabina360: true } } },
  { id: 'primer', corto: 'Primer añito', titulo: 'Primer añito de ositos', boton: 'Personalizar mi primer añito', datos: '25 niños y 40 adultos · jardín',
    E: { evento: 'cumple', edad: '1', temaKey: '', tema: 'Ositos', ninos: 25, adultos: 40, lugar: 'jardin', tamano: '', estilo: 'Pastel',
      sel: { titeres: true, burbujas: true, softplay: true, bebes: true, carritos: ['Algodón de azúcar', 'Mini donuts'], mesadulces: true, bocaditos: true, comidaadultos: true, bebidas: true, decotematica: true, arco: true, helio: true, mesatorta: true, torta: true, lounge: true, fotografo: true, recuerdos: true } } },
  { id: 'baby', corto: 'Baby shower', titulo: 'Baby shower', boton: 'Personalizar mi baby shower', datos: '5 niños y 45 adultos · local de eventos',
    E: { evento: 'baby', edad: '', temaKey: '', tema: 'Oh baby', ninos: 5, adultos: 45, lugar: 'local', tamano: '', estilo: 'Pastel',
      sel: { juegosbaby: true, mesaregalos: true, mesadulces: true, galletas: true, bocaditos: true, comidaadultos: true, bebidas: true, decotematica: true, arco: true, helio: true, photocall: true, mesatorta: true, torta: true, centros: true, lounge: true, mozos: true, fotografo: true } } },
  { id: 'bautizo', corto: 'Bautizo', titulo: 'Bautizo en blanco y dorado', boton: 'Personalizar mi bautizo', datos: '15 niños y 50 adultos · local de eventos',
    E: { evento: 'bautizo', edad: '', temaKey: '', tema: 'Blanco y dorado', ninos: 15, adultos: 50, lugar: 'local', tamano: '', estilo: 'Elegante',
      sel: { animadoras: true, decotematica: true, arco: true, centros: true, mesatorta: true, torta: true, mesadulces: true, bocaditos: true, comidaadultos: true, bebidas: true, manteleria: true, mozos: true, lounge: true, fotografo: true, recuerdos: true } } },
];
