/* Casa Nube · Fiestas de ejemplo (fiestas.html) y fiestas para empezar en "Arma tu fiesta" (cotiza.html?ej=futbol).
   Cada una es un estado completo del armador: celebración, temática, invitados, lugar y lo elegido.
   Son propuestas de ejemplo: la familia la personaliza en el armador. */
window.EJEMPLOS = [
  { id: 'futbol', titulo: 'Cumpleaños de fútbol', boton: 'Personalizar mi fiesta de fútbol', datos: '80 niños y 80 adultos · club con cancha',
    E: { evento: 'cumple', edad: '8', temaKey: 'futbol', tema: 'Fútbol', ninos: 80, adultos: 80, lugar: 'club', tamano: '',
      sel: { futbol: ['Partido'], animadoras: true, horaloca: true, dj: true, 'inflable': ['Con obstáculos'], carritos: ['Canchita'], hotdogs: true, hamburguesas: true, parrilla: true, decotematica: true, photocall: true, mesatorta: true, torta: true, bebidas: true, medallas: true } } },
  { id: 'dinosaurios', titulo: 'Cumpleaños de dinosaurios', boton: 'Personalizar mi fiesta de dinosaurios', datos: '40 niños y 40 adultos · local de eventos',
    E: { evento: 'cumple', edad: '5', temaKey: 'dinosaurios', tema: 'Dinosaurios', ninos: 40, adultos: 40, lugar: 'local', tamano: '',
      sel: { mago: true, animadoras: true, horaloca: true, dj: true, inflable: ['Castillo'], tesoro: true, pintacaritas: true, carritos: ['Algodón de azúcar', 'Canchita'], decotematica: true, arco: true, figuras: true, pinata: true, mesatorta: true, torta: true, cupcakes: true } } },
  { id: 'ciencia', titulo: 'Cumpleaños de ciencia loca', boton: 'Personalizar mi fiesta de ciencia loca', datos: '20 niños y 20 adultos · jardín de casa',
    E: { evento: 'cumple', edad: '9', temaKey: 'ciencia', tema: 'Ciencia loca', ninos: 20, adultos: 20, lugar: 'jardin', tamano: '',
      sel: { ciencia: true, talleres: ['Slime'], burbujas: true, sonido: true, carritos: ['Raspadilla'], decotematica: true, photocall: true, mesatorta: true, torta: true, invitaciones: ['Digitales'] } } },
  { id: 'gamer', titulo: 'Cumpleaños gamer', boton: 'Personalizar mi fiesta gamer', datos: '100 niños y 40 adultos · local de eventos',
    E: { evento: 'cumple', edad: '10', temaKey: 'gamer', tema: 'Gamer', ninos: 100, adultos: 40, lugar: 'local', tamano: '',
      sel: { gamer: true, camiongamer: true, vr: true, karaoke: true, dj: true, minidisco: true, robotled: true, horaloca: true, carritos: ['Canchita'], hotdogs: true, pizzas: true, hamburguesas: true, cabina360: true, neon: true, decotematica: true, mesatorta: true, torta: true } } },
  { id: 'primer', titulo: 'Primer añito arcoíris', boton: 'Personalizar mi primer añito', datos: '30 niños y 40 adultos · jardín',
    E: { evento: 'cumple', edad: '1', temaKey: 'arcoiris', tema: 'Arcoíris y nubes', ninos: 30, adultos: 40, lugar: 'jardin', tamano: '', estilo: 'Pastel',
      sel: { titeres: true, burbujas: true, softplay: true, bebes: true, inflable: ['Para bebés'], animadoras: true, carritos: ['Algodón de azúcar', 'Mini donuts'], mesadulces: true, decotematica: true, arco: true, helio: true, mesatorta: true, torta: true, centros: true, bocaditos: true, comidaadultos: true, lounge: true, fotografo: true } } },
  { id: 'princesas', titulo: 'Cumpleaños de princesas', boton: 'Personalizar mi fiesta de princesas', datos: '60 niños y 60 adultos · local de eventos',
    E: { evento: 'cumple', edad: '6', temaKey: 'reino', tema: 'Reino encantado', ninos: 60, adultos: 60, lugar: 'local', tamano: '',
      sel: { showprincesas: true, princesas: true, mago: true, globoflexia: true, animadoras: true, horaloca: true, dj: true, inflable: ['Castillo', 'Tobogán'], carritos: ['Algodón de azúcar', 'Helados'], galletas: true, cupcakes: true, decotematica: true, arco: true, trono: true, photocall: true, mesatorta: true, torta: true, centros: true, comidaadultos: true, fotografo: true } } },
  { id: 'heroes', titulo: 'Cumpleaños de superhéroes', boton: 'Personalizar mi fiesta de superhéroes', datos: '100 niños y 100 adultos · club',
    E: { evento: 'cumple', edad: '7', temaKey: 'heroes', tema: 'Superhéroes', ninos: 100, adultos: 100, lugar: 'club', tamano: '',
      sel: { heroesvivo: true, concursos: true, animadoras: true, horaloca: true, dj: true, circuito: true, inflable: ['Con obstáculos', 'Castillo'], carritos: ['Canchita', 'Churros'], hotdogs: true, cupcakes: true, decotematica: true, photocall: true, mesatorta: true, torta: true, cabina360: true, parrilla: true, fotografo: true } } },
  { id: 'baby', titulo: 'Baby shower', boton: 'Personalizar mi baby shower', datos: '10 niños y 50 adultos · local de eventos',
    E: { evento: 'baby', edad: '', temaKey: '', tema: 'Oh, baby', ninos: 10, adultos: 50, lugar: 'local', tamano: '', estilo: 'Pastel',
      sel: { juegosbaby: true, mesaregalos: true, mesadulces: true, galletas: true, bocaditos: true, decotematica: true, arco: true, helio: true, photocall: true, neon: true, mesatorta: true, torta: true, comidaadultos: true, bebidas: true, lounge: true, centros: true, fotografo: true, mozos: true } } },
];
