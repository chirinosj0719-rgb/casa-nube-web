/* Casa Nube · Vista previa 3D de la fiesta (Three.js r170, licencia MIT, en assets/js/vendor/).
   Referencias del dueño: hotlunch.co (objetos redondeados de colores, como juguetes, sobre un piso neutro)
   y arrova.eu (escena en perspectiva isométrica con líneas finas; cada objeto aparece al elegirlo).
   Escucha "cn:fiesta" (armar.js) y dibuja el plan de plan-fiesta.js. Arrastrar gira la escena.
   Sin 3D en el navegador: plano visto desde arriba. ?estatico o prefers-reduced-motion: sin animaciones. */
import * as THREE from './vendor/three.module.min.js';

// Cada caja con data-vista3d (o #vista3d) es una vista previa. data-evento y data-global dicen de dónde sale el plan
// (por defecto "cn:fiesta" y window.CN_FIESTA, los del armador); data-modo="fotos" fotografía cada objeto por separado.
new Set(document.querySelectorAll('#vista3d, [data-vista3d]')).forEach(iniciar);

function iniciar(caja) {
  const EV = caja.dataset.evento || 'cn:fiesta', GLOBAL = caja.dataset.global || 'CN_FIESTA', FOTOS = caja.dataset.modo === 'fotos';
  // data-seleccion: tocar un objeto lo elige (evento cn:elegir); data-auto: gira solo (la vista de una sola pieza)
  const SELEC = caja.hasAttribute('data-seleccion'), AUTO = caja.hasAttribute('data-auto');
  const quieto = /[?&]estatico/.test(location.search) || matchMedia('(prefers-reduced-motion: reduce)').matches;
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power', preserveDrawingBuffer: FOTOS });
  } catch (e) { return respaldo(caja); }
  const movil = matchMedia('(max-width: 860px)').matches;
  renderer.setPixelRatio(Math.min(devicePixelRatio, movil ? 1.75 : 2));
  /* v10 (15/12): estilo mate, como las piezas de hotlunch.co que pidió el dueño. Sombras VSM muy difuminadas,
     tono neutro, materiales sin brillo y bordes gordos y redondeados; sin líneas de contorno ni cuadrícula. */
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.VSMShadowMap;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1;
  caja.querySelector('.vista-carga')?.remove();
  caja.prepend(renderer.domElement);
  caja.dataset.estado = 'listo';

  /* ---------- escena, cámara y luces ---------- */
  const escena = new THREE.Scene();
  const mundo = new THREE.Group();
  escena.add(mundo);
  const AZ = Math.PI / 4;
  let EL = .6, elObj = .6;
  const cam = new THREE.OrthographicCamera(-10, 10, 10, -10, .1, 500);
  const DIST = 160;
  const ponerCam = () => { cam.position.set(Math.sin(AZ) * Math.cos(EL) * DIST, Math.sin(EL) * DIST, Math.cos(AZ) * Math.cos(EL) * DIST); cam.lookAt(0, 0, 0); };
  ponerCam();
  /* v12 (17/12, "más realista, pero 3D de juguete"): un estudio de luz como el de las ilustraciones de temáticas
     (05_web/ilus3d/motor.js): domo con degradé y tres softbox que dan reflejos suaves al plástico, y una luz cenital
     que deja la sombra de contacto debajo de cada pieza. */
  {
    const amb = new THREE.Scene(), domo = new THREE.SphereGeometry(20, 32, 16), cols = [], p = domo.attributes.position;
    const arriba = new THREE.Color('#FFFFFF'), abajo = new THREE.Color('#C9D6E6');
    for (let i = 0; i < p.count; i++) { const t = (p.getY(i) / 20 + 1) / 2, c = abajo.clone().lerp(arriba, Math.pow(t, .8)); cols.push(c.r, c.g, c.b); }
    domo.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
    amb.add(new THREE.Mesh(domo, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide })));
    const sb = (x, y, z, w, h, k) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(k, k, k), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); amb.add(m); };
    sb(-8, 12, 8, 10, 6, 3.2); sb(10, 6, 6, 6, 8, 1.6); sb(0, 8, -12, 12, 4, 1.4);
    const pm = new THREE.PMREMGenerator(renderer); escena.environment = pm.fromScene(amb, .04).texture; pm.dispose();
  }
  escena.add(new THREE.HemisphereLight(0xffffff, 0xc4d2e6, 1.15));
  const sol = new THREE.DirectionalLight(0xfff3e4, 2.2);
  sol.position.set(-16, 30, 20);
  sol.castShadow = true;
  sol.shadow.mapSize.set(movil ? 1024 : 2048, movil ? 1024 : 2048);
  sol.shadow.radius = 22; sol.shadow.blurSamples = 25;
  sol.shadow.bias = -.0004; sol.shadow.normalBias = .02;
  escena.add(sol, sol.target);
  const cenital = new THREE.DirectionalLight(0xffffff, .45); cenital.position.set(1, 40, 2); cenital.castShadow = !movil;
  cenital.shadow.mapSize.set(1024, 1024); cenital.shadow.radius = 26; cenital.shadow.blurSamples = 20; cenital.shadow.bias = -.0004; cenital.shadow.normalBias = .03;
  escena.add(cenital, cenital.target);
  // luz de relleno cálida desde un costado y una luz de borde desde atrás: las formas se leen sin contornos
  const relleno = new THREE.DirectionalLight(0xe6f0ff, .45); relleno.position.set(30, 4, 24);
  const borde = new THREE.DirectionalLight(0xffffff, .8); borde.position.set(6, 20, -40);
  escena.add(relleno, borde);

  /* ---------- materiales y formas ---------- */
  // colores planos de la marca: cielo #4A9BEA, sol #FFC83D, rosa #FF7DB0, menta #3FCF9B, mandarina #FF8A3D, tinta #13284A
  const B = '#FFFFFF', T = '#13284A', MADERA = '#E7BE92', METAL = '#CBD7E6', OSCURO = '#2B3A57', ROJO = '#F2665C', SOLC = '#FFC83D';
  const PIELES = ['#F1C9A5', '#D9A07A', '#A86F4C', '#E8B48F'];
  const MATS = new Map(), GEO = new Map();
  // plástico de juguete: mate, con un barniz muy suave que toma los reflejos del estudio; lo que es tela (rugosidad alta) va sin
  // barniz y con pelusa. En celular, material simple (más liviano).
  const mat = (c, o) => {
    const k = c + (o ? JSON.stringify(o) : '');
    if (!MATS.has(k)) {
      const tela = o && o.roughness >= .9 && !o.transparent;
      const p = { color: c, roughness: .6, metalness: 0, envMapIntensity: .8, ...o };
      if (!p.transparent && !p.emissive) p.metalness = 0;
      if (movil) MATS.set(k, new THREE.MeshStandardMaterial(p));
      else MATS.set(k, new THREE.MeshPhysicalMaterial(tela ? { ...p, sheen: .5, sheenRoughness: .8, sheenColor: new THREE.Color(c).lerp(new THREE.Color('#FFFFFF'), .5) } : p.transparent || p.emissive ? p : { clearcoat: .25, clearcoatRoughness: .5, ...p }));
    }
    return MATS.get(k);
  };
  const brillo = c => mat(c, { emissive: c, emissiveIntensity: .9, roughness: .4 });
  const cristal = c => mat(c, { transparent: true, opacity: .35, roughness: .1, depthWrite: false });
  const geo = (k, f) => { if (!GEO.has(k)) GEO.set(k, f()); return GEO.get(k); };
  const r2 = n => Math.round(n * 100) / 100;

  function malla(g, ge, m, x = 0, y = 0, z = 0, bordes = false) {
    const me = new THREE.Mesh(ge, m);
    me.position.set(x, y, z); me.castShadow = true; me.receiveShadow = true;
    g.add(me); return me; // v10: sin líneas de contorno (el parámetro bordes ya no dibuja nada)
  }
  // normales suaves: se juntan los vértices que caen en el mismo punto (los bordes biselados quedan como goma, sin facetas)
  function suavizar(ge) {
    const pos = ge.attributes.position, n = pos.count, acc = new Map(), keys = new Array(n);
    const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), e1 = new THREE.Vector3(), e2 = new THREE.Vector3();
    for (let i = 0; i < n; i++) keys[i] = Math.round(pos.getX(i) * 400) + ',' + Math.round(pos.getY(i) * 400) + ',' + Math.round(pos.getZ(i) * 400);
    for (let i = 0; i + 2 < n; i += 3) {
      a.fromBufferAttribute(pos, i); b.fromBufferAttribute(pos, i + 1); c.fromBufferAttribute(pos, i + 2);
      e1.subVectors(c, b); e2.subVectors(a, b); e1.cross(e2);
      for (let k = 0; k < 3; k++) { const key = keys[i + k]; const v = acc.get(key); if (v) v.add(e1); else acc.set(key, e1.clone()); }
    }
    const nor = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { const v = acc.get(keys[i]).clone().normalize(); nor[i * 3] = v.x; nor[i * 3 + 1] = v.y; nor[i * 3 + 2] = v.z; }
    ge.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
    return ge;
  }
  function geoCaja(w, h, d, r) {
    w = r2(w); h = r2(h); d = r2(d);
    // bisel gordo (mate v10): hasta un tercio del alto, sin pasar de un cuarto del ancho
    const b = r2(Math.min(.32, h * .36, w * .24, d * .24));
    r = r2(Math.max(0, Math.min(r, w / 2 - b - .01, d / 2 - b - .01)));
    return geo(`c${w},${h},${d},${r}`, () => {
      const sw = w - 2 * b, sd = d - 2 * b, x = -sw / 2, y = -sd / 2, s = new THREE.Shape();
      if (r > .01) {
        s.moveTo(x + r, y); s.lineTo(x + sw - r, y); s.quadraticCurveTo(x + sw, y, x + sw, y + r); s.lineTo(x + sw, y + sd - r);
        s.quadraticCurveTo(x + sw, y + sd, x + sw - r, y + sd); s.lineTo(x + r, y + sd); s.quadraticCurveTo(x, y + sd, x, y + sd - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
      } else { s.moveTo(x, y); s.lineTo(x + sw, y); s.lineTo(x + sw, y + sd); s.lineTo(x, y + sd); s.lineTo(x, y); }
      const ge = new THREE.ExtrudeGeometry(s, { depth: Math.max(.005, h - 2 * b), bevelEnabled: b > .004, bevelThickness: b, bevelSize: b, bevelSegments: b > .05 ? 10 : 5, curveSegments: 8 });
      ge.rotateX(-Math.PI / 2); ge.translate(0, b - h / 2, 0); return suavizar(ge);
    });
  }
  // y = base sobre el piso del objeto
  const caja3 = (g, w, h, d, c, x = 0, y = 0, z = 0, r = Math.min(w, d) * .2, bordes = true) => malla(g, geoCaja(w, h, d, r), typeof c === 'string' ? mat(c) : c, x, y + h / 2, z, bordes);
  // cilindro con los cantos redondeados (torno); los palitos finos siguen siendo cilindros simples
  function geoCil(rt, rb, h, seg) {
    const e = Math.min(rt, rb, h / 2) * .42;
    if (Math.min(rt, rb) < .1 || h < .06 || e < .025) return new THREE.CylinderGeometry(rt, rb, h, seg);
    const pts = [new THREE.Vector2(0, -h / 2)], arco = (cx, cy, a0, a1) => { for (let i = 0; i <= 6; i++) { const a = a0 + (a1 - a0) * i / 6; pts.push(new THREE.Vector2(cx + Math.cos(a) * e, cy + Math.sin(a) * e)); } };
    arco(rb - e, -h / 2 + e, -Math.PI / 2, 0);
    arco(rt - e, h / 2 - e, 0, Math.PI / 2);
    pts.push(new THREE.Vector2(0, h / 2));
    return new THREE.LatheGeometry(pts, Math.max(seg, 24));
  }
  const cil = (g, rt, rb, h, c, x = 0, y = 0, z = 0, seg = 22, bordes = false) => malla(g, geo(`y${r2(rt)},${r2(rb)},${r2(h)},${seg}`, () => geoCil(rt, rb, h, seg)), typeof c === 'string' ? mat(c) : c, x, y + h / 2, z, bordes);
  const esf = (g, r, c, x = 0, y = 0, z = 0, seg = 16) => malla(g, geo(`s${r2(r)},${seg}`, () => new THREE.SphereGeometry(r, seg, Math.round(seg * .7))), typeof c === 'string' ? mat(c) : c, x, y, z);
  const cono = (g, r, h, c, x = 0, y = 0, z = 0, seg = 18) => malla(g, geo(`k${r2(r)},${r2(h)},${seg}`, () => new THREE.ConeGeometry(r, h, seg)), typeof c === 'string' ? mat(c) : c, x, y + h / 2, z);
  const aro = (g, R, r, c, x = 0, y = 0, z = 0, arco = Math.PI * 2) => malla(g, geo(`t${r2(R)},${r2(r)},${r2(arco)}`, () => new THREE.TorusGeometry(R, r, 10, 36, arco)), typeof c === 'string' ? mat(c) : c, x, y, z);
  const capsula = (g, r, l, c, x = 0, y = 0, z = 0) => malla(g, geo(`p${r2(r)},${r2(l)}`, () => new THREE.CapsuleGeometry(r, l, 5, 12)), typeof c === 'string' ? mat(c) : c, x, y + l / 2 + r, z);
  const grupo = (padre, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); padre.add(g); return g; };
  const animar = (o, f) => { (o.userData.ticks ||= []).push(f); return o; };

  // persona (v15, 17/12, el dueño: "personajes más realistas"): figura de juguete articulada, como las de hotlunch.co:
  // piernas con zapatos, polera con hombros redondos, brazos que se balancean, cuello, cabeza con pelo y ojos.
  // Mide lo mismo que la de antes (la cabeza sigue en y = 1.02·s, radio .19·s), así los accesorios de cada show calzan.
  // s = escala (los niños son más chicos y tienen la cabeza un poco más grande); op.pelo: false para gorros que la tapan.
  let nPiel = 0, nPelo = 0;
  const PELOS = ['#3B2A20', '#6B4A2F', '#1F1A17', '#A8743F', '#2A1D14', '#5A3A22'];
  function persona(g, x, z, cuerpo, s = 1, y = 0, op = {}) {
    const p = grupo(g, x, y, z), nino = s < .8, piel = PIELES[nPiel++ % PIELES.length], pelo = op.pelo || PELOS[nPelo++ % PELOS.length];
    const pant = op.pant || (cuerpo === T || cuerpo === OSCURO ? '#22304A' : nino ? '#3E5C8A' : '#33415C');
    // piernas y zapatos; sentado (op.sentado), los muslos van hacia adelante y las canillas bajan al piso (el grupo va
    // a la altura del asiento menos .36·s)
    [-1, 1].forEach(l => {
      if (op.sentado) {
        const mu = capsula(p, .07 * s, .2 * s, pant, l * .085 * s, .4 * s, 0); mu.rotation.x = Math.PI / 2; mu.position.set(l * .085 * s, .4 * s, .17 * s);
        capsula(p, .06 * s, op.sentado - .1 * s, pant, l * .085 * s, .4 * s - op.sentado, .32 * s);
        const zp = esf(p, .075 * s, '#2B2F3A', l * .085 * s, .4 * s - op.sentado + .04 * s, .36 * s, 12); zp.scale.set(1, .6, 1.4);
        return;
      }
      capsula(p, .07 * s, .22 * s, pant, l * .085 * s, .05 * s, 0);
      const zp = esf(p, .078 * s, '#2B2F3A', l * .085 * s, .05 * s, .035 * s, 12); zp.scale.set(1, .6, 1.4);
    });
    // polera: tronco y hombros redondos
    cil(p, .165 * s, .2 * s, .38 * s, cuerpo, 0, .36 * s, 0, 24);
    const hom = esf(p, .175 * s, cuerpo, 0, .72 * s, 0, 18); hom.scale.y = .5;
    // brazos (con la mano) colgados del hombro; se balancean un poco
    const f = Math.random() * 6;
    [-1, 1].forEach(l => {
      const br = grupo(p, l * .2 * s, .74 * s, 0);
      capsula(br, .056 * s, .2 * s, cuerpo, 0, -.31 * s, 0);
      esf(br, .062 * s, piel, 0, -.33 * s, 0, 10);
      br.rotation.z = l * .14;
      if (!quieto && !op.quieto) animar(br, t => { br.rotation.x = Math.sin(t * 1.7 + f + l) * .14; });
    });
    // cuello y cabeza
    cil(p, .062 * s, .07 * s, .1 * s, piel, 0, .78 * s, 0, 12);
    const R = .19 * s * (nino ? 1.1 : 1), yc = 1.02 * s;
    esf(p, R, piel, 0, yc, 0, 22);
    if (op.pelo !== false) {
      const pl = malla(p, geo(`pelo${r2(R)}`, () => new THREE.SphereGeometry(R * 1.07, 22, 12, 0, Math.PI * 2, 0, Math.PI * .56)), mat(pelo, { roughness: .85 }), 0, yc + R * .04, -R * .06);
      pl.rotation.x = -.38;
    }
    [-1, 1].forEach(l => esf(p, .022 * s * (nino ? 1.15 : 1), '#1B2233', l * .068 * s, yc + .01 * s, R * .93, 8));
    return p;
  }
  // princesa del show (v15): vestido de campana con vuelo, corpiño, brazos, pelo largo y tiara
  function princesa(g, x, y, z, c, i = 0, s = 1) {
    const pr = grupo(g, x, y, z), piel = PIELES[i % PIELES.length], pelo = ['#E8C26A', '#7A4A2A', '#2A1D14', '#C77B3B'][i % 4];
    malla(pr, geo(`falda${r2(s)}`, () => { const pts = []; for (let k = 0; k <= 12; k++) { const u = k / 12; pts.push(new THREE.Vector2(.12 + Math.pow(1 - u, 1.6) * .3 + (u < .08 ? (u - .08) * -.6 : 0), u * .7)); } pts.unshift(new THREE.Vector2(0, 0)); pts.push(new THREE.Vector2(0, .7)); return new THREE.LatheGeometry(pts.map(v => v.multiplyScalar(s)), 36); }), mat(c, { roughness: .85 }), 0, 0, 0);
    aro(pr, .42 * s, .03 * s, mat(new THREE.Color(c).lerp(new THREE.Color('#FFFFFF'), .5).getStyle()), 0, .04 * s, 0).rotation.x = Math.PI / 2;
    cil(pr, .1 * s, .12 * s, .2 * s, c, 0, .66 * s, 0, 18);
    const hom = esf(pr, .12 * s, c, 0, .86 * s, 0, 14); hom.scale.y = .45;
    [-1, 1].forEach(l => { const br = grupo(pr, l * .13 * s, .86 * s, 0); capsula(br, .042 * s, .18 * s, piel, 0, -.27 * s, 0); br.rotation.z = l * .28; });
    cil(pr, .045 * s, .05 * s, .08 * s, piel, 0, .9 * s, 0, 10);
    esf(pr, .15 * s, piel, 0, 1.1 * s, 0, 20);
    const pl = malla(pr, geo(`pelop${r2(s)}`, () => new THREE.SphereGeometry(.16 * s, 20, 12, 0, Math.PI * 2, 0, Math.PI * .6)), mat(pelo, { roughness: .8 }), 0, 1.11 * s, -.02 * s); pl.rotation.x = -.45;
    capsula(pr, .1 * s, .22 * s, pelo, 0, .78 * s, -.09 * s).scale.z = .6;
    [-1, 1].forEach(l => esf(pr, .018 * s, '#1B2233', l * .055 * s, 1.11 * s, .14 * s, 8));
    const ti = aro(pr, .075 * s, .018 * s, mat(SOLC, { metalness: .5, roughness: .3 }), 0, 1.25 * s, -.01 * s); ti.rotation.x = Math.PI / 2 - .3;
    [-1, 0, 1].forEach(l => cono(pr, .018 * s, (l ? .05 : .08) * s, mat(SOLC, { metalness: .5, roughness: .3 }), l * .05 * s, 1.25 * s, .03 * s, 6));
    return pr;
  }
  // franjas como el toldo de Casa Nube
  function techoRayado(g, w, d, y, c1, c2 = B, festones = true) {
    const n = Math.max(3, Math.round(w / .55)), fw = w / n;
    for (let i = 0; i < n; i++) {
      caja3(g, fw + .002, .07, d, i % 2 ? c2 : c1, -w / 2 + fw * (i + .5), y, 0, 0, false);
      if (festones) [-1, 1].forEach(sz => { const m = malla(g, geo(`f${r2(fw)}`, () => new THREE.CylinderGeometry(fw / 2, fw / 2, .07, 14, 1, false, 0, Math.PI)), mat(i % 2 ? c2 : c1), -w / 2 + fw * (i + .5), y + .035, sz * d / 2); m.rotation.y = sz > 0 ? -Math.PI / 2 : Math.PI / 2; m.rotation.z = 0; m.rotation.x = 0; m.rotation.set(Math.PI / 2, 0, sz > 0 ? 0 : Math.PI); m.position.y = y + .035; m.position.z = sz * (d / 2); });
    }
  }
  function globo(g, x, y, z, c, r = .2, hilo = 1.2) {
    const b = grupo(g, x, y, z);
    esf(b, r, c, 0, 0, 0, 14);
    cono(b, r * .18, r * .2, c, 0, -r - r * .12, 0, 8);
    cil(b, .008, .008, hilo, '#9AA4B2', 0, -r - hilo, 0, 4);
    if (!quieto) { const f = Math.random() * 6; animar(b, t => { b.position.y = y + Math.sin(t * 1.3 + f) * .06; b.rotation.z = Math.sin(t * .9 + f) * .05; }); }
    return b;
  }
  function arcoGlobos(g, R, pal, y = 0, z = 0, r = .19) {
    const n = Math.max(12, Math.round(Math.PI * R / (r * 1.25)));
    for (let i = 0; i <= n; i++) { const a = Math.PI * i / n; esf(g, r * (i % 3 === 1 ? .8 : 1), pal[i % pal.length], Math.cos(a) * R, y + Math.sin(a) * R, z + (i % 2 ? .1 : -.1), 12); }
  }
  function estrellaGeo(R, r, h) {
    return geo(`st${R},${r},${h}`, () => { const s = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r : R; i ? s.lineTo(Math.cos(a) * q, -Math.sin(a) * q) : s.moveTo(Math.cos(a) * q, -Math.sin(a) * q); } const ge = new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: true, bevelThickness: .03, bevelSize: .03, bevelSegments: 1 }); ge.translate(0, 0, -h / 2); return ge; });
  }

  /* ---------- v13 (17/12, el dueño): un emblema que recuerde al personaje o a la temática ----------
     "No solo los colores de Spider-Man: que se vea una araña o algo, para que se note". Son figuras genéricas (una araña,
     un murciélago, un escudo sin letra, un rayo, una corona…), nunca el logo exacto. Van en el medallón del telón y en el
     aro del escenario. */
  const EMBLEMAS = [
    [/spid/i, 'arana'], [/batman/i, 'murcielago'], [/superman|liga de la justicia/i, 'escudo'], [/flash|cars|rayo/i, 'rayo'],
    [/capit[aá]n am|avengers/i, 'escudoRedondo'], [/iron man/i, 'reactor'], [/hulk/i, 'puno'],
    [/elsa|frozen|invierno|navidad/i, 'copo'], [/sirena|ariel|bob esponja|moana|fondo del mar|^mar\b/i, 'concha'],
    [/unicornio|pony/i, 'cuerno'], [/princesa|reino|rapunzel|cenicienta|bella|aurora|blancanieves|sof[ií]a|barbie|encanto/i, 'corona'],
    [/dino|jurassic/i, 'huellaDino'], [/espacio|astronaut|planeta|cohete/i, 'planeta'],
    [/f[uú]tbol|selecci|alianza|universitario|sporting|real madrid|barcelona|messi|cristiano/i, 'pelota'],
    [/pirata|jack sparrow|one piece/i, 'timon'], [/minecraft|bloques/i, 'bloque'], [/mario/i, 'hongo'],
    [/paw|patrulla|perrit|marshall|bluey|safari|selva|granja|animal/i, 'huella'],
    [/gamer|videojuego|free fire|fortnite|roblox|ben 10|dragon ball|among|pok[eé]mon|sonic/i, 'control'],
    [/ciencia/i, 'atomo'], [/arco[ií]ris|primeros|nube/i, 'arcoiris'], [/chef|pasteler/i, 'gorro'], [/construcci|bombero/i, 'cono'],
    [/baby|bautizo|revelaci/i, 'corazon'], [/fin de a|promo|gradu/i, 'birrete'],
  ];
  const emblemaDe = E => { const t = `${(E && E.tema) || ''} ${(E && E.temaKey) || ''}`; const m = EMBLEMAS.find(([re]) => re.test(t)); return m ? m[1] : 'estrella'; };
  let EMB_ACT = 'estrella';
  // figura plana con volumen (los emblemas son de juguete, con el borde redondeado)
  const plano = (g, k, dibujar, c, z = 0, prof = .1) => malla(g, geo('em' + k, () => { const s = new THREE.Shape(); dibujar(s); const e = new THREE.ExtrudeGeometry(s, { depth: prof, bevelEnabled: true, bevelThickness: .03, bevelSize: .03, bevelSegments: 3, curveSegments: 18 }); e.translate(0, 0, -prof / 2); return e; }), typeof c === 'string' ? mat(c) : c, 0, 0, z);
  const poli = pts => s => pts.forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y));
  const espejo = der => [...der, ...der.slice().reverse().map(([x, y]) => [-x, y])];
  const palo = (g, x1, y1, x2, y2, gr, c, z = 0) => { const m = malla(g, geo('palo' + r2(gr), () => new THREE.CylinderGeometry(gr, gr, 1, 8)), typeof c === 'string' ? mat(c) : c, (x1 + x2) / 2, (y1 + y2) / 2, z); m.scale.y = Math.hypot(x2 - x1, y2 - y1); m.rotation.z = Math.atan2(y2 - y1, x2 - x1) - Math.PI / 2; return m; };
  const chato = (g, r, c, x, y, z, sx = 1, sy = 1) => { const e = esf(g, r, c, x, y, z, 18); e.scale.set(sx, sy, .45); return e; };
  // cada emblema cabe en un círculo de radio 1 y mira hacia +z; devuelve el color del disco de fondo
  const EMB = {
    arana(g, p) {
      const o = OSCURO, red = '#F4F6FA';
      // la telaraña detrás: anillos y radios finos
      [.42, .7, .96].forEach(r => aro(g, r, .016, red, 0, 0, -.02));
      for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; palo(g, 0, 0, Math.cos(a) * .98, Math.sin(a) * .98, .016, red, -.02); }
      chato(g, .25, o, 0, -.12, .08, 1, 1.45); chato(g, .17, o, 0, .3, .08);
      [-1, 1].forEach(s => [[.12, .2, .5, .55, .72, .86], [.12, .06, .6, .2, .9, .32], [.12, -.1, .58, -.12, .88, -.44], [.12, -.24, .46, -.42, .62, -.9]].forEach(([ax, ay, kx, ky, fx, fy]) => { palo(g, s * ax, ay, s * kx, ky, .055, o, .08); esf(g, .06, o, s * kx, ky, .08, 8); palo(g, s * kx, ky, s * fx, fy, .045, o, .08); }));
      return p[0] === B ? ROJO : p[0];
    },
    murcielago(g) { plano(g, 'bat', poli(espejo([[0, .12], [.05, .14], [.1, .32], [.14, .12], [.3, .18], [.66, .36], [1, .2], [.88, -.04], [.76, .04], [.6, -.14], [.48, -.04], [.3, -.22], [.16, -.12], [0, -.38]].reverse()).reverse()), OSCURO, .04); return SOLC; },
    escudo(g, p) { plano(g, 'esc1', poli([[-.8, .55], [.8, .55], [1, .28], [0, -.78], [-1, .28]]), SOLC, .02); plano(g, 'esc2', poli([[-.62, .42], [.62, .42], [.78, .25], [0, -.56], [-.78, .25]]), p[0] === '#FFFFFF' ? ROJO : p[0], .1); return p[1] || B; },
    rayo(g) { plano(g, 'rayo', poli([[.22, .95], [-.42, -.02], [-.04, -.02], [-.26, -.95], [.46, .14], [.06, .14], [.3, .95]]), SOLC, .04); return '#E63946'; },
    escudoRedondo(g) { [[.95, '#D7263D'], [.74, B], [.54, '#D7263D'], [.36, '#2B4C9B']].forEach(([r, c], i) => { const d = cil(g, r, r, .06, c, 0, 0, i * .04, 40); d.rotation.x = Math.PI / 2; }); const e = malla(g, estrellaGeo(.32, .13, .06), mat(B), 0, 0, .2); e.castShadow = false; return null; },
    reactor(g) { const d = cil(g, .5, .5, .08, brillo('#9BEFFF'), 0, 0, .04, 32); d.rotation.x = Math.PI / 2; aro(g, .62, .08, METAL, 0, 0, .06); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5; palo(g, Math.cos(a) * .7, Math.sin(a) * .7, Math.cos(a) * .86, Math.sin(a) * .86, .05, METAL, .04); } return '#B3202A'; },
    puno(g) { chato(g, .5, '#4CAF50', 0, .05, .05, 1.2, 1); for (let i = 0; i < 4; i++) chato(g, .17, '#43A047', -.36 + i * .24, .44, .12); return '#6A3FA0'; },
    copo(g) { for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3, c = Math.cos(a), s2 = Math.sin(a); palo(g, 0, 0, c * .9, s2 * .9, .05, '#E8F6FF', .05); [.45, .68].forEach(u => [-1, 1].forEach(k => { const b = a + k * .7; palo(g, c * u, s2 * u, c * u + Math.cos(b) * .2, s2 * u + Math.sin(b) * .2, .035, '#E8F6FF', .05); })); } esf(g, .1, B, 0, 0, .06, 12); return '#7EC8F2'; },
    concha(g, p) { plano(g, 'concha', s => { s.moveTo(-.16, -.7); for (let i = 0; i <= 60; i++) { const a = Math.PI * (1 - i / 60) * .9 + Math.PI * .05, r = .82 + .07 * Math.cos(i / 60 * Math.PI * 14); s.lineTo(Math.cos(a) * r, Math.sin(a) * r - .2); } s.lineTo(.16, -.7); }, '#FFB3C7', .04); for (let i = 0; i < 7; i++) { const a = Math.PI * (.12 + .76 * i / 6); palo(g, 0, -.55, Math.cos(a) * .72, Math.sin(a) * .72 - .2, .025, '#F28CA8', .1); } return p[0]; },
    cuerno(g) { const c = cono(g, .26, 1.4, SOLC, 0, -.7, .05, 24); for (let i = 0; i < 4; i++) { const t = aro(g, .2 - i * .045, .025, '#FFE29A', 0, -.45 + i * .3, .05); t.rotation.x = Math.PI / 2; } return '#C8A2F0'; },
    corona(g, p) { plano(g, 'corona', poli([[-.75, -.4], [.75, -.4], [.82, .38], [.42, .04], [0, .5], [-.42, .04], [-.82, .38]]), SOLC, .04); [[-.82, .38], [0, .5], [.82, .38]].forEach(([x, y]) => esf(g, .09, SOLC, x, y + .08, .05, 12)); [-.38, 0, .38].forEach((x, i) => esf(g, .08, [p[0], '#3FCF9B', p[1]][i], x, -.18, .12, 12)); return p[0] === B ? '#FFC8DD' : null; },
    huellaDino(g) { chato(g, .32, '#2E7D4F', 0, -.3, .05, 1.1, .9); [-.5, 0, .5].forEach((a, i) => { const t = chato(g, .14, '#2E7D4F', Math.sin(a) * .52, .2 + Math.cos(a) * .22, .05, 1, 2.3); t.rotation.z = -a; }); return '#C7E7B0'; },
    planeta(g, p) { esf(g, .45, p[0], 0, 0, .05, 24); const r = aro(g, .74, .06, SOLC, 0, 0, .05); r.rotation.x = 1.15; r.rotation.y = .35; esf(g, .08, B, .6, .55, .1, 10); esf(g, .06, B, -.66, -.5, .1, 10); return '#1E2A5A'; },
    pelota(g) { esf(g, .66, B, 0, 0, 0, 24); [[0, 0], [.42, .26], [-.42, .26], [.28, -.44], [-.28, -.44]].forEach(([x, y]) => chato(g, .14, OSCURO, x, y, .58 - Math.hypot(x, y) * .32)); return '#3FAE5A'; },
    timon(g) { const r = aro(g, .6, .08, '#A0612D', 0, 0, .05); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; palo(g, 0, 0, Math.cos(a) * .9, Math.sin(a) * .9, .045, '#A0612D', .05); esf(g, .08, '#A0612D', Math.cos(a) * .92, Math.sin(a) * .92, .05, 10); } const c = cil(g, .16, .16, .12, SOLC, 0, 0, .02, 20); c.rotation.x = Math.PI / 2; return '#F4E3C3'; },
    bloque(g) { caja3(g, 1.1, .82, .5, '#8B5A2B', 0, -.6, 0, .02); caja3(g, 1.1, .3, .52, '#5DBB4C', 0, .22, 0, .02); [[-.3, .05], [.2, -.2], [-.1, -.4], [.35, .1]].forEach(([x, y]) => caja3(g, .16, .16, .04, '#6E4220', x, y - .1, .26, 0)); return '#9AD3F5'; },
    hongo(g) { const t = malla(g, geo('hongo', () => new THREE.SphereGeometry(.7, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2)), mat('#E53935'), 0, -.05, 0); t.scale.z = .55; [[0, .45], [-.42, .2], [.42, .2]].forEach(([x, y]) => chato(g, .13, B, x, y, .32)); caja3(g, .6, .55, .3, '#F7E6C4', 0, -.62, 0, .1); return '#FFFFFF'; },
    huella(g, p) { chato(g, .32, p[0] === B ? T : p[0], 0, -.25, .05, 1.15, .95); [[-.45, .12], [-.16, .38], [.16, .38], [.45, .12]].forEach(([x, y]) => chato(g, .15, p[0] === B ? T : p[0], x, y, .05, 1, 1.2)); return B; },
    control(g, p) { caja3(g, 1.5, .78, .3, OSCURO, 0, -.39, 0, .3); palo(g, -.55, 0, -.25, 0, .05, B, .2); palo(g, -.4, -.15, -.4, .15, .05, B, .2); [[.35, 0, '#3FCF9B'], [.55, .14, ROJO], [.55, -.14, SOLC], [.75, 0, '#4A9BEA']].forEach(([x, y, c]) => chato(g, .08, c, x, y, .2)); return p[0]; },
    atomo(g) { esf(g, .16, ROJO, 0, 0, .08, 14); [0, Math.PI / 3, -Math.PI / 3].forEach(a => { const r = aro(g, .8, .04, '#4A9BEA', 0, 0, .05); r.scale.y = .38; r.rotation.z = a; }); return '#E8F4FF'; },
    arcoiris(g) { ['#F2665C', '#FFC83D', '#3FCF9B', '#4A9BEA'].forEach((c, i) => aro(g, .82 - i * .15, .075, c, 0, -.28, .05, Math.PI)); [-1, 1].forEach(s => { chato(g, .2, B, s * .66, -.32, .14); chato(g, .15, B, s * .9, -.3, .12); }); return '#BFE3FF'; },
    gorro(g) { caja3(g, .8, .34, .3, B, 0, -.62, 0, .06); [-.32, 0, .32].forEach((x, i) => esf(g, i === 1 ? .38 : .3, B, x, i === 1 ? .1 : -.05, 0, 18)); return '#F2A65A'; },
    cono(g) { cono(g, .5, 1.3, '#FF8A3D', 0, -.62, 0, 24); [-.15, .2].forEach((y, i) => { const r = aro(g, .32 - i * .1, .05, B, 0, y, 0); r.rotation.x = Math.PI / 2; }); caja3(g, 1.15, .12, .5, '#FF8A3D', 0, -.72, 0, .05); return '#2B3A57'; },
    corazon(g, p) { plano(g, 'corazon', s => { s.moveTo(0, -.75); s.bezierCurveTo(-.25, -.5, -.95, -.15, -.85, .3); s.bezierCurveTo(-.75, .75, -.2, .8, 0, .4); s.bezierCurveTo(.2, .8, .75, .75, .85, .3); s.bezierCurveTo(.95, -.15, .25, -.5, 0, -.75); }, p[0] === B ? '#FF7DB0' : p[0], .04); return B; },
    birrete(g) { const t = caja3(g, 1.3, .08, 1.3, T, 0, .1, 0, .02); t.rotation.set(.5, Math.PI / 4, 0); cil(g, .42, .48, .35, T, 0, -.4, 0, 24); palo(g, .05, .18, .62, -.35, .03, SOLC, .3); esf(g, .08, SOLC, .62, -.4, .3, 10); return '#FFE7A3'; },
    estrella(g) { const e = malla(g, estrellaGeo(.9, .4, .16), mat(SOLC), 0, 0, 0); e.castShadow = false; return null; },
  };
  // el emblema en un grupo de radio r; con disco, va sobre un disco de color
  function emblema(g, k, p, r, x, y, z, disco = true) {
    const e = grupo(g, x, y, z); const f = EMB[k] || EMB.estrella;
    const fondo = f(e, p);
    e.scale.setScalar(r);
    if (disco && fondo) { const d = cil(g, r * 1.12, r * 1.12, .1, fondo, x, y, z - .1, 40); d.rotation.x = Math.PI / 2; d.position.set(x, y, z - .1); }
    if (!quieto) animar(e, t => { e.rotation.z = Math.sin(t * .9) * .06; e.rotation.y = Math.sin(t * .6) * .18; });
    return e;
  }

  const luzC = h => { const v = parseInt(h.slice(1), 16); return (((v >> 16) & 255) * .299 + ((v >> 8) & 255) * .587 + (v & 255) * .114) / 255; };
  const DOBLE = THREE.DoubleSide;
  // letreros: el texto se pinta en un lienzo y se usa como textura (la última línea, más grande y en cursiva)
  function texTexto(lineas, fondo, tinta, redondo) {
    const k = 'tx' + lineas.join('|') + fondo + tinta + !!redondo;
    if (GEO.has(k)) return GEO.get(k);
    const W = 1024, H = redondo ? 1024 : 1280, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const c = cv.getContext('2d'); c.fillStyle = fondo; c.fillRect(0, 0, W, H);
    c.fillStyle = tinta; c.textAlign = 'center'; c.textBaseline = 'middle';
    const n = lineas.length, ancho = W * (redondo ? .7 : .84);
    lineas.forEach((l, i) => {
      const grande = i === n - 1 && n > 1;
      let fs = (grande ? .2 : .13) * H * (n > 2 ? .85 : 1);
      const fuente = () => `${grande ? 700 : 600} ${fs}px "Bricolage Grotesque", system-ui, sans-serif`;
      c.font = fuente(); while (c.measureText(l).width > ancho && fs > 12) { fs *= .93; c.font = fuente(); }
      c.fillText(l, W / 2, H * (n === 1 ? .5 : .5 + (i - (n - 1) / 2) * (grande ? .2 : .17)));
    });
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
    GEO.set(k, t); return t;
  }
  function cartel(g, lineas, ancho, alto, fondo, tinta, x, y, z, redondo) {
    const ge = redondo ? geo('circ' + r2(ancho), () => new THREE.CircleGeometry(ancho / 2, 48)) : geo(`pl${r2(ancho)},${r2(alto)}`, () => new THREE.PlaneGeometry(ancho, alto));
    const m = new THREE.Mesh(ge, new THREE.MeshStandardMaterial({ map: texTexto(lineas, fondo, tinta, redondo), roughness: .8 }));
    m.position.set(x, y, z); g.add(m); return m;
  }
  // la torta de tres pisos con su vela
  function pastel(g, x, y, z, p, s = 1) {
    cil(g, .34 * s, .34 * s, .26 * s, p[0], x, y, z, 26, true);
    cil(g, .25 * s, .25 * s, .22 * s, B, x, y + .26 * s, z, 24, true);
    cil(g, .16 * s, .16 * s, .2 * s, p[1], x, y + .48 * s, z, 22, true);
    cil(g, .015, .015, .16, SOLC, x, y + .68 * s, z, 6);
    esf(g, .035, brillo('#FFB13D'), x, y + .68 * s + .2, z, 8);
  }
  // vigas horizontales (a lo largo de x o de z)
  const vigaX = (g, x1, x2, z, y, c, r = .06) => { const m = cil(g, r, r, Math.abs(x2 - x1), c, (x1 + x2) / 2, 0, z, 8); m.rotation.z = Math.PI / 2; m.position.y = y; return m; };
  const vigaZ = (g, z1, z2, x, y, c, r = .06) => { const m = cil(g, r, r, Math.abs(z2 - z1), c, x, 0, (z1 + z2) / 2, 8); m.rotation.x = Math.PI / 2; m.position.y = y; return m; };
  // cable con caída; devuelve dónde van los focos
  function cable(g, x1, z1, x2, z2, y, caida, cada = .55) {
    const L = Math.hypot(x2 - x1, z2 - z1), n = Math.max(4, Math.round(L / cada)), pts = [], fp = [];
    for (let i = 0; i <= n; i++) { const u = i / n, x = x1 + (x2 - x1) * u, z = z1 + (z2 - z1) * u, yy = y - Math.sin(u * Math.PI) * caida; pts.push(new THREE.Vector3(x, yy, z)); if (i && i < n) fp.push([x, yy - .07, z]); }
    g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: '#7D8796' })));
    return fp;
  }
  function focos(g, pts, c = '#FFE7A3') {
    if (!pts.length) return;
    const im = new THREE.InstancedMesh(geo('foco2', () => new THREE.SphereGeometry(.075, 8, 6)), brillo(c), pts.length), m4 = new THREE.Matrix4();
    pts.forEach((q, i) => { m4.setPosition(q[0], q[1], q[2]); im.setMatrixAt(i, m4); });
    g.add(im);
  }
  // festón de tela entre dos postes: borde de arriba recto y la caída en curva
  const geoTela = (L, caida) => geo(`tela${r2(L)},${r2(caida)}`, () => { const s = new THREE.Shape(); s.moveTo(-L / 2, 0); s.lineTo(L / 2, 0); s.lineTo(L / 2, -.12); s.quadraticCurveTo(0, -.12 - caida * 2, -L / 2, -.12); s.lineTo(-L / 2, 0); return new THREE.ShapeGeometry(s, 18); });
  function tela(g, x, y, z, L, rotY, c, caida, op = 1) {
    const m = malla(g, geoTela(L, caida), mat(c, { side: DOBLE, roughness: .95, transparent: op < 1, opacity: op }), x, y, z);
    m.rotation.y = rotY; return m;
  }
  // banda de tela que cruza por arriba con su caída (de un lado al otro, a lo largo de z)
  function banda(g, x, y, largo, ancho, caida, c) {
    const ge = geo(`banda${r2(largo)},${r2(ancho)},${r2(caida)}`, () => { const b = new THREE.PlaneGeometry(ancho, largo, 1, 16); b.rotateX(-Math.PI / 2); const pos = b.attributes.position; for (let i = 0; i < pos.count; i++) { const u = pos.getZ(i) / (largo / 2); pos.setY(i, -caida * (1 - u * u)); } b.computeVertexNormals(); return b; });
    const m = malla(g, ge, mat(c, { side: DOBLE, roughness: .95 }), x, y, 0); return m;
  }
  function banderines(g, x1, z1, x2, z2, y, caida, cols) {
    const L = Math.hypot(x2 - x1, z2 - z1), n = Math.max(6, Math.round(L / .45)), ang = Math.atan2(z2 - z1, x2 - x1);
    for (let i = 1; i < n; i++) {
      const u = i / n, b = malla(g, geo('band3', () => { const s = new THREE.Shape(); s.moveTo(-.15, 0); s.lineTo(.15, 0); s.lineTo(0, -.34); s.lineTo(-.15, 0); return new THREE.ShapeGeometry(s); }), mat(cols[i % cols.length], { side: DOBLE }), x1 + (x2 - x1) * u, y - Math.sin(u * Math.PI) * caida, z1 + (z2 - z1) * u);
      b.rotation.y = -ang; b.castShadow = false;
      if (!quieto) { const f = i * .5; animar(b, t => { b.rotation.x = Math.sin(t * 1.7 + f) * .28; }); }
    }
    cable(g, x1, z1, x2, z2, y, caida, 99);
  }
  /* v14 (17/12, el dueño: "cómo se vería en verdad un toldo"): los toldos de fiesta en Lima son de lona blanca a dos aguas
     sobre estructura de aluminio, con la cenefa (el borde) y las telas de adentro en los colores del evento, y cortinas
     blancas recogidas en cada parante. La lona se tensa en cada cercha y cede un poco entre una y otra. */
  function techoLona(g, w, d, H, xs, cCenefa, cTelas) {
    const vu = .3, D2 = d / 2 + vu, sube = Math.min(1.7, d * .17), nx = xs.length - 1;
    const yDe = az => H + sube * (1 - az / (d / 2));   // altura de la lona según la distancia a la cumbrera
    const ge = geo(`lona${r2(w)},${r2(d)}`, () => {
      const b = new THREE.PlaneGeometry(w + .02, 2 * D2, nx * 10, 24); b.rotateX(-Math.PI / 2);
      const pos = b.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i), z = pos.getZ(i), az = Math.abs(z), u = ((x + w / 2) / (w / nx)) % 1;
        const cede = Math.min(1, az / (d / 2)) * (1 - Math.min(1, az / (d / 2))) * 4;   // más al medio de cada falda
        pos.setY(i, yDe(az) - Math.sin(Math.PI * u) * .16 * cede);
      }
      b.computeVertexNormals(); return b;
    });
    malla(g, ge, mat('#FBFBF8', { side: DOBLE, roughness: .92 }), 0, 0, 0);
    // los hastiales (los triángulos de las puntas)
    [-1, 1].forEach(sx => {
      const ht = geo(`hast${r2(d)}`, () => { const t = new THREE.Shape(); t.moveTo(-d / 2, 0); t.lineTo(d / 2, 0); t.lineTo(0, sube); t.lineTo(-d / 2, 0); const e = new THREE.ShapeGeometry(t); e.rotateY(Math.PI / 2); return e; });
      malla(g, ht, mat('#F3F2EE', { side: DOBLE, roughness: .92 }), sx * w / 2, H, 0);
    });
    // cerchas de aluminio (se ven cuando el toldo se vuelve transparente) y la cumbrera
    xs.forEach(x => [-1, 1].forEach(sz => { const L = Math.hypot(d / 2, sube), m = cil(g, .045, .045, L, METAL, x, 0, sz * d / 4, 6); m.rotation.x = -sz * Math.atan2(d / 2, sube); m.position.y = H + sube / 2; }));
    vigaX(g, -w / 2, w / 2, 0, H + sube - .04, METAL, .05);
    // cenefa: la tela con ondas que cuelga alrededor del borde
    const yb = yDe(D2) - .02;
    for (let i = 0; i < nx; i++) [-1, 1].forEach(sz => tela(g, (xs[i] + xs[i + 1]) / 2, yb, sz * D2, xs[i + 1] - xs[i], 0, cCenefa[i % cCenefa.length], .16));
    [-1, 1].forEach(sx => tela(g, sx * (w / 2 + .01), H, 0, d, Math.PI / 2, cCenefa[0], .16));
    // telas por dentro: paños que cruzan de lado a lado con su caída, alternando los colores suaves de la temática
    if (cTelas) for (let i = 0; i < nx; i++) { const x = (xs[i] + xs[i + 1]) / 2; banda(g, x, H - .04, d * .9, Math.min(1.1, (xs[i + 1] - xs[i]) * .4), .5, cTelas[i % cTelas.length]); }
  }
  /* Toldos (v12, 17/12): los del catálogo de servicios (MATERIAL/2). Cerrado con telas a los costados en los colores de la
     temática (el de siempre), abierto (solo techo), tipo carpa (pagoda), transparente, o sin toldo (plan-zonas no lo pone).
     El dueño (v9): "no es un toldo de 4 palos y un techo recto": estacas alrededor que forman algo. */
  const TOLDOS = { cerrado: 'Cerrado con telas a los costados', abierto: 'Abierto, solo techo', carpa: 'Tipo carpa', transparente: 'Transparente' };
  function toldoDe(g, o, p, w, d) {
    const v = TOLDOS[o.var] ? o.var : 'cerrado', H = 3.1, BL = '#F8F5EF';
    const pal = [p[0], p[1], p[2], p[3]].map(c => c === B ? '#FCE7A8' : c), suave = pal.map(c => '#' + [1, 3, 5].map(i => Math.round(parseInt(c.substr(i, 2), 16) * .55 + 255 * .45).toString(16).padStart(2, '0')).join(''));
    const nx = Math.max(1, Math.ceil(w / 4.2)), nz = Math.max(1, Math.ceil(d / 4.2)), xs = [], zs = [];
    for (let i = 0; i <= nx; i++) xs.push(-w / 2 + w * i / nx);
    for (let j = 0; j <= nz; j++) zs.push(-d / 2 + d * j / nz);
    const postes = [];
    xs.forEach(x => [-1, 1].forEach(s => postes.push([x, s * d / 2])));
    zs.slice(1, -1).forEach(z => [-1, 1].forEach(s => postes.push([s * w / 2, z])));
    const cp = v === 'transparente' ? METAL : BL;
    postes.forEach(([x, z]) => { cil(g, .07, .08, H, cp, x, 0, z, 10); cil(g, .17, .2, .08, cp === BL ? '#E6E1D8' : cp, x, 0, z, 12); });
    const lados = [];   // [x1, z1, x2, z2, rotY]
    for (let i = 0; i < nx; i++) [-1, 1].forEach(s => lados.push([xs[i], s * d / 2, xs[i + 1], s * d / 2, 0]));
    for (let j = 0; j < nz; j++) [-1, 1].forEach(s => lados.push([s * w / 2, zs[j], s * w / 2, zs[j + 1], Math.PI / 2]));
    const perimetro = (c, r) => { [-1, 1].forEach(s => { vigaX(g, -w / 2, w / 2, s * d / 2, H, c, r); vigaZ(g, -d / 2, d / 2, s * w / 2, H, c, r); }); };
    if (v === 'cerrado') {
      // v14: lona blanca a dos aguas, cenefa y telas de la temática, y en cada parante la cortina blanca recogida con un lazo
      perimetro(BL, .05);
      techoLona(g, w, d, H, xs, [pal[0], suave[1]], [suave[0], suave[1], suave[2]]);
      postes.forEach(([x, z], i) => {
        const c = mat('#FFFFFF', { side: DOBLE, roughness: .95 });
        malla(g, geo('cortA2', () => new THREE.CylinderGeometry(.42, .08, H - 1.2, 18, 1, true)), c, x, 1.2 + (H - 1.2) / 2, z);
        malla(g, geo('cortB2', () => new THREE.CylinderGeometry(.08, .32, 1.2, 18, 1, true)), c, x, .6, z);
        aro(g, .09, .03, pal[i % 2], x, 1.2, z).rotation.x = Math.PI / 2;
      });
      const pts = []; xs.forEach(x => pts.push(...cable(g, x, -d / 2, x, d / 2, H - .05, .4, .55))); focos(g, pts);
    } else if (v === 'abierto') {
      perimetro(BL, .05);
      techoLona(g, w, d, H, xs, [pal[0], suave[1]], null);
    } else if (v === 'carpa') {
      // pagoda: un techo en punta por módulo, blanco, con su festón de color y un remate arriba
      perimetro(BL, .05);
      for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
        const mw = xs[i + 1] - xs[i], md = zs[j + 1] - zs[j], cx = (xs[i] + xs[i + 1]) / 2, cz = (zs[j] + zs[j + 1]) / 2, alto = Math.min(mw, md) * .42;
        // cada cara del techo por separado: dos blancas y dos del color suave de la temática, así se lee la punta
        for (let k = 0; k < 4; k++) {
          const te = malla(g, geo('pagoda' + k, () => { const c = new THREE.ConeGeometry(1, 1, 1, 1, true, Math.PI / 4 + k * Math.PI / 2, Math.PI / 2); return c; }), mat(k % 2 ? '#FBFBF8' : '#F1F0EC', { side: DOBLE, roughness: .92 }), cx, H + alto / 2, cz);
          te.scale.set(mw / Math.SQRT2, alto, md / Math.SQRT2);
        }
        cil(g, .05, .05, .35, METAL, cx, H + alto - .05, cz, 6); esf(g, .09, pal[0], cx, H + alto + .32, cz, 10);
      }
      lados.forEach(([x1, z1, x2, z2, ry], i) => tela(g, (x1 + x2) / 2, H, (z1 + z2) / 2, Math.hypot(x2 - x1, z2 - z1), ry, i % 2 ? pal[1] : pal[0], .18));
    } else {
      // transparente: estructura de aluminio, techo de dos aguas de plástico claro y focos colgando
      perimetro(METAL, .05);
      const cum = H + Math.min(1.1, d * .16);
      for (let i = 0; i <= nx; i++) { const x = xs[i]; [-1, 1].forEach(s => { const L = Math.hypot(d / 2, cum - H), m = cil(g, .04, .04, L, METAL, x, 0, s * d / 4, 6); m.rotation.x = -s * Math.atan2(d / 2, cum - H); m.position.y = (H + cum) / 2; }); }
      vigaX(g, -w / 2, w / 2, 0, cum, METAL, .045);
      const techo = new THREE.BufferGeometry(), x1 = -w / 2, x2 = w / 2;
      techo.setAttribute('position', new THREE.Float32BufferAttribute([x1, H, -d / 2, x2, H, -d / 2, x2, cum, 0, x1, H, -d / 2, x2, cum, 0, x1, cum, 0, x1, cum, 0, x2, cum, 0, x2, H, d / 2, x1, cum, 0, x2, H, d / 2, x1, H, d / 2], 3));
      techo.computeVertexNormals();
      const vid = new THREE.Mesh(techo, mat('#CFE6FF', { transparent: true, opacity: .42, roughness: .08, side: DOBLE, depthWrite: false, envMapIntensity: 1.4 })); g.add(vid);
      const pts = []; xs.forEach(x => pts.push(...cable(g, x, -d / 2, x, d / 2, H - .05, .45, .5)));
      focos(g, pts);
    }
  }
  // pista a la medida: rectángulo de cuadros, o anillos en círculo, medio círculo frente al escenario, o trapecio
  function pistaForma(g, f, w, d, p) {
    const n = 5;
    for (let k = n; k >= 1; k--) {
      const u = k / n, s = new THREE.Shape();
      if (f === 'circulo') s.absarc(0, 0, w / 2 * u, 0, Math.PI * 2, false);
      else if (f === 'semi') { const R = w / 2 * u; s.moveTo(R, 0); s.absarc(0, 0, R, 0, Math.PI, true); s.lineTo(R, 0); }
      else { const a = w / 2 * .62 * (.4 + .6 * u), b = w / 2 * (.4 + .6 * u), dd = d * (.35 + .65 * u); s.moveTo(-a, 0); s.lineTo(a, 0); s.lineTo(b, -dd); s.lineTo(-b, -dd); s.lineTo(-a, 0); }
      const ge = geo(`pf${f}${r2(w)},${r2(d)},${k}`, () => { const e = new THREE.ExtrudeGeometry(s, { depth: .05, bevelEnabled: false, curveSegments: 40 }); e.rotateX(-Math.PI / 2); if (f !== 'circulo') e.translate(0, 0, -d / 2); return e; });
      const m = malla(g, ge, k % 2 ? mat(p[0], { emissive: p[0], emissiveIntensity: .12 }) : mat(B), 0, (n - k) * .004, 0); m.castShadow = false;
    }
  }
  /* Mesas de la torta (v9, referencias del dueño 08, 15, 16, 27, 28 y 29) */
  const TORTAS = { clasica: 'Clásica', redonda: 'Panel redondo con saludo', organico: 'Nube de globos', flecos: 'Cortina de flecos' };
  const TORTA = {
    redonda(g, o, p, w, d) {
      const zb = -d * .3, R = Math.min(1.3, w * .34), yc = R + .35;
      cil(g, .1, .12, .4, B, 0, 0, zb - .12, 10);
      const disco = cil(g, R, R, .1, p[0], 0, 0, zb, 48); disco.rotation.x = Math.PI / 2; disco.position.y = yc;
      cartel(g, o.lineas || ['Feliz', 'cumpleaños'], R * 1.86, 0, p[0], luzC(p[0]) > .62 ? T : B, 0, yc, zb + .056, true);
      for (let i = 0; i <= 20; i++) { const a = Math.PI * (-.08 + 1.16 * i / 20); esf(g, i % 3 === 1 ? .15 : .21, [p[1], p[2], B, p[0]][i % 4], Math.cos(a) * (R + .16), yc + Math.sin(a) * (R + .16), zb + .12, 10); }
      [[-.85, .5, B], [-.28, .8, p[1]], [.3, .95, B], [.85, .6, p[2]]].forEach(([x, h, c]) => cil(g, .27, .27, h, c, x * w * .3, 0, d * .02, 26, true));
      pastel(g, .3 * w * .3, .95, d * .02, p, .8);
      [-.85, .85].forEach((x, i) => { esf(g, .1, i ? p[0] : SOLC, x * w * .3 - .08, i ? .66 : .56, d * .02, 10); esf(g, .08, B, x * w * .3 + .1, i ? .64 : .54, d * .02 + .05, 10); });
      esf(g, .42, B, w * .43, .42, d * .18, 22);
    },
    organico(g, o, p, w, d) {
      const zb = -d * .34;
      caja3(g, w * .82, 2.5, .12, B, 0, 0, zb, .04);
      if (o.lineas) cartel(g, o.lineas, 1.5, 1.05, B, T, 0, 1.55, zb + .065);
      caja3(g, w * .5, .78, d * .38, B, 0, 0, d * .04, .06); caja3(g, w * .51, .7, .03, p[3] === B ? p[1] : p[3], 0, 0, d * .04 + d * .19, 0, false);
      pastel(g, 0, .78, d * .04, p, 1);
      const cols = [p[0], B, p[1], B, p[2], '#F4E6D0'];
      for (let i = 0; i < 46; i++) { const u = i / 45, a = Math.PI * (1.08 - 1.16 * u), r = w * .44 + Math.sin(i * 2.3) * .22, s = .12 + ((i * 37) % 11) / 10 * .24; const lado = u < .5 ? 1 : .78; esf(g, s, cols[i % cols.length], Math.cos(a) * r, .15 + Math.sin(a) * r * .92 * lado, zb + .2 + (i % 3) * .09, 14); }
      for (let i = 0; i < 7; i++) esf(g, .14 + (i % 3) * .08, cols[(i + 2) % cols.length], -w * .38 + i * .16, .15, d * .2 + (i % 2) * .15, 12);
    },
    flecos(g, o, p, w, d) {
      const zb = -d * .32, H = 2.5, fw = w * .8;
      [-1, 1].forEach(s => cil(g, .035, .035, H, METAL, s * fw / 2, 0, zb, 6)); vigaX(g, -fw / 2, fw / 2, zb, H, METAL, .035);
      const n = Math.round(fw / .06), cols = [p[0], p[1], p[2], '#E9EEF5', '#F2D27A'], im = new THREE.InstancedMesh(geo('fleco', () => new THREE.BoxGeometry(.045, H - .08, .008)), mat(B, { metalness: .5, roughness: .25 }), n), o3 = new THREE.Object3D(), col = new THREE.Color();
      for (let i = 0; i < n; i++) { o3.position.set(-fw / 2 + fw * (i + .5) / n, (H - .08) / 2, zb + (i % 2) * .012); o3.rotation.y = Math.sin(i * 1.7) * .5; o3.updateMatrix(); im.setMatrixAt(i, o3.matrix); im.setColorAt(i, col.set(cols[i % cols.length])); }
      g.add(im);
      if (o.lineas) cartel(g, o.lineas, 1.4, .9, B, T, 0, 1.75, zb + .04);
      caja3(g, w * .5, .78, d * .38, B, 0, 0, d * .04, .06); caja3(g, w * .51, .7, .03, p[1], 0, 0, d * .04 + d * .19, 0, false);
      pastel(g, 0, .78, d * .04, p, 1);
      [[-1, 0], [1, 1]].forEach(([s, k]) => { for (let i = 0; i < 6; i++) esf(g, .16 + (i % 2) * .08, [p[0], p[1], B, p[2]][(i + k) % 4], s * (fw / 2 - .1) + Math.sin(i) * .2, .3 + i * .32 + (k ? .3 : 0), zb + .2, 12); });
    },
  };
  /* Entrada (v9): columnas, arco de globos, letrero de bienvenida en su caballete o marco con globos (referencia del dueño 27) */
  const ENTRADAS = { columnas: 'Columnas de globos', arco: 'Arco de globos', letrero: 'Letrero de bienvenida', marco: 'Marco con globos' };

  /* v14: la malla de red de los inflables (las ventanas por donde los papás ven a los niños) */
  let texRed = null;
  function red(g, ancho, alto, x, y, z, rotY = 0) {
    if (!texRed) {
      const cv = document.createElement('canvas'); cv.width = cv.height = 64; const c = cv.getContext('2d');
      c.strokeStyle = '#4B5566'; c.lineWidth = 5; c.beginPath(); c.moveTo(0, 0); c.lineTo(64, 64); c.moveTo(64, 0); c.lineTo(0, 64); c.stroke();
      texRed = new THREE.CanvasTexture(cv); texRed.wrapS = texRed.wrapT = THREE.RepeatWrapping; texRed.colorSpace = THREE.SRGBColorSpace;
    }
    const ge = geo(`red${r2(ancho)},${r2(alto)}`, () => { const b = new THREE.PlaneGeometry(ancho, alto); const uv = b.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * ancho / .16, uv.getY(i) * alto / .16); return b; });
    if (!red.m) red.m = new THREE.MeshStandardMaterial({ map: texRed, transparent: true, opacity: .8, side: DOBLE, depthWrite: false, roughness: .9 });
    const m = new THREE.Mesh(ge, red.m);
    m.position.set(x, y + alto / 2, z); m.rotation.y = rotY; g.add(m); return m;
  }
  /* ---------- objetos (origen en el centro de su lugar, sobre el piso) ---------- */
  const OBJ = {
    inflable(g, o, p, w, d, tipo) {
      // v13 (17/12): como los inflables premium de los proveedores (blancos, con vinilo personalizado y arco de globos)
      const BL = '#FBFBFD', LIN = '#E6E9F0';
      const costillas = (x, y0, alto, ancho, z0, prof, n) => { for (let k = 1; k < n; k++) [-1, 1].forEach(sz => { const c = cil(g, .05, .05, ancho * .96, LIN, 0, 0, 0, 8); c.rotation.z = Math.PI / 2; c.position.set(x, y0 + k * alto / n, z0 + sz * (prof / 2 + .02)); }); };
      const globos = (cx, cy, cz, R, n, eje = 'z') => { for (let i = 0; i <= n; i++) { const a = Math.PI * i / n, c = [p[0], B, p[1], p[2], SOLC][i % 5]; const dx = Math.cos(a) * R, dy = Math.sin(a) * R; esf(g, i % 2 ? .2 : .26, c, eje === 'z' ? cx : cx + dx, cy + dy, eje === 'z' ? cz + dx : cz, 12); } };
      if (tipo === 'Tobogán') {
        const tw = w * .3, H = 3.7, run = w * .2, dd = d * .82, x0 = -w / 2 + tw / 2;
        caja3(g, tw, H, dd, BL, x0, 0, 0, .35);
        costillas(x0, 0, H, tw, 0, dd, 4);
        [-1, 1].forEach(sz => { cil(g, .3, .34, 1.1, BL, x0 - tw * .3, H, sz * (dd / 2 - .3), 20); cono(g, .34, .6, p[0], x0 - tw * .3, H + 1.1, sz * (dd / 2 - .3), 16); });
        aro(g, dd * .36, .2, BL, x0 + tw * .15, H, 0, Math.PI).rotation.y = Math.PI / 2;
        globos(x0 + tw * .15, H, 0, dd * .36 + .18, 16);
        // la rampa: dos carriles con su divisor y paredes con borde enrollado
        const x1 = x0 + tw / 2, y1 = H - .35, x2 = w / 2 - run, y2 = .45, L = Math.hypot(x2 - x1, y1 - y2), ang = Math.atan2(y1 - y2, x2 - x1);
        const rampa = grupo(g, (x1 + x2) / 2, (y1 + y2) / 2, 0); rampa.rotation.z = -ang;
        [-1, 1].forEach(sz => {
          caja3(rampa, L, .24, dd * .36, '#F3F5F9', 0, -.12, sz * dd * .19, .1);
          caja3(rampa, L, .95, .26, BL, 0, -.15, sz * (dd / 2 - .13), .12);
          const r = cil(rampa, .17, .17, L, BL, 0, 0, 0, 14); r.rotation.z = Math.PI / 2; r.position.set(0, .8, sz * (dd / 2 - .13));
        });
        const div = cil(rampa, .12, .12, L, BL, 0, 0, 0, 12); div.rotation.z = Math.PI / 2; div.position.set(0, .12, 0);
        // v14 (fotos de proveedores): los costados del tobogán son tubos inflados apilados que bajan en escalera con la rampa
        const nT = 6, rT = .3, xb = x0 - tw / 2 + .05;
        for (let k = 0; k < nT; k++) {
          const y = .3 + k * (H - .1) / nT, xk = Math.min(w / 2 - .25, x1 + (y1 + .7 - (y + rT)) / (y1 - y2) * (x2 - x1)), Lk = xk - xb;
          if (Lk < .4) continue;
          [-1, 1].forEach(sz => { const t = cil(g, rT, rT, Lk, k % 2 ? '#F6F7FA' : BL, 0, 0, 0, 14); t.rotation.z = Math.PI / 2; t.position.set(xb + Lk / 2, y + rT, sz * (dd / 2 + .05)); });
        }
        // la llegada y el vinilo con el emblema de la temática
        caja3(g, run + .4, .45, dd, BL, w / 2 - run / 2 - .2, 0, 0, .2);
        [-1, 1].forEach(sz => caja3(g, run + .4, .95, .26, BL, w / 2 - run / 2 - .2, 0, sz * (dd / 2 - .13), .12));
        // el vinilo con el emblema va pegado a los tubos del costado, como el cartel con el nombre en las fotos
        const zv = dd / 2 + .05 + .3 + .02, xv = x0 + tw * .55;
        caja3(g, w * .3, .78, .05, p[0] === B ? p[1] : p[0], xv, .62, zv, .04, false);
        emblema(g, EMB_ACT, p, .28, xv, 1.01, zv + .06, false);
        return;
      }
      if (tipo === 'Con obstáculos') {
        caja3(g, w * .96, .5, d * .84, BL, 0, 0, 0, .5);
        [-1, 1].forEach(sz => caja3(g, w * .96, 1.1, .24, BL, 0, .5, sz * (d * .42 - .12), .1));
        for (let i = 0; i < 4; i++) { const x = -w * .36 + i * w * .24; aro(g, d * .34, .2, p[i % 2 ? 0 : 2], x, .5, 0, Math.PI).rotation.y = Math.PI / 2; cil(g, .28, .3, 1.5, p[(i + 1) % 3], x + w * .12, .5, (i % 2 ? 1 : -1) * d * .2); }
        caja3(g, 1.2, 2.2, d * .84, BL, w / 2 - .7, 0, 0, .4);
        globos(w / 2 - .7, 2.2, 0, d * .3, 10);
        return;
      }
      if (tipo === 'Burbuja') {
        // casa burbuja: piso inflable y una cúpula transparente con su entrada
        const R = Math.min(w, d) * .44;
        caja3(g, w * .92, .32, d * .92, p[0], 0, 0, 0, .5);
        const domo = malla(g, geo('domo' + r2(R), () => new THREE.SphereGeometry(R, 36, 18, 0, Math.PI * 2, 0, Math.PI / 2)), cristal('#D6ECFF'), 0, .32, 0); domo.castShadow = false;
        aro(g, R * .4, .16, p[1], 0, .32, R * .96, Math.PI);
        [[-.3, .2, p[2]], [.25, -.3, p[1]], [.1, .35, SOLC], [-.2, -.25, p[3] || B]].forEach(([x, z, c]) => esf(g, .32, c, x * R, .62, z * R, 14));
        return;
      }
      const s = tipo === 'Gigante' ? 1.25 : tipo === 'Para bebés' ? .62 : 1, bw = w * .84, bd = d * .84;
      caja3(g, bw, .55 * s, bd, BL, 0, 0, 0, .55 * s);
      caja3(g, bw * .9, .06, bd * .9, '#F1F3F8', 0, .55 * s, 0, .3, false);
      // v14 (como los de verdad): un zócalo inflado, la malla de red para ver adentro y un tubo grueso arriba
      const hz = .45 * s, hr = 1.05 * s, yT = .55 * s + hz + hr;
      caja3(g, bw, hz, .34, BL, 0, .55 * s, -bd / 2 + .17, .12);
      [-1, 1].forEach(sx => caja3(g, .34, hz, bd, BL, sx * (bw / 2 - .17), .55 * s, 0, .12));
      red(g, bw - .9 * s, hr, 0, .55 * s + hz, -bd / 2 + .17);
      [-1, 1].forEach(sx => red(g, bd - .9 * s, hr, sx * (bw / 2 - .17), .55 * s + hz, 0, Math.PI / 2));
      const tb = cil(g, .2 * s, .2 * s, bw - .6 * s, BL, 0, 0, 0, 14); tb.rotation.z = Math.PI / 2; tb.position.set(0, yT, -bd / 2 + .17);
      [-1, 1].forEach(sx => { const t = cil(g, .2 * s, .2 * s, bd - .6 * s, BL, 0, 0, 0, 14); t.rotation.x = Math.PI / 2; t.position.set(sx * (bw / 2 - .17), yT, 0); });
      [[-1, 0], [1, 0]].forEach(([sx]) => { for (let k = 1; k < 4; k++) cil(g, .09 * s, .09 * s, hr, BL, -bw / 2 + .45 * s + k * (bw - .9 * s) / 4, .55 * s + hz, -bd / 2 + .17, 10); });
      [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz], i) => {
        const tx = sx * (bw / 2 - .1), tz = sz * (bd / 2 - .1);
        cil(g, .46 * s, .52 * s, 2.5 * s, BL, tx, 0, tz, 20, true);
        cono(g, .5 * s, .8 * s, i % 2 ? p[0] : p[1], tx, 2.5 * s, tz, 18);
        esf(g, .1 * s, SOLC, tx, 3.36 * s, tz, 10);
      });
      // arco de globos sobre la pared del fondo y vinilo con el emblema al frente
      globos(0, .55 * s + 1.5 * s, -bd / 2 + .17, bw * .3, 14, 'x');
      caja3(g, bw * .5, .5 * s, .05, p[0] === B ? p[1] : p[0], 0, .03, bd / 2 + .02, .04, false);
      emblema(g, EMB_ACT, p, .2 * s, 0, .28 * s, bd / 2 + .08, false);
      aro(g, bw * .26, .2 * s, BL, 0, .55 * s, bd / 2 - .05, Math.PI);
      if (tipo === 'Gigante') { const dm = esf(g, bw * .26, p[3], 0, 2.05 * s, -bd * .15, 20); dm.scale.y = .7; }
    },
    cama(g, o, p, w, d) {
      const R = Math.min(w, d) * .44;
      for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; cil(g, .05, .05, .72, METAL, Math.cos(a) * R, 0, Math.sin(a) * R, 6); cil(g, .035, .035, 1.9, METAL, Math.cos(a) * R, .72, Math.sin(a) * R, 6); esf(g, .09, p[1], Math.cos(a) * R, 2.65, Math.sin(a) * R, 10); }
      aro(g, R, .1, p[0], 0, .74, 0).rotation.x = Math.PI / 2;
      cil(g, R * .92, R * .92, .03, OSCURO, 0, .71, 0, 28);
      malla(g, geo('red' + R, () => new THREE.CylinderGeometry(R, R, 1.9, 18, 4, true)), new THREE.MeshBasicMaterial({ color: '#7A8799', wireframe: true, transparent: true, opacity: .35 }), 0, 1.67, 0);
      const k = persona(g, 0, 0, p[2], .7, .74);
      if (!quieto) animar(k, t => { k.position.y = .74 + Math.abs(Math.sin(t * 3.2)) * .7; });
    },
    softplay(g, o, p, w, d) {
      caja3(g, w * .9, .08, d * .9, p[3], 0, 0, 0, .3, false);
      [[0, -1, w * .9, .3], [0, 1, w * .9, .3], [-1, 0, .3, d * .9], [1, 0, .3, d * .9]].forEach(([sx, sz, ww, dd]) => caja3(g, ww, .55, dd, p[1], sx * (w * .45 - .15), .08, sz * (d * .45 - .15), .12));
      const n = 80, im = new THREE.InstancedMesh(geo('bola', () => new THREE.SphereGeometry(.13, 10, 8)), mat(B), n), m4 = new THREE.Matrix4(), col = new THREE.Color();
      for (let i = 0; i < n; i++) { m4.setPosition((Math.random() - .5) * w * .52, .2 + Math.random() * .18, (Math.random() - .5) * d * .52 + d * .12); im.setMatrixAt(i, m4); im.setColorAt(i, col.set([p[0], p[2], ROJO, SOLC, '#4A9BEA'][i % 5])); }
      im.castShadow = true; g.add(im);
      [0, 1, 2].forEach(i => caja3(g, .9, .3 + i * .3, .9, p[i % 3], -w * .28 + i * .5, .08, -d * .28, .15));
    },
    bebes(g, o, p, w, d) {
      caja3(g, w * .9, .08, d * .9, p[3], 0, 0, 0, .3, false);
      caja3(g, .7, .7, .7, p[0], -.8, .08, -.6, .18); caja3(g, .6, .5, .6, p[1], .2, .08, -.8, .15); caja3(g, .6, .35, .6, p[2], .9, .08, .3, .15);
      const m = cil(g, .45, .45, 1, p[2], -.6, .08, .7, 18); m.rotation.z = Math.PI / 2; m.position.y = .53;
      aro(g, .5, .12, p[1], .7, .2, -.1).rotation.x = Math.PI / 2;
    },
    mecanico(g, o, p, w, d, tipo) {
      const R = Math.min(w, d) * .44;
      if (tipo === 'Mini tren') {
        const v = aro(g, 1, .05, METAL, 0, .05, 0); v.rotation.x = Math.PI / 2; v.scale.set(w * .44, d * .4, 1);
        const tren = grupo(g);
        const vag = [p[0], p[1], p[2]].map((c, i) => { const q = grupo(tren); caja3(q, .9, i ? .5 : .75, .62, c, 0, .18, 0, .14); if (!i) { cil(q, .1, .14, .45, OSCURO, .25, .93, 0, 10); caja3(q, .4, .45, .62, p[3], -.2, .93, 0, .08); } [-1, 1].forEach(s => [-.28, .28].forEach(xx => { const r = cil(q, .14, .14, .06, OSCURO, xx, .14, s * .33, 12); r.rotation.x = Math.PI / 2; r.position.y = .14; })); return q; });
        const pos = a => [Math.cos(a) * w * .44, Math.sin(a) * d * .4];
        const ubicar = a0 => vag.forEach((q, i) => { const a = a0 - i * .42, [x, z] = pos(a), [x2, z2] = pos(a + .01); q.position.set(x, 0, z); q.rotation.y = -Math.atan2(z2 - z, x2 - x); });
        ubicar(0);
        if (!quieto) animar(tren, t => ubicar(t * .45));
        return;
      }
      cil(g, R, R, .28, B, 0, 0, 0, 30, true);
      cil(g, R * .96, R * .96, .08, p[1], 0, .28, 0, 30);
      cil(g, .14, .14, 2.7, METAL, 0, .3, 0, 10);
      const gira = grupo(g);
      if (tipo === 'Avioncitos') {
        for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2, x = Math.cos(a) * R * .75, z = Math.sin(a) * R * .75; const brazo = cil(gira, .035, .035, R * .75, METAL, x / 2, 2.2, z / 2, 6); brazo.rotation.set(0, -a, Math.PI / 2); brazo.position.y = 2.2; const av = grupo(gira, x, 1.1, z); av.rotation.y = -a; capsula(av, .2, .6, p[i % 3]).rotation.z = Math.PI / 2; caja3(av, .14, .04, 1, p[(i + 1) % 3], 0, .05, 0, .04); }
        cono(g, .5, .6, p[0], 0, 3, 0);
      } else {
        for (let i = 0; i < 8; i++) { const c = malla(g, geo('tc' + i, () => new THREE.ConeGeometry(R * 1.06, 1.1, 18, 1, false, i * Math.PI / 4, Math.PI / 4)), mat(i % 2 ? B : p[0]), 0, 3.25, 0); c.castShadow = true; }
        for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8; esf(g, .13, i % 2 ? p[2] : B, Math.cos(a) * R * 1.05, 2.68, Math.sin(a) * R * 1.05, 8); }
        for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3, x = Math.cos(a) * R * .7, z = Math.sin(a) * R * .7; cil(gira, .025, .025, 2.4, SOLC, x, .36, z, 6); const cab = grupo(gira, x, .95, z); cab.rotation.y = -a; capsula(cab, .17, .45, i % 2 ? B : p[2]).rotation.z = Math.PI / 2; esf(cab, .14, i % 2 ? B : p[2], .38, .32, 0, 10); }
      }
      if (!quieto) animar(gira, t => { gira.rotation.y = -t * .5; });
    },
    autos(g, o, p, w, d) {
      caja3(g, w * .94, .05, d * .9, '#3A4252', 0, 0, 0, .2, false);
      [[0, -1, w * .94, .35], [0, 1, w * .94, .35], [-1, 0, .35, d * .9], [1, 0, .35, d * .9]].forEach(([sx, sz, ww, dd]) => caja3(g, ww, .45, dd, p[3], sx * (w * .47 - .17), 0, sz * (d * .45 - .17), .12));
      for (let i = 0; i < 4; i++) { const a = grupo(g, (i % 2 ? 1 : -1) * w * .2, 0, (i < 2 ? -1 : 1) * d * .18); a.rotation.y = i * 1.3; caja3(a, 1.1, .4, .78, p[i % 3], 0, .12, 0, .3); aro(a, .5, .1, OSCURO, 0, .2, 0).rotation.x = Math.PI / 2; esf(a, .18, PIELES[i], -.1, .8, 0, 12); cil(a, .02, .02, 1.2, METAL, -.35, .5, 0, 4); if (!quieto) { const f = i * 1.7; animar(a, t => { a.rotation.y = f + Math.sin(t * .6 + f) * .5; }); } }
    },
    toro(g, o, p, w, d) {
      const R = Math.min(w, d) * .4;
      aro(g, R, .42, p[0], 0, .42, 0).rotation.x = Math.PI / 2;
      cil(g, R, R, .1, p[3], 0, 0, 0, 30);
      cil(g, .3, .4, .7, METAL, 0, .1, 0, 12);
      const toro = grupo(g, 0, .8, 0);
      capsula(toro, .32, .8, '#7A4A2A').rotation.z = Math.PI / 2;
      caja3(toro, .45, .45, .4, '#6A3E22', .78, .25, 0, .12);
      [-1, 1].forEach(s => { const c = cono(toro, .06, .3, B, .9, .62, s * .2, 8); c.rotation.x = s * .9; });
      if (!quieto) animar(toro, t => { toro.rotation.y = Math.sin(t * 1.4) * .6; toro.rotation.z = Math.sin(t * 2.6) * .12; });
    },
    circuito(g, o, p, w, d) {
      caja3(g, w * .94, .05, d * .9, p[3], 0, 0, 0, .3, false);
      for (let i = 0; i < 5; i++) cono(g, .18, .45, '#FF8A3D', -w * .38 + i * w * .19, .05, -d * .3, 12);
      for (let i = 0; i < 3; i++) { const x = -w * .3 + i * w * .3; [-1, 1].forEach(s => cil(g, .04, .04, .7, B, x, .05, s * .5, 6)); caja3(g, .08, .08, 1.1, p[i % 2], x, .7, 0, .02, false); }
      const tu = cil(g, .55, .55, 1.8, p[0], w * .25, .05, d * .25, 18); tu.rotation.z = Math.PI / 2; tu.position.y = .6;
      [0, 1, 2].forEach(i => aro(g, .32, .12, OSCURO, -w * .25 + i * .7, .12, d * .28).rotation.x = Math.PI / 2);
    },
    futbolburbuja(g, o, p, w, d) {
      caja3(g, w * .95, .05, d * .92, '#6DBB7A', 0, 0, 0, .3, false);
      caja3(g, .06, .02, d * .8, B, 0, .05, 0, 0, false);
      aro(g, 1, .03, B, 0, .07, 0).rotation.x = Math.PI / 2;
      [-1, 1].forEach(s => { const a = aro(g, .9, .06, B, s * w * .44, 0, 0, Math.PI); a.rotation.y = Math.PI / 2; });
      for (let i = 0; i < 4; i++) { const b = grupo(g, (i % 2 ? 1 : -1) * w * .18 * (1 + (i > 1)), 0, (i < 2 ? -1 : 1) * d * .16); persona(b, 0, 0, i % 2 ? p[0] : p[1], .7); esf(b, .62, cristal('#DDEFFF'), 0, .62); if (!quieto) { const f = i * 1.3; animar(b, t => { b.position.x += Math.sin(t * .8 + f) * .004; b.rotation.y = Math.sin(t + f) * .3; }); } }
      esf(g, .18, B, 0, .18, 0, 12);
    },
    lasertag(g, o, p, w, d) {
      caja3(g, w * .95, .05, d * .92, '#232838', 0, 0, 0, .3, false);
      [[-.3, -.25, 1.2, 1.4, 1], [.1, -.3, .8, 1.8, .8], [.32, .1, 1.4, 1.2, 1], [-.15, .25, 1, 1.6, 1.2], [.05, .02, .7, 1, .7]].forEach(([x, z, ww, h, dd], i) => { caja3(g, ww, h, dd, i % 2 ? '#3D2E6B' : '#1E5C6B', x * w, .05, z * d, .3); caja3(g, ww * .9, .06, .04, brillo(i % 2 ? '#3FE0FF' : '#FF3FA4'), x * w, h * .6, z * d + dd / 2, 0, false); });
      [0, 1].forEach(i => persona(g, (i ? .2 : -.4) * w, (i ? .3 : -.05) * d, i ? p[0] : p[1], .75));
    },
    cancha(g, o, p, w, d) {
      caja3(g, w * .97, .05, d * .95, '#5DB26C', 0, 0, 0, .3, false);
      for (let i = 1; i < 6; i += 2) caja3(g, w * .97 / 6, .052, d * .95, '#69BE78', -w * .97 / 2 + w * .97 / 12 * (2 * i + 1), 0, 0, 0, false);
      caja3(g, .08, .02, d * .86, B, 0, .06, 0, 0, false);
      aro(g, Math.min(d * .15, 1.5), .04, B, 0, .07, 0).rotation.x = Math.PI / 2;
      [-1, 1].forEach(s => { caja3(g, w * .9, .02, .08, B, 0, .06, s * d * .43, 0, false); caja3(g, .08, .02, d * .86, B, s * w * .45, .06, 0, 0, false); });
      [-1, 1].forEach(s => { const a = grupo(g, s * w * .45, 0, 0); [-1, 1].forEach(k => cil(a, .07, .07, 1.6, B, 0, 0, k * 1.5, 8)); const tr = cil(a, .07, .07, 3, B, 0, 0, 0, 8); tr.rotation.x = Math.PI / 2; tr.position.y = 1.6; caja3(a, .8, 1.5, 3, cristal('#FFFFFF'), s * .4, 0, 0, 0, false); });
      for (let i = 0; i < 6; i++) { const m = persona(g, (i < 3 ? -1 : 1) * w * (.1 + (i % 3) * .1), (i % 3 - 1) * d * .25, i < 3 ? p[0] : p[1], .7); if (!quieto) { const f = i * 1.1; animar(m, t => { m.position.x += Math.sin(t * 1.2 + f) * .006; }); } }
      const arb = persona(g, w * .02, d * .34, OSCURO, .85); caja3(arb, .12, .16, .02, SOLC, .2, .7, .12, 0, false);
      esf(g, .2, B, w * .04, .2, -d * .05, 12);
    },
    circuitoautos(g, o, p, w, d) {
      caja3(g, w * .96, .05, d * .94, '#CFE8C0', 0, 0, 0, .4, false);
      const R = d * .3, L = Math.max(.5, w * .9 - 2 * R - 1.2), an = .9, asf = mat('#3A4252');
      [-1, 1].forEach(s => { const m = malla(g, geo(`ring${r2(R)}`, () => { const r = new THREE.RingGeometry(R - an / 2, R + an / 2, 36, 1, -Math.PI / 2, Math.PI); r.rotateX(-Math.PI / 2); return r; }), asf, s * L / 2, .065, 0); m.rotation.y = s > 0 ? 0 : Math.PI; });
      [-1, 1].forEach(s => caja3(g, L, .02, an, '#3A4252', 0, .05, s * R, 0, false));
      for (let i = 0; i < 8; i++) cono(g, .12, .3, i % 2 ? B : '#FF8A3D', -L / 2 + i * L / 7, .05, R + an / 2 + .25, 10);
      const per = 2 * L + 2 * Math.PI * R, pos = u => { let s = (u % 1) * per; if (s < L) return [-L / 2 + s, R, 0]; s -= L; if (s < Math.PI * R) { const a = s / R; return [L / 2 + Math.sin(a) * R, Math.cos(a) * R, a]; } s -= Math.PI * R; if (s < L) return [L / 2 - s, -R, Math.PI]; s -= L; const a = s / R; return [-L / 2 - Math.sin(a) * R, -Math.cos(a) * R, Math.PI + a]; };
      for (let i = 0; i < 3; i++) { const a = grupo(g); caja3(a, .9, .32, .55, p[i % 3], 0, .1, 0, .2); esf(a, .16, PIELES[i], -.05, .62, 0, 10); [[-.3, -.3], [.3, -.3], [-.3, .3], [.3, .3]].forEach(([x, z]) => { const r = cil(a, .1, .1, .08, OSCURO, x, 0, z, 10); r.rotation.x = Math.PI / 2; r.position.y = .1; }); const f = i / 3, c = t => { const [x, z, ang] = pos(t * .05 + f); a.position.set(x, .07, z); a.rotation.y = ang; }; c(0); if (!quieto) animar(a, c); }
    },
    tesoro(g, o, p, w, d) {
      caja3(g, .9, .5, .6, '#A86F4C', -w * .15, 0, 0, .08);
      const tapa = cil(g, .3, .3, .9, '#8A5634', -w * .15, 0, 0, 14); tapa.rotation.z = Math.PI / 2; tapa.position.set(-w * .15, .55, -.05);
      [0, 1, 2, 3, 4].forEach(i => esf(g, .08, SOLC, -w * .15 - .24 + i * .12, .88, .2, 8));
      caja3(g, 1, .02, .7, '#F3DDB0', w * .22, 0, d * .1, .02, false);
      [-1, 1].forEach(s => { caja3(g, .5, .03, .08, ROJO, w * .22, .02, d * .1, 0, false).rotation.y = s * .78; });
    },
    tradicionales(g, o, p, w, d) {
      caja3(g, w * .95, .04, d * .9, '#CFE8C0', 0, 0, 0, .3, false);
      for (let i = 0; i < 3; i++) { const k = grupo(g, -w * .32 + i * 1, 0, -d * .2); cil(k, .28, .3, .7, '#C9A97A', 0, 0, 0, 12); persona(k, 0, 0, p[i % 3], .62, .25); if (!quieto) { const f = i * .9; animar(k, t => { k.position.y = Math.abs(Math.sin(t * 3 + f)) * .3; }); } }
      const soga = cil(g, .04, .04, w * .6, '#C9A97A', w * .08, 0, d * .22, 6); soga.rotation.z = Math.PI / 2; soga.position.y = .5;
      [-1, 1].forEach(s => [0, 1].forEach(k => persona(g, w * .08 + s * (w * .2 + k * .55), d * .22, s > 0 ? p[0] : p[1], .65)));
    },
    talleres(g, o, p, w, d) {
      caja3(g, w * .8, .06, d * .46, B, 0, .55, 0, .1);
      [-1, 1].forEach(s => [-1, 1].forEach(k => cil(g, .04, .04, .55, METAL, s * w * .36, 0, k * d * .18, 6)));
      for (let i = 0; i < 5; i++) { const x = -w * .32 + i * w * .16; cil(g, .1, .12, .12, [p[0], p[1], p[2], SOLC, '#7FD1AE'][i], x, .61, -d * .08, 10); persona(g, x, (i % 2 ? 1 : -1) * d * .38, p[i % 3], .6); }
      caja3(g, .5, .02, .35, p[0], w * .2, .61, .06, 0, false);
    },
    paintball(g, o, p, w, d) {
      caja3(g, w * .97, .05, d * .95, '#8FBF6A', 0, 0, 0, .3, false);
      [[0, -1, w * .97, .05], [0, 1, w * .97, .05], [-1, 0, .05, d * .95], [1, 0, .05, d * .95]].forEach(([sx, sz, ww, dd]) => caja3(g, ww, 2.4, dd, cristal('#1B2A47'), sx * w * .485, 0, sz * d * .475, 0, false));
      [[-.3, -.25], [-.32, .2], [-.1, 0], [.1, -.15], [.12, .28], [.32, -.2], [.3, .18], [0, .36], [0, -.36]].forEach(([x, z], i) => { if (i % 3 === 2) cil(g, .45, .45, 1.3, i % 2 ? p[0] : p[1], x * w, .05, z * d, 14); else caja3(g, 1.6, 1.1, .7, i % 2 ? p[0] : '#FF8A3D', x * w, .05, z * d, .3); });
      for (let i = 0; i < 10; i++) cil(g, .2 + (i % 3) * .1, .2 + (i % 3) * .1, .01, [SOLC, '#FF7DB0', '#3FE0FF', '#7FD1AE'][i % 4], Math.sin(i * 7) * w * .35, .055, Math.cos(i * 5) * d * .35, 12);
      for (let i = 0; i < 4; i++) { const m = persona(g, (i < 2 ? -1 : 1) * w * .42, (i % 2 ? .25 : -.25) * d, i < 2 ? '#4E7A3A' : '#2E4A6B', .8); caja3(m, .3, .14, .1, OSCURO, 0, .95, .18, .03, false); }
    },
    arqueria(g, o, p, w, d) {
      caja3(g, w * .96, .05, d * .92, '#CFE8C0', 0, 0, 0, .3, false);
      [-1, 1].forEach(s => [-.25, .25].forEach(z => caja3(g, 1.4, 1, .6, s > 0 ? p[0] : p[1], s * w * .28, .05, z * d, .3)));
      caja3(g, .06, .02, d * .85, B, 0, .06, 0, 0, false);
      [-1, 1].forEach(s => { const dn = grupo(g, s * w * .45, 0, 0); cil(dn, .05, .05, 1.2, MADERA, 0, 0, 0, 6); [[.7, ROJO], [.5, B], [.3, ROJO], [.12, SOLC]].forEach(([r, c], i) => { const k = cil(dn, r, r, .06, c, 0, 0, 0, 20); k.rotation.z = Math.PI / 2; k.position.set(-s * i * .025, 1.3, 0); }); });
      for (let i = 0; i < 4; i++) persona(g, (i < 2 ? -1 : 1) * w * .14, (i % 2 ? .2 : -.2) * d, i < 2 ? p[1] : p[0], .75);
    },
    parrilla(g, o, p, w, d) {
      caja3(g, 1.4, .9, .7, OSCURO, 0, 0, -d * .1, .1);
      caja3(g, 1.3, .04, .6, '#5A6170', 0, .9, -d * .1, .02, false);
      for (let i = 0; i < 6; i++) caja3(g, .22, .06, .12, '#8A3B1E', -.5 + i * .2, .95, -d * .1 + (i % 2 ? .12 : -.1), .03, false);
      const humo = grupo(g, 0, 1.1, -d * .1), bs = [0, 1, 2].map(i => esf(humo, .16 + i * .05, mat('#E9EEF5', { transparent: true, opacity: .55 }), 0, i * .35, 0, 10));
      const mh = t => bs.forEach((b, i) => { const u = (t * .3 + i / 3) % 1; b.position.set(Math.sin(u * 6) * .15, u * 1.2, 0); b.scale.setScalar(.6 + u); }); mh(0); if (!quieto) animar(humo, mh);
      const pr = persona(g, .95, -d * .1, B, 1); cil(pr, .2, .22, .22, B, 0, 1.22, 0, 12);
      caja3(g, 1.2, .75, .7, MADERA, -w * .22, 0, d * .26, .08);
    },
    feria(g, o, p, w, d) {
      caja3(g, w * .8, .95, .6, B, 0, 0, d * .15, .1);
      [-1, 1].forEach(s => cil(g, .04, .04, 2.2, METAL, s * w * .38, 0, d * .15 - .2, 6));
      techoRayado(grupo(g, 0, 0, d * .05), w * .84, .9, 2.15, p[0]);
      [0, 1, 2].forEach(i => cil(g, .1, .1, .22, [ROJO, SOLC, '#4A9BEA'][i], -.3 + i * .3, .95, d * .15, 10));
      const sapo = caja3(g, .8, .7, .7, p[1], w * .3, 0, -d * .28, .12); esf(g, .22, '#6DBB7A', w * .3, .9, -d * .28, 12);
      persona(g, -w * .2, -d * .25, p[2], .7);
      return sapo;
    },
    gamer(g, o, p, w, d) {
      cil(g, Math.min(w, d) * .48, Math.min(w, d) * .48, .03, '#232838', 0, 0, 0, 30);
      [-1, 1].forEach(s => { caja3(g, 1.3, .7, .5, OSCURO, s * w * .22, 0, -d * .25, .08); caja3(g, 1.25, .75, .08, OSCURO, s * w * .22, .9, -d * .32, .03); caja3(g, 1.12, .62, .02, mat(s > 0 ? p[0] : p[1], { emissive: s > 0 ? p[0] : p[1], emissiveIntensity: .7 }), s * w * .22, .96, -d * .27, 0, false); });
      for (let i = 0; i < 3; i++) { const b = esf(g, .42, p[i % 3], -w * .25 + i * w * .25, .25, d * .15, 14); b.scale.y = .55; persona(g, -w * .25 + i * w * .25, d * .18, p[(i + 1) % 3], .6, .3); }
    },
    camion(g, o, p, w, d) {
      // v13 (17/12): como los camiones gamer de los proveedores: remolque con gráfica de la temática, ventanas con
      // pantallas encendidas, luces LED abajo, escalera y una cabina adelante
      const NEG = '#151A26', rw = w * .72, rx = -w * .12, rh = 2.4, rd = d * .8;
      caja3(g, rw, rh, rd, NEG, rx, .55, 0, .22);
      // gráfica: franjas diagonales de colores sobre los dos costados
      [-1, 1].forEach(sz => {
        [p[0], p[1], p[2]].forEach((c, i) => { const f = caja3(g, rw * .34, .22, .04, brillo(c), rx - rw * .22 + i * rw * .12, 1.1 + i * .28, sz * (rd / 2 + .02), 0, false); f.rotation.z = .35; });
        for (let k = 0; k < 4; k++) { const x = rx + rw * (.02 + k * .12); caja3(g, .9, .55, .05, '#0B0F18', x, 1.6, sz * (rd / 2 + .02), .05, false); caja3(g, .78, .44, .02, brillo([p[0], p[1], p[2], '#4A9BEA'][k % 4]), x, 1.65, sz * (rd / 2 + .05), 0, false); }
        caja3(g, rw * .96, .05, .03, brillo(p[1]), rx, .6, sz * (rd / 2 + .03), 0, false);
      });
      emblema(g, EMB_ACT, p, .4, rx - rw * .36, 2.2, rd / 2 + .08, true);
      // cabina
      caja3(g, w * .2, 1.7, rd * .94, p[0] === B ? p[1] : p[0], w * .36, .55, 0, .3);
      caja3(g, w * .06, .7, rd * .8, mat('#9CC9F2', { roughness: .1, metalness: .2 }), w * .45, 1.35, 0, .05, false);
      caja3(g, w * .2, .25, rd * .96, METAL, w * .36, .4, 0, .08);
      // ruedas con aro y luces abajo
      [-.42, -.22, .08, .38].forEach(x => [-1, 1].forEach(sz => { const r = cil(g, .42, .42, .3, OSCURO, 0, 0, 0, 18); r.rotation.x = Math.PI / 2; r.position.set(x * w, .42, sz * rd * .47); const ar = cil(g, .2, .2, .32, METAL, 0, 0, 0, 12); ar.rotation.x = Math.PI / 2; ar.position.set(x * w, .42, sz * rd * .47); }));
      // escalera a la puerta de atrás
      [0, 1, 2].forEach(i => caja3(g, .5, .16 * (i + 1), .9, METAL, -w * .52 + i * .14, 0, rd * .1, .03));
      caja3(g, .06, 1.9, .9, '#0B0F18', rx - rw / 2 - .02, .6, rd * .1, 0, false);
    },
    vr(g, o, p, w, d) {
      cil(g, Math.min(w, d) * .4, Math.min(w, d) * .4, .1, p[3], 0, 0, 0, 28);
      const k = persona(g, 0, 0, p[0], .85, .1); caja3(k, .3, .14, .2, OSCURO, 0, .88, .12, .05, false);
      [-1, 1].forEach(s => { cil(g, .04, .04, 1.8, METAL, s * w * .35, 0, -d * .3, 6); esf(g, .1, brillo('#3FE0FF'), s * w * .35, 1.85, -d * .3, 10); });
      if (!quieto) animar(k, t => { k.rotation.y = Math.sin(t * .7) * 1.2; });
    },
    granja(g, o, p, w, d) {
      caja3(g, w * .92, .04, d * .92, '#CBE5A8', 0, 0, 0, .3, false);
      const n = 6;
      for (let i = 0; i <= n; i++) [[-1, 0], [1, 0], [0, -1], [0, 1]].forEach(([sx, sz]) => { const x = sx ? sx * w * .44 : -w * .44 + i * w * .88 / n, z = sz ? sz * d * .44 : -d * .44 + i * d * .88 / n; cil(g, .05, .05, .7, MADERA, x, 0, z, 6); });
      [[-1, 0, w * .9, .06], [1, 0, w * .9, .06], [0, -1, .06, d * .9], [0, 1, .06, d * .9]].forEach(([sx, sz, ww, dd]) => [.3, .55].forEach(y => caja3(g, sz ? ww : .06, .06, sz ? .06 : dd, MADERA, sx * w * .44, y, sz * d * .44, 0, false)));
      caja3(g, .9, .5, .6, '#E8C25A', w * .25, 0, -d * .25, .08);
      [[-.15, -.1, B], [.12, .12, '#F2F2F2']].forEach(([x, z, c]) => { const ov = grupo(g, x * w, 0, z * d); const cu = esf(ov, .32, c, 0, .45, 0, 14); cu.scale.x = 1.3; esf(ov, .15, OSCURO, .42, .55, 0, 10); [-.18, .18].forEach(xx => [-.12, .12].forEach(zz => cil(ov, .04, .04, .25, OSCURO, xx, 0, zz, 5))); });
      const ch = grupo(g, w * .1, 0, d * .28); const cu = esf(ch, .3, '#F6A6B8', 0, .35, 0, 14); cu.scale.x = 1.25; cil(ch, .08, .08, .1, '#E98AA0', .38, .32, 0, 8).rotation.z = Math.PI / 2;
      for (let i = 0; i < 4; i++) esf(g, .1, SOLC, -w * .3 + i * .22, .1, d * .3, 10);
    },
    pintacaritas(g, o, p, w, d) {
      caja3(g, 1, .7, .6, B, 0, 0, -d * .2, .08);
      const es = aro(g, .32, .05, p[0], 0, 1.25, -d * .32); cil(g, .3, .3, .02, '#DDE6F0', 0, 1.25, -d * .33, 18).rotation.x = Math.PI / 2;
      es.rotation.y = 0;
      [0, 1, 2, 3].forEach(i => cil(g, .06, .06, .1, [ROJO, SOLC, '#4A9BEA', p[2]][i], -.3 + i * .2, .7, -d * .12, 8));
      cil(g, .2, .2, .45, p[1], 0, 0, d * .15, 12);
      persona(g, 0, d * .15, p[2], .65, .45);
      persona(g, w * .3, -d * .05, p[0], .95);
    },
    escenario(g, o, p, w, d) {
      caja3(g, w * .95, .42, d * .82, B, 0, 0, 0, .2);
      caja3(g, w * .96, .3, .04, p[2], 0, .06, d * .41, 0, false);
      caja3(g, w * .95, 2.6, .18, p[0], 0, .42, -d * .38, .06);
      aro(g, .8, .08, p[1], 0, 1.9, -d * .28);
      emblema(g, EMB_ACT, p, .72, 0, 1.9, -d * .25);
      [-1, 1].forEach(s => { esf(g, .2, p[1], s * w * .36, 2.7, -d * .3, 12); esf(g, .16, p[2], s * w * .4, 2.45, -d * .28, 12); });
      const figs = (o.figuras || []).slice(0, 4), paso = w * .8 / Math.max(1, figs.length);
      figs.forEach((k, i) => FIG[k] ? FIG[k](g, -w * .4 + paso * (i + .5), .1, p) : FIG.figura(g, -w * .4 + paso * (i + .5), .1, p));
    },
    // PROPUESTA v6 (para aprobar): telón temático detrás del escenario, con guirnalda de globos y medallón
    telon(g, o, p, w, d) {
      const h = 3.2, n = Math.max(4, Math.round(w / .7));
      for (let i = 0; i < n; i++) caja3(g, w / n + .002, h, .16, i % 2 ? p[0] : p[1], -w / 2 + (w / n) * (i + .5), 0, 0, 0, false);
      const med = cil(g, 1.18, 1.18, .12, B, 0, 0, 0, 40); med.rotation.x = Math.PI / 2; med.position.set(0, 1.75, .14);
      emblema(g, EMB_ACT, p, .92, 0, 1.75, .36);
      const cols = [p[0], p[1], p[2], B, SOLC];
      for (let i = 0; i <= 26; i++) { const u = i / 26, x = -w / 2 + w * u, y = h + .1 + Math.sin(u * Math.PI) * .25 - (i % 3 === 0 ? .14 : 0); esf(g, i % 2 ? .26 : .32, cols[i % cols.length], x, y, .2 + (i % 2) * .12, 12); }
      [-1, 1].forEach(sx => { for (let i = 0; i < 6; i++) esf(g, i % 2 ? .24 : .3, cols[(i + 2) % cols.length], sx * (w / 2 + .05), .3 + i * .5, .22, 12); });
    },
    // PROPUESTA v6: banderines de colores que cruzan sobre la pista
    guirnaldas(g, o, p, w, d) {
      const cols = [p[0], p[1], p[2], SOLC, '#FF7DB0', '#3FCF9B'];
      [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([sx, sz]) => cil(g, .05, .05, 3.5, METAL, sx * w / 2, 0, sz * d / 2, 6));
      [[-w / 2, -d / 2, w / 2, d / 2], [w / 2, -d / 2, -w / 2, d / 2], [-w / 2, 0, w / 2, 0]].forEach(([x1, z1, x2, z2], c) => {
        const L = Math.hypot(x2 - x1, z2 - z1), n = Math.max(8, Math.round(L / .5)), ang = Math.atan2(z2 - z1, x2 - x1), pts = [];
        for (let i = 0; i <= n; i++) {
          const u = i / n, x = x1 + (x2 - x1) * u, z = z1 + (z2 - z1) * u, y = 3.4 - Math.sin(u * Math.PI) * .55;
          pts.push(new THREE.Vector3(x, y, z));
          if (i && i < n) {
            const b = malla(g, geo('band2', () => { const s = new THREE.Shape(); s.moveTo(-.17, 0); s.lineTo(.17, 0); s.lineTo(0, -.4); s.lineTo(-.17, 0); return new THREE.ShapeGeometry(s); }), mat(cols[(i + c) % cols.length], { side: THREE.DoubleSide }), x, y, z);
            b.rotation.y = -ang; b.castShadow = false;
            if (!quieto) { const f = i * .5 + c; animar(b, t => { b.rotation.x = Math.sin(t * 1.7 + f) * .3; }); }
          }
        }
        g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: '#8A94A6' })));
      });
    },
    // PROPUESTA v6: entrada con columnas de globos (y arco si lo pidieron)
    entrada(g, o, p, w, d) {
      const v = ENTRADAS[o.var] ? o.var : o.arco ? 'arco' : 'columnas', cols = [p[0], p[1], B, p[2]], alto = v === 'columnas' || v === 'arco' ? 8 : 5;
      [-1, 1].forEach(sx => { for (let i = 0; i < alto; i++) esf(g, .26, cols[i % 4], sx * w / 2, .26 + i * .36, (i % 2) * .06, 12); esf(g, .34, SOLC, sx * w / 2, .26 + alto * .36 - .1, 0, 14); });
      if (v === 'arco') arcoGlobos(g, w / 2, cols, 3.0, 0, .24);
      if (v === 'letrero') {
        const c = grupo(g, -w / 2 - 1.1, 0, .2);
        [-1, 1].forEach(s => { const pa = cil(c, .025, .025, 1.85, MADERA, s * .36, 0, .06, 6); pa.rotation.x = -.12; });
        cil(c, .025, .025, 1.85, MADERA, 0, 0, -.25, 6).rotation.x = .28;
        caja3(c, 1, 1.3, .04, p[0], 0, .62, .1, 0, false);
        cartel(c, o.lineas || ['¡Bienvenidos!'], .9, 1.2, B, T, 0, 1.27, .125);
        [[-.5, 1.95, p[1]], [-.32, 2.1, B], [.45, 1.98, p[2]]].forEach(([x, y, col]) => esf(c, .16, col, x, y, .12, 12));
      }
      if (v === 'marco') {
        const c = grupo(g, -w / 2 - 1.2, 0, .2), F = 1.25, yc = 1.3;
        caja3(c, F + .16, .12, .1, B, 0, yc + F / 2 - .06, 0, 0); caja3(c, F + .16, .12, .1, B, 0, yc - F / 2 - .06, 0, 0);
        [-1, 1].forEach(s => { caja3(c, .12, F, .1, B, s * F / 2, yc - F / 2, 0, 0); cil(c, .03, .03, yc - F / 2, METAL, s * .3, 0, 0, 6); });
        cartel(c, o.lineas || ['Feliz', 'cumpleaños'], F - .1, F - .1, p[0], luzC(p[0]) > .62 ? T : B, 0, yc, 0);
        for (let i = 0; i < 16; i++) { const a = -Math.PI * .15 + i * .22; esf(c, .13 + (i % 3) * .06, cols[i % 4], Math.cos(a) * F * .72 * (i % 2 ? 1 : .92), yc + Math.sin(a) * F * .72, .12, 12); }
      }
    },
    mesatorta(g, o, p, w, d) {
      if (TORTA[o.var]) return TORTA[o.var](g, o, p, w, d);
      // v16 (17/12, "más realista"): panel de fondo con círculo, mesa con faldón plisado, torta de tres pisos con
      // chorreado y perlitas sobre una base, velas, cupcakes y platitos a los lados
      const tw = w * .62, D = d * .42, ty = .78, clara = c => new THREE.Color(c).lerp(new THREE.Color('#FFFFFF'), .55).getStyle();
      const fondo = grupo(g, 0, 0, -D / 2 - .12);
      caja3(fondo, tw * 1.2, 2.1, .08, clara(p[3] === B ? p[0] : p[3]), 0, 0, 0, .04);
      { const ci = cil(fondo, .7, .7, .05, clara(p[2]), 0, 0, .05, 36); ci.rotation.x = Math.PI / 2; ci.position.y = 1.45; aro(fondo, .72, .03, mat(SOLC, { metalness: .5, roughness: .3 }), 0, 1.45, .1); }
      caja3(g, tw, .05, D, B, 0, ty - .05, 0, .03, false);
      for (let i = 0; i < 12; i++) caja3(g, tw / 12 + .01, ty - .05, .04, i % 2 ? p[0] : clara(p[0]), -tw / 2 + tw / 12 * (i + .5), 0, D / 2, .015, false);
      [-1, 1].forEach(sx => caja3(g, .04, ty - .05, D, p[0], sx * tw / 2, 0, 0, .015, false));
      const s = o.torta ? 1.25 : 1, k = grupo(g, 0, ty, 0), plata = mat('#E3E8EF', { metalness: .45, roughness: .3 });
      cil(k, .2 * s, .14 * s, .1 * s, plata, 0, 0, 0, 24); cil(k, .46 * s, .46 * s, .025, plata, 0, .1 * s, 0, 32);
      let y = .1 * s + .025;
      [[.36, .26, p[0]], [.26, .23, B], [.17, .2, p[1]]].forEach(([r, h, col], n) => {
        r *= s; h *= s; cil(k, r, r, h, col, 0, y, 0, 32);
        const glas = n === 1 ? p[0] : B; cil(k, r + .006, r + .006, .035, glas, 0, y + h - .03, 0, 32);
        for (let j = 0; j < 14; j++) { const a = j / 14 * Math.PI * 2, gota = esf(k, .026 * s, glas, Math.cos(a) * (r + .004), y + h - .05 - (j % 3) * .02, Math.sin(a) * (r + .004), 8); gota.scale.y = 1.8; }
        for (let j = 0; j < 22; j++) { const a = j / 22 * Math.PI * 2; esf(k, .016 * s, B, Math.cos(a) * (r + .01), y + .016, Math.sin(a) * (r + .01), 6); }
        y += h;
      });
      [-.06, 0, .06].forEach((x, i) => { cil(k, .012, .012, .14, [SOLC, p[2], '#FFB3C7'][i], x * s, y, (i - 1) * .03, 6); esf(k, .022, brillo('#FFB13D'), x * s, y + .17, (i - 1) * .03, 8).scale.y = 1.5; });
      if (o.torta) malla(k, estrellaGeo(.16, .07, .04), mat(SOLC), 0, y + .45, 0);
      [-1, 1].forEach(sx => { for (let j = 0; j < 3; j++) { const x = sx * (tw * .32 + (j % 2) * .12), z = -D * .15 + j * .14; cil(g, .05, .04, .07, '#E3B778', x, ty, z, 10); esf(g, .052, [p[0], p[2], '#FFB3C7'][j], x, ty + .1, z, 10); } [0, 1, 2].forEach(i => cil(g, .12, .12, .012, B, sx * tw * .42, ty + i * .014, D * .25, 16)); });
      if (o.arco) arcoGlobos(grupo(g, 0, 0, -d * .32), w * .45, [p[0], p[1], p[2], B], 0, 0, .2);
      if (o.deco) [-1, 1].forEach(sx => { for (let i = 0; i < 6; i++) esf(g, .22, p[i % 3], sx * (w * .46), .22 + i * .34, -d * .1 + (i % 2) * .05, 12); });
      if (o.trono) { const tr = grupo(g, tw * .62, 0, d * .25); caja3(tr, .6, .45, .55, '#E2C98F', 0, 0, 0, .08); caja3(tr, .6, 1.1, .12, '#E2C98F', 0, .45, -.22, .08); [-1, 1].forEach(sx => esf(tr, .08, SOLC, sx * .26, 1.6, -.22, 8)); caja3(tr, .5, .08, .45, p[2], 0, .45, 0, .06, false); }
      if (o.regalo) [[.0, .0, p[0]], [.35, .05, p[2]], [.15, .3, B]].forEach(([x, y, c]) => caja3(g, .32, .28, .32, c, -tw * .62 + x, y, d * .22, .04));
    },
    photocall(g, o, p, w, d) {
      caja3(g, w * .92, 2.4, .18, p[1], 0, 0, -d * .2, .08);
      aro(g, .72, .07, p[0], 0, 1.3, -d * .08);
      [[-.32, 1.9], [.35, .7], [.28, 2.05], [-.38, .55]].forEach(([x, y], i) => { const e = malla(g, estrellaGeo(.16, .07, .05), mat([SOLC, p[2], B, p[0]][i]), x * w, y, -d * .08); e.rotation.z = i; });
      // v16: guirnalda de globos que sube por un costado y cruza arriba, un marco para la foto y la alfombra redonda
      for (let i = 0; i < 30; i++) { const t = i / 29, x = t < .45 ? -w * .46 + Math.sin(t * 9) * .06 : -w * .46 + (t - .45) / .55 * w * .75, y = t < .45 ? .2 + t / .45 * 2.1 : 2.3 + Math.sin((t - .45) * 9) * .12; esf(g, .14 + (i % 3) * .06, [p[0], p[2], B, SOLC][i % 4], x, y, -d * .08 + (i % 2) * .1, 12); }
      { const m = grupo(g, w * .28, 0, d * .12); [[0, 1.55, .9, .08], [0, .75, .9, .08]].forEach(([x, y, l, e]) => caja3(m, l, e, .06, SOLC, x, y, 0, .02, false)); [-1, 1].forEach(s => caja3(m, .08, .88, .06, SOLC, s * .41, .75, 0, .02, false)); cil(m, .02, .02, .75, METAL, 0, 0, -.1, 6); }
      cil(g, .5, .5, .02, p[2], 0, 0, d * .25, 24);
      if (o.neon) { aro(g, .45, .035, brillo('#FF5FA2'), -.35, 2.85, -d * .2, Math.PI); aro(g, .35, .035, brillo('#3FE0FF'), .45, 2.75, -d * .2, Math.PI); }
    },
    neon(g, o, p, w, d) {
      caja3(g, w * .9, 1.5, .12, T, 0, .4, 0, .06);
      aro(g, .32, .035, brillo('#FF5FA2'), -w * .2, 1.2, .08, Math.PI * 1.6);
      aro(g, .26, .035, brillo('#3FE0FF'), w * .05, 1.1, .08, Math.PI * 1.3);
      aro(g, .2, .035, brillo(SOLC), w * .27, 1.25, .08);
      [-1, 1].forEach(s => cil(g, .03, .03, .4, METAL, s * w * .35, 0, 0, 6));
    },
    dj(g, o, p, w, d) {
      caja3(g, w * .72, 1.05, d * .48, T, 0, 0, d * .08, .06);
      caja3(g, w * .7, .14, .03, brillo(p[0]), 0, .55, d * .08 + d * .24 + .01, 0, false);
      [-1, 1].forEach(s => { cil(g, .2, .2, .05, OSCURO, s * .38, 1.05, d * .08, 20); caja3(g, .55, 1.3, .5, OSCURO, s * w * .44, 0, -d * .05, .08); cil(g, .17, .17, .04, '#4A5263', s * w * .44, .8, -d * .05 + .26, 16).rotation.x = Math.PI / 2; });
      persona(g, 0, -d * .22, p[1], .95);
      if (o.luces) [-1, 1].forEach(s => { cil(g, .03, .03, 2.3, METAL, s * w * .48, 0, -d * .32, 6); [0, 1, 2].forEach(i => esf(g, .09, brillo([p[0], p[2], '#3FE0FF'][i]), s * w * .48, 2.1 + i * .15, -d * .25, 10)); });
    },
    parlantes(g, o, p, w, d) { [-1, 1].forEach(s => { cil(g, .03, .03, 1.2, METAL, s * w * .3, 0, 0, 6); caja3(g, .5, .8, .45, OSCURO, s * w * .3, 1.2, 0, .06); cil(g, .15, .15, .04, '#4A5263', s * w * .3, 1.5, .24, 14).rotation.x = Math.PI / 2; }); persona(g, 0, .2, p[0], .95); },
    pantalla(g, o, p, w, d) { [-1, 1].forEach(s => cil(g, .04, .04, 2.6, METAL, s * w * .44, 0, 0, 6)); caja3(g, w * .86, 1.6, .06, B, 0, .9, 0, 0); caja3(g, w * .8, 1.45, .02, mat(p[0], { emissive: p[0], emissiveIntensity: .35 }), 0, .97, .04, 0, false); caja3(g, .4, .2, .3, OSCURO, 0, .7, d * .4, .04); cil(g, .05, .05, .7, METAL, 0, 0, d * .4, 6); },
    karaoke(g, o, p, w, d) { cil(g, .45, .45, .05, p[2], 0, 0, .1, 20); cil(g, .02, .02, 1.3, METAL, 0, 0, .1, 6); esf(g, .06, OSCURO, 0, 1.36, .1, 8); caja3(g, .9, .55, .06, OSCURO, 0, .95, -d * .35, .03); caja3(g, .8, .45, .02, brillo(p[0]), 0, 1, -d * .32, 0, false); cil(g, .03, .03, .95, METAL, 0, 0, -d * .35, 6); persona(g, .3, .25, p[1], .7); },
    mesaregalos(g, o, p, w, d) { caja3(g, w * .85, .75, d * .55, B, 0, 0, 0, .05); [[-.6, 0, .4, p[0]], [-.15, .1, .32, p[2]], [.3, -.05, .45, p[1]], [.65, .1, .3, B], [-.35, .05, .25, p[3]]].forEach(([x, z, s, c]) => { caja3(g, s, s * .8, s, c, x * w * .5, .75, z, .04); caja3(g, s + .01, s * .82, .05, SOLC, x * w * .5, .75, z, 0, false); }); },
    globorevelacion(g, o, p, w, d) { cil(g, .3, .35, .25, B, 0, 0, 0, 16); const b = grupo(g); cil(b, .01, .01, 1.4, '#9AA4B2', 0, .25, 0, 4); esf(b, .85, T, 0, 2.5, 0, 24); [0, 1, 2, 3, 4].forEach(i => esf(b, .18, [p[0], p[1], p[2], B, SOLC][i], Math.cos(i * 1.3) * 1, 2.5 + Math.sin(i * 1.9) * .7, Math.sin(i * 1.3) * .6, 12)); if (!quieto) animar(b, t => { b.position.y = Math.sin(t * 1.2) * .08; }); },
    pista(g, o, p, w, d) {
      d = d || w;
      const n = Math.max(3, Math.round(w / 1.05)), m = Math.max(3, Math.round(d / 1.05)), c = w / n, cd = d / m;
      if (o.forma && o.forma !== 'rect') pistaForma(g, o.forma, w, d, p);
      else for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) caja3(g, c - .03, .05, cd - .03, (i + j) % 2 ? mat(p[0], { emissive: p[0], emissiveIntensity: .12 }) : mat(B), -w / 2 + c * (i + .5), 0, -d / 2 + cd * (j + .5), .04, false);
      const kids = Math.min(10, Math.max(3, Math.round(Math.min(w, d) * 1.2)));
      for (let k = 0; k < kids; k++) { const a = k / kids * Math.PI * 2, r = Math.min(w, d) * .26 * (k % 2 ? 1 : .6); const per = persona(g, Math.cos(a) * r, (o.forma === 'semi' ? -d * .05 : 0) + Math.sin(a) * r, [p[0], p[1], p[2], SOLC][k % 4], .66, .05); if (!quieto) { const f = k * .9; animar(per, t => { per.position.y = .05 + Math.abs(Math.sin(t * 4 + f)) * .16; per.rotation.y = Math.sin(t * 2 + f) * .6; }); } }
      if (o.disco) {
        cil(g, .008, .008, 1.2, '#9AA4B2', 0, 3.5, 0, 4);
        const bola = esf(g, .38, mat('#DCE4EE', { metalness: .85, roughness: .18 }), 0, 3.5, 0, 18);
        [p[0], p[2], '#3FE0FF', SOLC].forEach((col, i) => { const a = i * Math.PI / 2 + .4; const h = malla(g, geo('haz', () => new THREE.ConeGeometry(.9, 3.2, 16, 1, true)), mat(col, { transparent: true, opacity: .14, emissive: col, emissiveIntensity: .6, depthWrite: false, side: THREE.DoubleSide }), Math.cos(a) * .8, 1.75, Math.sin(a) * .8); h.castShadow = false; h.rotation.z = Math.cos(a) * .35; h.rotation.x = -Math.sin(a) * .35; });
        if (!quieto) animar(bola, t => { bola.rotation.y = t * .8; });
      }
      if (o.robot) { const r = grupo(g, w * .3, .05, -w * .3); caja3(r, .55, .8, .4, mat('#C9D3DF', { metalness: .4, roughness: .3 }), 0, .45, 0, .08); caja3(r, .45, .38, .38, mat('#C9D3DF', { metalness: .4, roughness: .3 }), 0, 1.3, 0, .08); caja3(r, .36, .1, .02, brillo('#3FE0FF'), 0, 1.5, .2, 0, false); [-1, 1].forEach(s => cil(r, .08, .08, .45, '#9AA6B8', s * .16, 0, 0, 8)); if (!quieto) animar(r, t => { r.rotation.y = Math.sin(t * 1.5) * .8; }); }
    },
    mesaN(g, o, p) {
      cil(g, .62, .62, .05, B, 0, .48, 0, 26, true); cil(g, .06, .1, .48, METAL, 0, 0, 0, 8);
      for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + (o.i || 0) * .3, x = Math.cos(a) * .92, z = Math.sin(a) * .92, s = grupo(g, x, 0, z); s.rotation.y = -a - Math.PI / 2; caja3(s, .34, .05, .32, p[i % 3], 0, .26, 0, .06, false); caja3(s, .34, .32, .05, p[i % 3], 0, .3, .15, .04, false); [-1, 1].forEach(sx => cil(s, .02, .02, .26, METAL, sx * .13, 0, 0, 4)); }
      if (o.centros) { cil(g, .08, .1, .22, p[1], 0, .53, 0, 10); esf(g, .12, p[2], 0, .85, 0, 10); }
      if (o.platos) for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + (o.i || 0) * .3; cil(g, .1, .1, .015, B, Math.cos(a) * .45, .505, Math.sin(a) * .45, 14); esf(g, .04, [SOLC, '#C77A3A', '#6DBB7A'][i % 3], Math.cos(a) * .45, .54, Math.sin(a) * .45, 8); }
      if (o.helio) [0, 1, 2].forEach(i => globo(g, Math.cos(i * 2.1) * .15, 2.1 + i * .18, Math.sin(i * 2.1) * .15, [p[0], p[1], p[2]][i], .2, 1.3 + i * .18));
    },
    mesaA(g, o, p) {
      cil(g, .78, .78, .05, B, 0, .74, 0, 28, true); cil(g, .07, .12, .74, METAL, 0, 0, 0, 8);
      for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, s = grupo(g, Math.cos(a) * 1.12, 0, Math.sin(a) * 1.12); s.rotation.y = -a - Math.PI / 2; caja3(s, .42, .06, .42, B, 0, .44, 0, .06, false); caja3(s, .42, .5, .06, B, 0, .48, .19, .04, false); [-1, 1].forEach(sx => cil(s, .025, .025, .44, METAL, sx * .17, 0, 0, 4)); }
      if (o.centros) { cil(g, .08, .1, .26, p[1], 0, .79, 0, 10); esf(g, .14, p[2], 0, 1.15, 0, 10); }
      // v15: papás sentados en tres de las sillas (el asiento está a .5 del piso)
      [1, 4, 6].forEach((i, k) => { const a = i * Math.PI / 4, q = grupo(g, Math.cos(a) * 1.12, 0, Math.sin(a) * 1.12); q.rotation.y = -a - Math.PI / 2 + Math.PI; persona(q, 0, .02, ['#E9EEF5', '#6C7A93', '#D98C6A', '#3F5A7A', '#F2D7A0'][((o.i || 0) * 3 + k) % 5], .95, .5 - .36 * .95, { sentado: .5, quieto: true }); });
    },
    toldo(g, o, p, w, d) { toldoDe(g, o, p, w, d); },
    // mesa baja de los chicos (v9): pegada al suelo sobre una manta, con cojines o puffs alrededor (referencia del dueño 10)
    mesaBaja(g, o, p) {
      if (o.var === 'picnic') return OBJ.picnic(g, o, p);
      caja3(g, 2.5, .02, 1.9, p[3] === B ? '#F3E3D3' : p[3], 0, 0, 0, .12, false);
      [-.7, 0, .7].forEach(z => caja3(g, 2.5, .024, .12, p[0], 0, 0, z, 0, false));
      caja3(g, 1.8, .06, .72, '#E9D5B7', 0, .3, 0, .04);
      [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => caja3(g, .07, .3, .07, '#D3B48C', sx * .8, 0, sz * .28, .02, false));
      const cols = [p[0], p[1], p[2], '#FFB3C7'];
      [-1, 1].forEach(s => [-.66, -.22, .22, .66].forEach((x, i) => {
        if (o.var === 'puffs') cil(g, .17, .19, .24, cols[(i + (s > 0 ? 1 : 0)) % 4], x, 0, s * .62, 16, true);
        else caja3(g, .4, .11, .4, cols[(i + (s > 0 ? 2 : 0)) % 4], x, 0, s * .64, .14);
      }));
      if (o.platos) [-.6, -.2, .2, .6].forEach(x => [-1, 1].forEach(s => { cil(g, .09, .09, .015, B, x, .36, s * .2, 14); esf(g, .035, [SOLC, '#C77A3A', '#6DBB7A'][Math.abs(Math.round(x * 5)) % 3], x, .39, s * .2, 8); }));
      [[-.22, -1], [.66, 1]].forEach(([x, s], i) => persona(g, x, s * .62, [p[1], p[2]][i], .52, o.var === 'puffs' ? .2 : .08));
    },
    // banca para las nanas
    banca(g, o, p) {
      caja3(g, 1.8, .06, .4, MADERA, 0, .42, 0, .03); caja3(g, 1.8, .4, .05, MADERA, 0, .5, -.2, .02);
      [-1, 1].forEach(s => caja3(g, .06, .42, .36, '#9A6B42', s * .8, 0, 0, .01, false));
    },
    // carrito de golosinas (v16, 17/12, el dueño: "más realista", como los de los proveedores): ruedas grandes con rayos,
    // mueble con franja, repisa abajo, vitrina de vidrio con lo que vende, cuatro parantes, toldo con festones,
    // manubrio y quien atiende detrás con su gorra
    carrito(g, o, p) {
      const c = [p[0], p[1], p[2], ROJO, SOLC, '#4A9BEA', '#3FCF9B', '#FF7DB0', '#A98BF0'][(o.i || 0) % 9], cl = new THREE.Color(c).lerp(new THREE.Color('#FFFFFF'), .6).getStyle();
      [-1, 1].forEach(s => { const r = grupo(g, -.18, .3, s * .43); aro(r, .27, .04, OSCURO, 0, 0, 0); aro(r, .22, .015, METAL, 0, 0, 0); cil(r, .05, .05, .06, METAL, 0, -.03, 0, 10).rotation.x = Math.PI / 2; for (let k = 0; k < 4; k++) cil(r, .01, .01, .44, METAL, 0, -.22, 0, 5).rotation.z = k * Math.PI / 4; });
      caja3(g, 1.3, .6, .72, c, 0, .32, 0, .1);
      caja3(g, 1.33, .16, .75, cl, 0, .56, 0, .04, false);
      for (let i = 0; i < 6; i++) caja3(g, .08, .16, .755, c, -.5 + i * .2, .56, 0, 0, false);
      caja3(g, 1.1, .03, .56, METAL, 0, .12, 0, .01, false); [-1, 1].forEach(sx => [-1, 1].forEach(sz => cil(g, .012, .012, .2, METAL, sx * .52, .12, sz * .26, 5)));
      cil(g, .025, .025, .32, METAL, .55, 0, 0, 6); esf(g, .04, OSCURO, .55, .02, 0, 8);
      // manubrio
      [-1, 1].forEach(sz => { const b = cil(g, .018, .018, .24, METAL, .76, .79, sz * .26, 6); b.rotation.z = Math.PI / 2; });
      { const b = cil(g, .024, .024, .6, METAL, .88, .61, 0, 8); b.rotation.x = Math.PI / 2; }
      // vitrina de vidrio con marco
      caja3(g, .92, .5, .56, cristal('#EAF6FF'), 0, .92, 0, .03, false);
      [-1, 1].forEach(sx => [-1, 1].forEach(sz => cil(g, .016, .016, .5, METAL, sx * .45, .92, sz * .27, 6)));
      caja3(g, .96, .05, .6, c, 0, 1.42, 0, .02, false);
      // parantes y toldo con festones
      [-1, 1].forEach(sx => [-1, 1].forEach(sz => cil(g, .02, .02, 1.25, METAL, sx * .6, .92, sz * .33, 6)));
      techoRayado(grupo(g), 1.55, 1.0, 2.17, c, B, false);
      // festones que cuelgan del borde del toldo (medios círculos alternando colores)
      { const fest = (n, largo, pos, ry) => { const fw = largo / n; for (let i = 0; i < n; i++) { const m = malla(g, geo(`fest${r2(fw)}`, () => new THREE.CircleGeometry(fw / 2, 14, Math.PI, Math.PI)), mat(i % 2 ? B : c, { side: THREE.DoubleSide }), 0, 2.17, 0); const t = -largo / 2 + fw * (i + .5); m.position.set(pos(t)[0], 2.17, pos(t)[1]); m.rotation.y = ry; } };
        [-1, 1].forEach(s => { fest(6, 1.55, t => [t, s * .505], 0); fest(4, 1.0, t => [s * .78, t], Math.PI / 2); }); }
      caja3(g, .7, .2, .04, B, 0, 1.95, .5, .04, false); caja3(g, .6, .1, .045, c, 0, 2.0, .5, .02, false);
      const top = grupo(g, 0, .96, 0), sab = o.sabor || '', azar = (k => () => (k = (k * 9301 + 49297) % 233280) / 233280)(7 + (o.i || 0));
      if (/Canchita/.test(sab)) { cil(top, .12, .1, .16, '#9AA4B2', -.2, .18, 0, 12); for (let i = 0; i < 34; i++) esf(top, .045, i % 4 ? '#FFF6D8' : '#FFE08A', (azar() - .5) * .8, .03 + azar() * .09, (azar() - .5) * .44, 6); }
      else if (/Algodón/.test(sab)) { cil(top, .3, .22, .14, METAL, 0, 0, 0, 20); esf(top, .24, '#FFC2DC', 0, .2, 0, 14).scale.y = .5; [-.36, -.12, .12, .36].forEach((x, i) => { cil(g, .01, .01, .45, B, x, 1.47, .22, 4); esf(g, .14, ['#FF9CC8', '#9CD6FF', '#FFD0E6', '#C9B6FF'][i], x, 2.0, .22, 12); }); }
      else if (/Raspadilla/.test(sab)) { caja3(top, .34, .3, .3, B, -.22, 0, 0, .04); [0, .14, .28].forEach((x, i) => cil(top, .05, .05, .26, ['#E0383E', '#3FCF9B', SOLC][i], .1 + x, 0, 0, 10)); [-.3, 0, .3].forEach((x, i) => { const k = cono(g, .07, .18, B, x, 1.47, .22, 10); k.rotation.x = Math.PI; k.position.y = 1.56; esf(g, .075, [ROJO, '#3FCF9B', SOLC][i], x, 1.67, .22, 10); }); }
      else if (/Helados/.test(sab)) { for (let i = 0; i < 6; i++) { const x = -.3 + (i % 3) * .3, z = i < 3 ? -.1 : .1; cil(top, .1, .1, .06, METAL, x, 0, z, 12); esf(top, .085, ['#FFB3C7', '#FFF1C9', '#8B5A3C', '#9FE2C8', '#FFD95A', '#C9B6FF'][i], x, .08, z, 10); } }
      else if (/Hot/.test(sab)) { caja3(top, .8, .04, .4, OSCURO, 0, 0, 0, .01, false); [-.24, 0, .24].forEach(x => { const pa = capsula(top, .05, .28, '#E3B778', x, 0, 0); pa.rotation.z = Math.PI / 2; pa.position.y = .1; const sa = capsula(top, .032, .32, '#B5562E', x, 0, 0); sa.rotation.z = Math.PI / 2; sa.position.y = .14; }); }
      else if (/Churros/.test(sab)) { for (let i = 0; i < 9; i++) { const ch = cil(top, .03, .03, .4, '#C98A4B', -.32 + i * .08, 0, (i % 2) * .08 - .04, 6); ch.rotation.z = (i - 4) * .06; } }
      else if (/Donuts/.test(sab)) { for (let i = 0; i < 6; i++) { const x = -.3 + (i % 3) * .3, z = i < 3 ? -.1 : .1; aro(top, .08, .04, ['#FF9CC8', '#8B5A3C', '#FFD95A'][i % 3], x, .05, z).rotation.x = Math.PI / 2; } }
      else if (/Pizzas/.test(sab)) { [-.22, .22].forEach(x => { cil(top, .2, .2, .03, '#F2C26B', x, 0, 0, 16); cil(top, .17, .17, .02, ROJO, x, .03, 0, 16); }); }
      else { [-.2, .15].forEach(x => caja3(top, .3, .05, .3, '#E3B778', x, 0, 0, .03, false)); }
      const v = persona(g, -.1, -.66, B, .95); cil(v, .2, .2, .06, c, 0, 1.17, 0, 14); cil(v, .12, .14, .1, c, 0, 1.2, .1, 12).scale.set(1, .5, 1.6);
    },
    // mesa de dulces (v16, 17/12, "más realista"): panel de fondo con guirnalda de globos y círculo, mesa con mantel y
    // faldón plisado, frascos de vidrio con tapa, bandeja de dos pisos con cupcakes, cake pops, chupetes grandes y
    // macarons; galletas decoradas si van
    mesadulces(g, o, p, w, d) {
      const W = w * .85, D = d * .55, ty = .78, fz = D / 2;
      const fondo = grupo(g, 0, 0, -D / 2 - .12);
      caja3(fondo, W * .96, 2.0, .08, new THREE.Color(p[3] === B ? p[0] : p[3]).lerp(new THREE.Color('#FFFFFF'), .6).getStyle(), 0, 0, 0, .04);
      const ci = cil(fondo, .62, .62, .05, p[2], 0, 1.05, .05, 36); ci.rotation.x = Math.PI / 2; ci.position.y = 1.32;
      aro(fondo, .64, .03, mat(SOLC, { metalness: .5, roughness: .3 }), 0, 1.32, .1);
      for (let i = 0; i < 26; i++) { const a = i / 25, x = -W * .48 + a * W * .55, y = 2.0 - Math.sin(a * Math.PI) * .25 + (i % 3) * .05; esf(fondo, .13 + (i % 3) * .05, [p[0], p[1], p[2], B][i % 4], x, y, .12 + (i % 2) * .08, 12); }
      // mesa: tablero blanco y faldón plisado en dos colores
      caja3(g, W, .05, D, B, 0, ty - .05, 0, .03, false);
      for (let i = 0; i < 14; i++) caja3(g, W / 14 + .01, ty - .05, .04, i % 2 ? p[1] : mat(new THREE.Color(p[1]).lerp(new THREE.Color('#FFFFFF'), .5).getStyle()), -W / 2 + W / 14 * (i + .5), 0, fz, .015, false);
      [-1, 1].forEach(sx => caja3(g, .04, ty - .05, D, p[1], sx * W / 2, 0, 0, .015, false));
      // frascos de vidrio con tapa y dulces de colores
      [-.36, -.2, .2, .36].forEach((t, i) => { const x = t * W, h = [.34, .26, .3, .38][i]; cil(g, .11, .11, h, cristal('#EAF4FF'), x, ty, -D * .22, 14); cil(g, .115, .115, .05, i % 2 ? p[0] : SOLC, x, ty + h, -D * .22, 14); esf(g, .03, B, x, ty + h + .07, -D * .22, 8); for (let j = 0; j < 7; j++) esf(g, .045, [p[0], p[2], SOLC, '#FFB3C7'][(i + j) % 4], x + ((j % 3) - 1) * .05, ty + .05 + Math.floor(j / 3) * .07, -D * .22 + ((j % 2) - .5) * .05, 6); });
      // bandeja de dos pisos con cupcakes, al centro
      { const x = 0, z = -D * .1; cil(g, .02, .02, .55, mat(SOLC, { metalness: .5, roughness: .3 }), x, ty, z, 6); [.3, .2].forEach((r, i) => { const y = ty + .1 + i * .3; cil(g, r, r, .02, B, x, y, z, 22); const n = i ? 5 : 8; for (let j = 0; j < n; j++) { const a = j * Math.PI * 2 / n; const cx = x + Math.cos(a) * r * .7, cz = z + Math.sin(a) * r * .7; cil(g, .045, .035, .06, '#E3B778', cx, y + .02, cz, 10); esf(g, .048, [p[0], p[2], '#FFB3C7', B][j % 4], cx, y + .1, cz, 10); } }); }
      // cake pops en un bloque y chupetes grandes
      { const x = -W * .28, z = D * .18; caja3(g, .26, .1, .16, B, x, ty, z, .03, false); for (let j = 0; j < 6; j++) { const cx = x - .08 + (j % 3) * .08, cz = z + (j < 3 ? -.03 : .03); cil(g, .006, .006, .18, B, cx, ty + .1, cz, 4); esf(g, .04, [p[0], p[2], SOLC][j % 3], cx, ty + .3, cz, 10); } }
      [-1, 1].forEach(s => { const x = s * W * .44, z = -D * .05; cil(g, .012, .012, .5, B, x, ty, z, 4); const l = cil(g, .12, .12, .03, s > 0 ? p[2] : p[0], x, ty + .5, z, 20); l.rotation.x = Math.PI / 2; l.position.y = ty + .62; aro(g, .08, .012, B, x, ty + .62, z + .02); aro(g, .04, .012, B, x, ty + .62, z + .02); });
      // macarons
      { const x = W * .28, z = D * .2; for (let j = 0; j < 6; j++) { const cx = x + (j % 3 - 1) * .08, cz = z + (j < 3 ? 0 : .07), col = [p[0], '#FFB3C7', '#B5E8D0'][j % 3]; cil(g, .035, .035, .02, col, cx, ty, cz, 10); cil(g, .03, .03, .012, B, cx, ty + .02, cz, 10); cil(g, .035, .035, .02, col, cx, ty + .032, cz, 10); } }
      if (o.cupcakes) { const x = -W * .1, z = D * .25; for (let j = 0; j < 4; j++) { cil(g, .045, .035, .06, '#E3B778', x + j * .1, ty, z, 10); esf(g, .048, [p[0], p[2], '#FFB3C7'][j % 3], x + j * .1, ty + .09, z, 10); } }
      if (o.galletas) { const x = W * .1, z = D * .28; cil(g, .18, .18, .02, B, x, ty, z, 18); for (let j = 0; j < 7; j++) { const a = j * .9; cil(g, .05, .05, .015, [p[0], p[1], p[2], '#FFB3C7'][j % 4], x + Math.cos(a) * (j ? .1 : 0), ty + .02, z + Math.sin(a) * (j ? .1 : 0), 12); } }
    },
    fuente(g, o, p, w, d) { cil(g, .6, .6, .75, B, 0, 0, 0, 22); [.36, .26, .16].forEach((r, i) => cil(g, r, r * 1.05, .18, '#6B3E26', 0, .75 + i * .2, 0, 18)); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; esf(g, .07, i % 2 ? ROJO : SOLC, Math.cos(a) * .48, .8, Math.sin(a) * .48, 8); } },
    barra(g, o, p, w, d) {
      caja3(g, w * .85, 1.05, d * .4, T, 0, 0, d * .1, .06); caja3(g, w * .88, .06, d * .45, B, 0, 1.05, d * .1, .04, false);
      caja3(g, w * .7, 1.6, .2, mat('#E9EEF5'), 0, 0, -d * .38, .03);
      for (let i = 0; i < 7; i++) cil(g, .05, .05, .32, [p[0], p[1], p[2], SOLC, '#3FCF9B'][i % 5], -w * .3 + i * w * .1, 1.1, -d * .36, 8);
      for (let i = 0; i < 3; i++) { cil(g, .2, .2, .06, p[i % 3], -w * .25 + i * w * .25, .75, d * .45, 14); cil(g, .03, .03, .75, METAL, -w * .25 + i * w * .25, 0, d * .45, 5); }
      persona(g, 0, -d * .15, T, .95);
    },
    // catering (v7): una estación por plato, con su letrero, la comida encima y quien atiende detrás
    estacion(g, o, p, w, d) {
      const c = [p[0], p[1], p[2], ROJO, SOLC, '#4A9BEA', '#3FCF9B', '#FF8A3D'][(o.i || 0) % 8], zm = d * .1;
      caja3(g, w * .82, .8, d * .42, B, 0, 0, zm, .05); caja3(g, w * .83, .6, .03, c, 0, .1, zm + d * .21, 0, false);
      [-1, 1].forEach(s => cil(g, .03, .03, 1.95, METAL, s * w * .38, 0, zm - d * .16, 6));
      caja3(g, w * .8, .34, .06, c, 0, 1.95, zm - d * .16, .04);
      const top = grupo(g, 0, .8, zm), k = o.comida || '';
      const echado = (gg, r, l, col, x, y, z) => { const m = capsula(gg, r, l, col, x, 0, z); m.rotation.z = Math.PI / 2; m.position.y = y + r; return m; };
      if (k === 'hotdogs') [-.45, -.15, .15, .45].forEach(x => { echado(top, .055, .26, '#E3B778', x, 0, 0); echado(top, .035, .3, '#B5562E', x, .07, 0); });
      else if (k === 'hamburguesas') [-.4, 0, .4].forEach(x => { cil(top, .15, .15, .05, '#E3B778', x, 0, 0, 16); cil(top, .155, .155, .04, '#6B3E26', x, .05, 0, 16); caja3(top, .26, .015, .26, SOLC, x, .09, 0, .02, false); const tp = esf(top, .15, '#E3B778', x, .11, 0, 14); tp.scale.y = .55; });
      else if (k === 'pizzas') [-.35, .35].forEach(x => { cil(top, .32, .32, .04, '#F2C26B', x, 0, 0, 20); cil(top, .27, .27, .02, ROJO, x, .04, 0, 20); for (let i = 0; i < 5; i++) { const a = i * 1.26; cil(top, .045, .045, .015, '#FFF1C9', x + Math.cos(a) * .15, .06, Math.sin(a) * .15, 8); } });
      else if (k === 'salchipapas') [-.4, 0, .4].forEach(x => { caja3(top, .3, .06, .22, B, x, 0, 0, .03, false); for (let i = 0; i < 6; i++) caja3(top, .03, .03, .16, '#F5C542', x - .1 + i * .04, .06 + (i % 2) * .02, (i % 3 - 1) * .03, 0, false); esf(top, .035, '#B5562E', x + .06, .1, .04, 8); });
      else if (k === 'pollo') { caja3(top, 1, .55, .5, OSCURO, 0, 0, -.05, .05); caja3(top, .9, .42, .02, cristal('#FFE7A3'), 0, .06, .21, 0, false); [-.28, 0, .28].forEach(x => { const po = esf(top, .11, '#C77A3A', x, .3, -.02, 12); po.scale.set(1.2, .9, .9); }); caja3(top, .9, .03, .02, brillo('#FFB347'), 0, .5, .21, 0, false); }
      else if (k === 'anticuchos') { caja3(top, 1.1, .1, .45, OSCURO, 0, 0, 0, .03, false); for (let i = 0; i < 6; i++) { const z = -.16 + i * .065; const pa = cil(top, .008, .008, .7, MADERA, 0, .12, z, 4); pa.rotation.z = Math.PI / 2; pa.position.y = .14; [-.2, -.05, .1, .25].forEach(x => caja3(top, .06, .05, .05, '#8A3B1E', x, .12, z, .01, false)); } }
      else if (k === 'sanguches') for (let i = 0; i < 7; i++) { const s = caja3(top, .16, .1, .16, i % 2 ? '#F3DDB0' : '#EBD3A0', -.5 + i * .16, 0, (i % 2) * .08, .02, false); s.rotation.y = Math.PI / 4; caja3(top, .17, .02, .17, '#6DBB7A', -.5 + i * .16, .045, (i % 2) * .08, .02, false).rotation.y = Math.PI / 4; }
      else if (k === 'nuggets') [-.36, .36].forEach(x => { caja3(top, .5, .05, .3, B, x, 0, 0, .03, false); for (let i = 0; i < 7; i++) { const n = esf(top, .055, '#D9973F', x - .16 + (i % 4) * .1, .07, -.06 + Math.floor(i / 4) * .11, 8); n.scale.y = .6; } for (let i = 0; i < 5; i++) caja3(top, .025, .025, .14, '#F5C542', x + .17, .07 + (i % 2) * .02, -.08 + i * .04, 0, false); });
      else [-.3, .3].forEach(x => caja3(top, .5, .05, .3, '#E3B778', x, 0, 0, .03, false));
      const cocina = persona(g, w * .12, zm - d * .32, B, 1); cil(cocina, .17, .19, .2, B, 0, 1.2, 0, 12);
    },
    buffet(g, o, p, w, d) {
      caja3(g, w * .9, .78, d * .45, B, 0, 0, 0, .05); caja3(g, w * .91, .66, .03, '#E9EEF5', 0, .08, d * .225, 0, false);
      const plata = mat(METAL, { metalness: .6, roughness: .3 }), n = Math.max(3, Math.floor(w * .9 / .75));
      for (let i = 0; i < n; i++) { const x = -w * .45 + (i + .5) * (w * .9 / n); caja3(g, .55, .12, .38, plata, x, .78, 0, .05, false); const tapa = esf(g, .26, plata, x, .92, 0, 16); tapa.scale.set(1.05, .42, .72); }
      [-1, 1].forEach(s => { for (let j = 0; j < 4; j++) cil(g, .13, .13, .015, B, s * (w * .45 + .15), .78 + j * .02, d * .1, 16); });
      cil(g, .07, .09, .2, p[1], 0, .78, -d * .14, 10); esf(g, .12, p[2], 0, 1.08, -d * .14, 10);
      persona(g, -w * .25, -d * .32, OSCURO, 1); persona(g, w * .25, -d * .32, OSCURO, 1);
    },
    bebidas(g, o, p, w, d) {
      caja3(g, w * .85, .8, d * .5, B, 0, 0, 0, .05); caja3(g, w * .86, .65, .03, p[2], 0, .1, d * .25, 0, false);
      [['#5B2A6E', -.55], ['#F2E27A', 0], ['#FF9F43', .55]].forEach(([col, x]) => { cil(g, .19, .19, .55, cristal('#EAF4FF'), x * w * .55, .8, -.05, 18); cil(g, .17, .17, .4, col, x * w * .55, .82, -.05, 18); caja3(g, .07, .06, .08, METAL, x * w * .55, .86, .17, .01, false); });
      for (let i = 0; i < 6; i++) cil(g, .045, .04, .12, cristal('#FFFFFF'), -w * .3 + i * w * .12, .8, d * .17, 10);
    },
    bocaditos(g, o, p, w, d) {
      caja3(g, w * .85, .8, d * .5, B, 0, 0, 0, .05); caja3(g, w * .86, .65, .03, p[0], 0, .1, d * .25, 0, false);
      [-1, 1].forEach(s => { const x = s * w * .22; cil(g, .02, .02, .55, METAL, x, .8, 0, 6); [.3, .22, .14].forEach((r, i) => { cil(g, r, r, .02, B, x, .82 + i * .2, 0, 18); for (let j = 0; j < 6 - i * 2; j++) { const a = j * Math.PI * 2 / (6 - i * 2); esf(g, .04, ['#E3B778', '#F5C542', '#C77A3A', '#6DBB7A'][(j + i) % 4], x + Math.cos(a) * r * .7, .87 + i * .2, Math.sin(a) * r * .7, 8); } }); });
    },
    // banca de picnic: mesa de madera con sus dos bancas (fiestas de fútbol, para comer la parrilla o el catering)
    picnic(g, o, p) {
      const ma = '#B98557';
      caja3(g, 1.9, .06, .78, ma, 0, .7, 0, .03); caja3(g, 1.7, .012, .26, ROJO, 0, .76, 0, 0, false);
      [-1, 1].forEach(s => { caja3(g, 1.9, .05, .28, ma, 0, .4, s * .62, .02); [-1, 1].forEach(sx => { const pa = caja3(g, .06, .82, .06, '#9A6B42', sx * .75, 0, s * .22, 0, false); pa.rotation.x = s * .5; pa.position.z = s * .3; }); });
      [-1, 1].forEach(sx => caja3(g, .06, .05, 1.4, '#9A6B42', sx * .75, .36, 0, 0, false));
      if (o.platos) [-.6, 0, .6].forEach(x => [-1, 1].forEach(s => { cil(g, .1, .1, .015, B, x, .73, s * .25, 14); esf(g, .04, [SOLC, '#C77A3A', '#6DBB7A'][Math.abs(Math.round(x * 2)) % 3], x, .76, s * .25, 8); }));
    },
    cabina360(g, o, p, w, d) {
      cil(g, 1.05, 1.1, .22, B, 0, 0, 0, 30, true); cil(g, .95, .95, .03, p[0], 0, .22, 0, 30);
      const brazo = grupo(g, 0, .3, 0);
      caja3(brazo, 1.25, .07, .1, METAL, .62, 0, 0, .02, false);
      cil(brazo, .03, .03, 1.2, METAL, 1.22, 0, 0, 6); caja3(brazo, .1, .18, .04, OSCURO, 1.22, 1.2, 0, .02, false);
      aro(brazo, .14, .025, brillo('#FFF6D8'), 1.22, 1.29, 0).rotation.y = Math.PI / 2;
      persona(g, 0, 0, p[1], .95, .25); persona(g, .3, .1, p[2], .7, .25);
      if (!quieto) animar(brazo, t => { brazo.rotation.y = t * 1.6; });
    },
    fotocabina(g, o, p, w, d) { caja3(g, 1.6, 2.15, 1.4, p[1], 0, 0, -d * .05, .12); caja3(g, 1, 1.7, .04, p[0], 0, .15, -d * .05 + .71, 0, false); caja3(g, 1.4, .3, .04, B, 0, 1.75, -d * .05 + .71, 0, false); persona(g, w * .38, d * .3, p[2], .9); },
    lounge(g, o, p, w, d) {
      cil(g, Math.min(w, d) * .48, Math.min(w, d) * .48, .02, p[3], 0, 0, 0, 30);
      caja3(g, w * .7, .42, .75, B, 0, 0, -d * .3, .12); caja3(g, w * .7, .5, .2, B, 0, .42, -d * .6 + .1, .08);
      caja3(g, .75, .42, d * .45, B, -w * .32, 0, 0, .12);
      cil(g, .45, .45, .4, p[0], .3, 0, .2, 20, true);
      [-1, 1].forEach(s => { const b = esf(g, .3, p[s > 0 ? 1 : 2], s * w * .32, .22, d * .32, 14); b.scale.y = .7; });
    },
    banos(g, o, p, w, d) { [-1, 1].forEach(s => { caja3(g, 1, 2.2, 1.05, '#4A9BEA', s * .58, 0, 0, .08); caja3(g, 1.05, .1, 1.1, B, s * .58, 2.2, 0, .04, false); caja3(g, .6, 1.6, .02, '#3A86D4', s * .58, .3, .53, 0, false); }); },
    generador(g, o, p, w, d) { caja3(g, 1.15, .75, .8, '#E5A93B', 0, .15, 0, .1); caja3(g, .5, .3, .02, OSCURO, -.2, .4, .41, 0, false); [-1, 1].forEach(s => { const r = cil(g, .15, .15, .08, OSCURO, s * .4, .15, .42, 12); r.rotation.x = Math.PI / 2; r.position.y = .15; }); },
    pinata(g, o, p) {
      [-1, 1].forEach(s => cil(g, .04, .04, 2.6, MADERA, s * .8, 0, 0, 6)); const bar = cil(g, .035, .035, 1.7, MADERA, 0, 2.55, 0, 6); bar.rotation.z = Math.PI / 2; bar.position.y = 2.58;
      const pi = grupo(g, 0, 2.55, 0); cil(pi, .008, .008, .5, '#9AA4B2', 0, -.5, 0, 4);
      const c = grupo(pi, 0, -.85, 0); esf(c, .3, p[0], 0, 0, 0, 14);
      for (let i = 0; i < 6; i++) { const k = cono(c, .1, .32, [p[1], p[2], SOLC][i % 3], 0, 0, 0, 8); const a = i * Math.PI / 3; k.position.set(Math.cos(a) * .32, Math.sin(a) * .32, 0); k.rotation.z = a - Math.PI / 2; }
      if (!quieto) animar(pi, t => { pi.rotation.z = Math.sin(t * 1.6) * .18; });
    },
    maquinaburbujas(g, o, p) {
      caja3(g, .45, .35, .35, p[0], 0, 0, 0, .06);
      const bs = grupo(g);
      const lista = Array.from({ length: 8 }, (_, i) => { const b = esf(bs, .08 + (i % 3) * .04, cristal('#DDEFFF'), 0, .4, 0, 10); b.userData.f = i / 8; return b; });
      const ciclo = t => lista.forEach(b => { const u = (t * .25 + b.userData.f) % 1; b.position.set(Math.sin(u * 9 + b.userData.f * 20) * .5 * u, .4 + u * 2.4, Math.cos(u * 7 + b.userData.f * 10) * .4 * u); b.scale.setScalar(u < .1 ? u * 10 : 1); });
      ciclo(.3); if (!quieto) animar(bs, ciclo);
    },
    humo(g, o, p) { const h = grupo(g); [[0, .4, 0, .45], [.25, .8, .1, .38], [-.2, 1.1, -.1, .32], [.05, 1.45, .05, .26]].forEach(([x, y, z, r], i) => esf(h, r, mat(i % 2 ? p[2] : p[0], { transparent: true, opacity: .45, depthWrite: false }), x, y, z, 14)); cil(g, .12, .14, .3, OSCURO, 0, 0, 0, 10); if (!quieto) animar(h, t => { h.scale.setScalar(1 + Math.sin(t * 1.4) * .08); h.rotation.y = t * .3; }); },
    confeti(g, o, p) {
      [-1, 1].forEach(s => { const c = cil(g, .1, .12, .6, OSCURO, s * .25, 0, 0, 10); c.rotation.z = -s * .35; });
      const n = 60, im = new THREE.InstancedMesh(geo('conf', () => new THREE.BoxGeometry(.08, .02, .05)), mat(B), n), col = new THREE.Color(), o3 = new THREE.Object3D(), sem = [];
      for (let i = 0; i < n; i++) { sem.push([Math.random() * 2.4 - 1.2, Math.random(), Math.random() * 2.4 - 1.2, Math.random() * 6]); im.setColorAt(i, col.set([p[0], p[1], p[2], SOLC, '#FF7DB0', '#3FE0FF'][i % 6])); }
      const ciclo = t => { for (let i = 0; i < n; i++) { const [x, f, z, r] = sem[i], u = (t * .18 + f) % 1; o3.position.set(x + Math.sin(t + r) * .2, 3.2 - u * 3.1, z); o3.rotation.set(t * 2 + r, t + r, 0); o3.updateMatrix(); im.setMatrixAt(i, o3.matrix); } im.instanceMatrix.needsUpdate = true; };
      ciclo(1.3); g.add(im); if (!quieto) animar(im, ciclo);
    },
    // v15: muñeco de la temática como las botargas de verdad (cabeza grande de peluche, hocico, ojos con brillo, panza,
    // brazos que saludan y pies grandes)
    munecos(g, o, p) {
      const m = grupo(g), pel = c => mat(c, { roughness: .95 }), c0 = p[0] === B ? '#C9A27A' : p[0], c1 = p[1] === B ? '#F4E4D2' : p[1];
      [-1, 1].forEach(l => { capsula(m, .14, .18, pel(c0), l * .2, .08, 0); const pie = esf(m, .19, pel(c1), l * .21, .1, .08, 14); pie.scale.set(1, .55, 1.35); });
      const cu = esf(m, .5, pel(c0), 0, .9, 0, 22); cu.scale.set(1, 1.08, .92);
      const pz = esf(m, .3, pel('#FFF6EA'), 0, .88, .37, 18); pz.scale.set(1, 1.15, .4);
      [-1, 1].forEach(l => {
        const br = grupo(m, l * .44, 1.18, 0); capsula(br, .13, .3, pel(c0), 0, -.52, 0); esf(br, .15, pel('#FFF6EA'), 0, -.55, 0, 12); br.rotation.z = l * .35;
        if (!quieto && l > 0) animar(br, t => { br.rotation.z = .35 + 1.6 * Math.max(0, Math.sin(t * 1.4)) ** 2; });
      });
      const ca = grupo(m, 0, 1.78, 0); esf(ca, .46, pel(c0), 0, 0, 0, 24);
      const ho = esf(ca, .21, pel('#FFF6EA'), 0, -.1, .36, 16); ho.scale.set(1.2, .85, .7);
      esf(ca, .07, '#2B1E1A', 0, -.02, .5, 10);
      [-1, 1].forEach(l => {
        const oj = esf(ca, .085, B, l * .17, .1, .38, 12); oj.scale.z = .6; esf(ca, .05, '#151A24', l * .17, .1, .43, 10); esf(ca, .016, B, l * .155, .125, .47, 6);
        esf(ca, .07, mat('#FF9DB8', { roughness: .9 }), l * .3, -.08, .3, 10).scale.z = .4;
        esf(ca, .17, pel(c1), l * .33, .38, -.02, 14).scale.z = .6; esf(ca, .1, pel('#FFC9D6'), l * .33, .38, .06, 10).scale.z = .4;
      });
      if (!quieto) animar(m, t => { m.rotation.y = Math.sin(t * .9) * .4; m.position.y = Math.abs(Math.sin(t * 1.8)) * .05; ca.rotation.z = Math.sin(t * 1.8) * .06; });
    },
    princesas(g, o, p) { princesa(g, 0, 0, 0, p[2], 1, 1.25); },
    // v15: superhéroe en vivo con traje entero, capa que cae de los hombros y se mueve, antifaz, cinturón y botas
    heroesvivo(g, o, p) {
      const h = persona(g, 0, 0, p[0], 1.05, 0, { pant: p[0] }), s = 1.05, c2 = p[1] === B ? OSCURO : p[1];
      const capa = malla(h, geo('capa', () => { const ge = new THREE.CylinderGeometry(.24, .42, .82, 18, 4, true, Math.PI * .62, Math.PI * .76); ge.translate(0, -.41, 0); return ge; }), mat(c2, { side: THREE.DoubleSide, roughness: .9 }), 0, .8 * s, -.02);
      if (!quieto) animar(capa, t => { capa.rotation.x = .08 + Math.sin(t * 2.1) * .06; });
      aro(h, .19 * s, .035, OSCURO, 0, 1.04 * s, 0).rotation.x = Math.PI / 2;
      cil(h, .205 * s, .205 * s, .06, SOLC, 0, .36 * s, 0, 24);
      malla(h, estrellaGeo(.09, .04, .03), mat(SOLC), 0, .62 * s, .19 * s);
      [-1, 1].forEach(l => cil(h, .08 * s, .085 * s, .14 * s, c2, l * .085 * s, .02, 0, 12));
    },
    figuras(g, o, p) { cil(g, .3, .35, .12, B, 0, 0, 0, 14); cil(g, .03, .03, .5, METAL, 0, .12, 0, 6); const e = malla(g, estrellaGeo(.75, .32, .14), mat(p[1]), 0, 1.35, 0, true); if (!quieto) animar(e, t => { e.rotation.y = Math.sin(t * .7) * .5; }); },
    fotografo(g, o, p) { const f = persona(g, 0, 0, T, 1); caja3(f, .22, .16, .14, OSCURO, 0, .85, .2, .03, false); cil(f, .05, .05, .12, '#4A5263', 0, .93, .32, 10).rotation.x = Math.PI / 2; },
    drone(g, o, p) { const dr = grupo(g, 0, 3.4, 0); caja3(dr, .3, .1, .3, OSCURO, 0, 0, 0, .05, false); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => { cil(dr, .12, .12, .02, '#9AA4B2', sx * .22, .1, sz * .22, 12); }); if (!quieto) animar(dr, t => { dr.position.set(Math.sin(t * .4) * 1.5, 3.4 + Math.sin(t * 2) * .1, Math.cos(t * .4) * 1.5); dr.rotation.y = t * .4; }); },
  };
  // quién sube al escenario
  const FIG = {
    figura: (g, x, y, p) => persona(g, x, 0, p[1], 1, y + .32),
    mago: (g, x, y, p) => { const m = persona(g, x, 0, T, 1.05, y + .32); cono(m, .2, .5, T, 0, 1.2, 0, 14); esf(m, .05, SOLC, .08, 1.45, .14, 6); cil(m, .015, .015, .45, OSCURO, .25, .55, .1, 4).rotation.z = -.6; },
    payaso: (g, x, y, p) => { const m = persona(g, x, 0, p[1], 1, y + .32); esf(m, .05, ROJO, 0, 1.02, .19, 8); [-1, 1].forEach(s => esf(m, .1, p[2], s * .17, 1.1, 0, 10)); aro(m, .2, .06, B, 0, .78, 0).rotation.x = Math.PI / 2; [0, 1, 2].forEach(i => esf(m, .05, [SOLC, '#4A9BEA', ROJO][i], 0, .3 + i * .15, .2, 6)); },
    animadoras: (g, x, y, p) => { [-.25, .25].forEach((dx, i) => { const m = persona(g, x + dx, 0, i ? p[2] : p[0], .95, y + .32); if (!quieto) animar(m, t => { m.position.y = y + .32 + Math.abs(Math.sin(t * 3 + i)) * .1; }); }); },
    horaloca: (g, x, y, p) => { const m = persona(g, x, 0, p[0], 1, y + .32); cil(m, .3, .22, .3, p[2], 0, 1.2, 0, 14); [-1, 1].forEach(s => esf(m, .08, s > 0 ? SOLC : p[1], s * .32, .7, .1, 8)); if (!quieto) animar(m, t => { m.rotation.y = Math.sin(t * 3) * .4; }); },
    robotled: (g, x, y, p) => { const r = grupo(g, x, y + .32, 0); caja3(r, .5, .7, .35, mat('#C9D3DF', { metalness: .4, roughness: .3 }), 0, .4, 0, .06); caja3(r, .4, .34, .32, mat('#C9D3DF', { metalness: .4, roughness: .3 }), 0, 1.15, 0, .06); caja3(r, .32, .08, .02, brillo('#3FE0FF'), 0, 1.32, .17, 0, false); [-1, 1].forEach(s => cil(r, .07, .07, .4, '#9AA6B8', s * .14, 0, 0, 8)); },
    titeres: (g, x, y, p) => { const t = grupo(g, x, y + .32, 0); caja3(t, 1.3, 1.6, .45, p[2], 0, 0, 0, .06); caja3(t, .9, .5, .02, OSCURO, 0, 1, .23, 0, false); caja3(t, 1.4, .25, .5, ROJO, 0, 1.6, 0, .05, false); esf(t, .12, p[0], -.18, 1.15, .25, 10); esf(t, .12, SOLC, .18, 1.2, .25, 10); },
    ventrilocuo: (g, x, y, p) => { const m = persona(g, x, 0, p[3] === B ? T : p[3], 1, y + .32); esf(m, .09, PIELES[2], .22, .72, .12, 8); },
    cuentos: (g, x, y, p) => { const m = persona(g, x, 0, p[1], .95, y + .32); caja3(m, .25, .03, .18, ROJO, 0, .7, .2, .01, false); },
    burbujas: (g, x, y, p) => { persona(g, x, 0, p[2], 1, y + .32); const bs = grupo(g, x, y + .32, 0); const l = Array.from({ length: 7 }, (_, i) => { const b = esf(bs, .12 + (i % 3) * .08, cristal('#DDEFFF'), 0, 1, 0, 12); b.userData.f = i / 7; return b; }); const c = t => l.forEach(b => { const u = (t * .2 + b.userData.f) % 1; b.position.set(Math.sin(b.userData.f * 30) * .8 * u, 1 + u * 2, Math.cos(b.userData.f * 20) * .5 * u); }); c(.5); if (!quieto) animar(bs, c); },
    ciencia: (g, x, y, p) => { persona(g, x - .2, 0, B, 1, y + .32); caja3(g, .7, .55, .4, OSCURO, x + .3, y + .32, .1, .04); [0, 1, 2].forEach(i => cil(g, .06, .08, .2, cristal(['#7FD1AE', '#9B7BE0', '#FF7DB0'][i]), x + .12 + i * .17, y + .87, .1, 10)); esf(g, .06, brillo('#7FD1AE'), x + .12, y + 1.15, .1, 8); },
    globoflexia: (g, x, y, p) => { persona(g, x, 0, p[0], 1, y + .32); [0, 1, 2, 3].forEach(i => esf(g, .08, p[2], x + .3 + i * .1, y + 1.2 + Math.sin(i) * .08, .1, 8)); },
    mimos: (g, x, y, p) => { const m = persona(g, x, 0, B, 1, y + .32); [0, 1, 2].forEach(i => aro(m, .205, .03, OSCURO, 0, .45 + i * .14, 0).rotation.x = Math.PI / 2); },
    concursos: (g, x, y, p) => { const m = persona(g, x, 0, p[0], 1, y + .32); cil(m, .015, .015, .3, OSCURO, .22, .8, .1, 4); const tr = grupo(g, x + .45, y + .32, .1); cil(tr, .08, .12, .1, SOLC, 0, 0, 0, 10); cil(tr, .03, .03, .15, SOLC, 0, .1, 0, 6); cil(tr, .14, .08, .2, SOLC, 0, .25, 0, 12); },
    freestyle: (g, x, y, p) => { persona(g, x, 0, p[1], 1, y + .32); const b = esf(g, .14, B, x + .2, y + 1.6, .1, 12); if (!quieto) animar(b, t => { b.position.y = y + 1.45 + Math.abs(Math.sin(t * 3)) * .5; }); },
    comediante: (g, x, y, p) => { const m = persona(g, x, 0, T, 1, y + .32); cil(m, .02, .02, .2, OSCURO, .2, .75, .1, 4); },
    showprincesas: (g, x, y, p) => { [-.3, .3].forEach((dx, i) => { const pr = princesa(g, x + dx, y + .32, 0, i ? p[2] : p[1], i); if (!quieto) animar(pr, t => { pr.rotation.y = Math.sin(t * 1.2 + i * 2) * .5; }); }); },
  };
  FIG.cuentos = FIG.cuentos; OBJ.ventrilocuo = null;

  /* ---------- piso, paredes y decoración general ---------- */
  // v15: texturas del piso, dibujadas en canvas (franjas de pasto con un poco de grano, baldosas, piso pulido); cada
  // textura mide 4 m y se repite
  const TEX = {};
  function texPiso(tipo) {
    if (TEX[tipo] !== undefined) return TEX[tipo];
    const cv = document.createElement('canvas'); cv.width = cv.height = 512; const c = cv.getContext('2d');
    if (tipo === 'pasto') {
      for (let i = 0; i < 4; i++) { c.fillStyle = i % 2 ? '#B3DD98' : '#C3E8AB'; c.fillRect(0, i * 128, 512, 128); }
      for (let i = 0; i < 2600; i++) { c.fillStyle = `rgba(${Math.random() < .5 ? '80,140,70' : '230,250,210'},${.05 + Math.random() * .08})`; c.fillRect(Math.random() * 512, Math.random() * 512, 2, 5); }
    } else if (tipo === 'casa') {
      c.fillStyle = '#EFDCC2'; c.fillRect(0, 0, 512, 512);
      for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { c.fillStyle = `rgba(150,110,70,${.03 + Math.random() * .06})`; c.fillRect(i * 64 + 2, j * 64 + 2, 60, 60); }
      c.fillStyle = 'rgba(160,125,90,.35)'; for (let i = 0; i <= 8; i++) { c.fillRect(i * 64 - 1, 0, 2, 512); c.fillRect(0, i * 64 - 1, 512, 2); }
    } else if (tipo === 'local') {
      c.fillStyle = '#DFE7F1'; c.fillRect(0, 0, 512, 512);
      for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { c.fillStyle = `rgba(120,140,170,${.03 + Math.random() * .05})`; c.fillRect(i * 128 + 1, j * 128 + 1, 126, 126); }
      c.fillStyle = 'rgba(120,138,168,.45)'; for (let i = 0; i <= 4; i++) { c.fillRect(i * 128 - 1, 0, 2, 512); c.fillRect(0, i * 128 - 1, 512, 2); }
    } else return (TEX[tipo] = null);
    const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(.25, .25); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
    return (TEX[tipo] = t);
  }
  const PISOS = { pasto: ['#BFE6A8', '#A9D38B'], casa: ['#F1DFC6', '#DCC4A2'], local: ['#E8EEF6', '#D3DAE4'], neutro: ['#E9F1FA', '#DCE1E8'] };
  let piso = null, decoGlobal = null;
  function armarPiso(plan, E, pal) {
    if (piso) { mundo.remove(piso); }
    piso = grupo(mundo);
    const lugar = (window.CATALOGO?.lugares || []).find(x => x.id === E.lugar), tipo = lugar ? lugar.piso : 'neutro', [c1, c2] = PISOS[tipo];
    // el piso se adapta siempre a lo elegido, con un poco de aire alrededor
    const fw = plan.W + .8, fd = plan.H + .8;
    const losa = new THREE.Mesh(geoCaja(fw, .4, fd, .9), mat(c1)); losa.position.y = -.2; losa.receiveShadow = true; losa.castShadow = true; piso.add(losa);
    // v15 (17/12, "más realista"): la superficie tiene textura: pasto cortado en franjas, baldosas en la casa, piso pulido en el local
    {
      const tx = texPiso(tipo); if (tx) {
        const sh = new THREE.Shape(), x = -fw / 2 + .2, z = -fd / 2 + .2, w2 = fw - .4, d2 = fd - .4, r = .7;
        sh.moveTo(x + r, z); sh.lineTo(x + w2 - r, z); sh.quadraticCurveTo(x + w2, z, x + w2, z + r); sh.lineTo(x + w2, z + d2 - r); sh.quadraticCurveTo(x + w2, z + d2, x + w2 - r, z + d2); sh.lineTo(x + r, z + d2); sh.quadraticCurveTo(x, z + d2, x, z + d2 - r); sh.lineTo(x, z + r); sh.quadraticCurveTo(x, z, x + r, z);
        const sup = new THREE.Mesh(new THREE.ShapeGeometry(sh), new THREE.MeshStandardMaterial({ map: tx, roughness: .95 })); sup.rotation.x = -Math.PI / 2; sup.position.y = .006; sup.receiveShadow = true; piso.add(sup);
      }
    }
    // v10: sin cuadrícula; debajo, un suelo invisible que solo recibe la sombra difusa de la maqueta
    const suelo = new THREE.Mesh(geo('suelo', () => new THREE.PlaneGeometry(400, 400)), new THREE.ShadowMaterial({ opacity: .16 }));
    suelo.rotation.x = -Math.PI / 2; suelo.position.y = -.42; suelo.receiveShadow = true; piso.add(suelo);
    // casa y local: dos paredes bajas al fondo, como una maqueta abierta; jardín y club: árboles
    if (tipo === 'casa' || tipo === 'local') {
      const pc = tipo === 'casa' ? '#F6F1EA' : '#F1F4F8', h = tipo === 'casa' ? 1.1 : 1.5;
      caja3(piso, fw, h, .2, pc, 0, 0, -fd / 2 + .1, 0); caja3(piso, .2, h, fd, pc, -fw / 2 + .1, 0, 0, 0);
    } else if (tipo === 'pasto') {
      const arbol = (x, z, s) => { const a = grupo(piso, x, 0, z); cil(a, .12 * s, .16 * s, 1 * s, MADERA, 0, 0, 0, 8); esf(a, .75 * s, '#6DBB7A', 0, 1.5 * s, 0, 14); esf(a, .5 * s, '#5AA866', .35 * s, 1.15 * s, .2 * s, 12); };
      arbol(-fw / 2 - .4, -fd / 2 - .2, 1.3); arbol(fw / 2 + .3, -fd / 2 - .5, 1); arbol(-fw / 2 - .6, fd / 2 * .2, .9);
      // v15: un cerco vivo bajo al fondo y a un costado, con flores, como el borde de un jardín de verdad
      const seto = (x, z, w, d) => { caja3(piso, w, .62, d, mat('#5FA86B', { roughness: .95 }), x, 0, z, .14); const n = Math.round(Math.max(w, d) / .9); for (let i = 0; i < n; i++) { const u = (i + .5) / n - .5; esf(piso, .07, ['#FF7DB0', '#FFFFFF', '#FFC83D'][i % 3], x + (w > d ? u * w : (d > w ? .18 : 0)), .64, z + (d > w ? u * d : .18), 8); } };
      seto(0, -fd / 2 + .32, fw - 1.4, .42); seto(-fw / 2 + .32, 0, .42, fd - 1.4);
    }
    // decoración general
    if (decoGlobal) mundo.remove(decoGlobal);
    decoGlobal = grupo(mundo);
    const W = plan.W, D = plan.H, G = plan.globales;
    if (G.guirnaldas) {
      const esquinas = [[-W / 2 + .3, -D / 2 + .3], [W / 2 - .3, -D / 2 + .3], [W / 2 - .3, D / 2 - .3], [-W / 2 + .3, D / 2 - .3]];
      esquinas.forEach(([x, z]) => cil(decoGlobal, .05, .05, 3.6, METAL, x, 0, z, 6));
      const tramos = [[0, 1], [0, 3], [1, 2]], foco = brillo('#FFE7A3'), fg = geo('foco', () => new THREE.SphereGeometry(.07, 8, 6));
      tramos.forEach(([a, b]) => {
        const [x1, z1] = esquinas[a], [x2, z2] = esquinas[b], n = Math.max(8, Math.round(Math.hypot(x2 - x1, z2 - z1) / .6)), pts2 = [];
        for (let i = 0; i <= n; i++) { const u = i / n, x = x1 + (x2 - x1) * u, z = z1 + (z2 - z1) * u, y = 3.55 - Math.sin(u * Math.PI) * .6; pts2.push(new THREE.Vector3(x, y, z)); if (i && i < n) { const f = new THREE.Mesh(fg, foco); f.position.set(x, y - .1, z); decoGlobal.add(f); } }
        decoGlobal.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts2), new THREE.LineBasicMaterial({ color: '#8A94A6', transparent: true, opacity: .8 })));
      });
    }
    if (G.deco) {
      // banderines al fondo y columnas de globos en la entrada
      const n = Math.max(8, Math.round(W / .5)), y0 = 3.1, zf = -D / 2 + .15;
      [-1, 1].forEach(s => cil(decoGlobal, .05, .05, 3.3, METAL, s * (W / 2 - .2), 0, zf, 6));
      for (let i = 1; i < n; i++) { const u = i / n, x = -W / 2 + .2 + (W - .4) * u, y = y0 - Math.sin(u * Math.PI) * .7; const b = malla(decoGlobal, geo('band', () => { const s = new THREE.Shape(); s.moveTo(-.16, 0); s.lineTo(.16, 0); s.lineTo(0, -.36); s.lineTo(-.16, 0); return new THREE.ShapeGeometry(s); }), mat([pal[0], pal[1], pal[2], SOLC][i % 4], { side: THREE.DoubleSide }), x, y, zf); b.castShadow = false; if (!quieto) { const f = i * .4; animar(b, t => { b.rotation.x = Math.sin(t * 1.6 + f) * .25; }); } }
      [-1, 1].forEach(s => { for (let i = 0; i < 7; i++) esf(decoGlobal, .24, [pal[0], pal[1], B, pal[2]][i % 4], s * (W / 2 - .5), .25 + i * .36, D / 2 - .5 + (i % 2) * .06, 12); esf(decoGlobal, .3, SOLC, s * (W / 2 - .5), 2.8, D / 2 - .5, 12); });
    }
    if (G.arco) arcoGlobos(grupo(decoGlobal, G.entradaX || 0, 0, D / 2 - .35), Math.min(2.4, W * .18), [pal[0], pal[1], pal[2], B], 0, 0, .22);
    // sombra a la medida
    const R = Math.max(fw, fd, W, D) * .7;
    Object.assign(sol.shadow.camera, { left: -R, right: R, top: R, bottom: -R, near: 1, far: 120 });
    sol.shadow.camera.updateProjectionMatrix();
    Object.assign(cenital.shadow.camera, { left: -R, right: R, top: R, bottom: -R, near: 1, far: 90 }); cenital.shadow.camera.updateProjectionMatrix();
    return { fw, fd };
  }

  /* ---------- aplicar el plan: lo nuevo aparece, lo que se quitó se encoge ---------- */
  const vivos = new Map();
  /* v13 (17/12, el dueño): el toldo se ve unos segundos y luego queda medio transparente, para ver las mesas y la pista
     que cubre; al pasar el mouse por la vista, también. */
  const velo = { hasta: 0, v: 1, mouse: false };
  caja.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') { velo.mouse = true; pedir(); } });
  caja.addEventListener('pointerleave', () => { velo.mouse = false; });
  let firmaPal = '', medidas = { fw: 10, fd: 8, alto: 3 }, objetivo = 12, zoom = 12, rotar = 0, rotObjetivo = 0, ultimaInteraccion = -10;
  // 18/12 (el dueño: "que se pueda agarrar y hacer zoom para ver más a detalle"): acercamiento hacia el cursor
  let acerca = 1, acercaObj = 1, ox = 0, oy = 0, oxObj = 0, oyObj = 0;
  function crear(o, pal) {
    const g = new THREE.Group();
    const [base, tipo] = o.tipo.split(':');
    const f = OBJ[base];
    if (f) f(g, o.o || {}, pal, o.w, o.d, tipo);
    g.position.set(o.x, 0, o.z);
    g.userData.nombre = o.nombre; g.userData.key = o.key; g.userData.tipo = o.tipo;
    g.userData.ticks = []; g.traverse(c => { if (c !== g && c.userData.ticks) g.userData.ticks.push(...c.userData.ticks); });
    return g;
  }
  function aplicar(det) {
    if (!det || !det.plan) return;
    const { plan, pal, E } = det;
    EMB_ACT = emblemaDe(E);
    const firma = pal.join() + EMB_ACT;
    const t0 = performance.now() / 1000;
    if (firma !== firmaPal) { vivos.forEach(g => { g.userData.muere = t0; }); vivos.clear(); firmaPal = firma; }
    const nuevas = new Set(plan.objetos.map(o => o.key));
    vivos.forEach((g, k) => { if (!nuevas.has(k)) { g.userData.muere = t0; vivos.delete(k); } });
    let i = 0;
    plan.objetos.forEach(o => {
      const g = vivos.get(o.key);
      if (g) { g.userData.dest = [o.x, o.z]; return; }
      const n = crear(o, pal);
      n.userData.nace = t0 + (quieto ? 0 : Math.min(i++, 14) * .045);
      n.scale.setScalar(quieto ? 1 : .001);
      mundo.add(n); vivos.set(o.key, n);
      if (o.tipo === 'toldo') { velo.hasta = t0 + 3.5; velo.v = 1; n.traverse(c => { if (c.isMesh) { c.material = c.material.clone(); c.material.transparent = true; c.userData.op0 = c.material.opacity; } }); }
    });
    const m = armarPiso(plan, E, pal);
    medidas = { fw: Math.max(m.fw, plan.W), fd: Math.max(m.fd, plan.H), alto: 3.4 };
    encuadrar();
    pedir();
  }

  /* ---------- cámara: todo el espacio a la vista ---------- */
  function encuadrar(inmediato) {
    // radio del piso girando, más los árboles de jardín y club (quedan fuera del piso): nada se corta por los costados
    const r = Math.hypot(medidas.fw, medidas.fd) / 2 + (AUTO ? .2 : 1.4);
    const ancho = caja.clientWidth || 600, alto = caja.clientHeight || 450, asp = ancho / alto;
    const mitadAlto = r * Math.sin(EL) + medidas.alto * Math.cos(EL) * .6;
    objetivo = Math.max(mitadAlto, r / asp) * 1.02;
    if (inmediato) zoom = objetivo;
  }
  function ajustarCamara() {
    const ancho = caja.clientWidth || 600, alto = caja.clientHeight || 450, asp = ancho / alto;
    const z = zoom / acerca, cy = medidas.alto * .25;
    cam.left = -z * asp + ox; cam.right = z * asp + ox; cam.top = z + cy + oy; cam.bottom = -z + cy + oy;
    cam.updateProjectionMatrix();
  }
  const ro = new ResizeObserver(() => { const w = caja.clientWidth, h = caja.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); encuadrar(true); pedir(); });
  ro.observe(caja);

  /* ---------- arrastrar para girar; nombre al pasar el cursor ---------- */
  const lienzo = renderer.domElement;
  const tip = document.createElement('div'); tip.className = 'vista-tip'; caja.append(tip);
  const ray = new THREE.Raycaster(), pt = new THREE.Vector2();
  let arr = null, MOVER = false;
  // v12: en el último paso de Personalizar cada pieza se arrastra sobre el piso; al soltarla avisa con cn:movido
  caja.addEventListener('cn:modo', e => { MOVER = !!(e.detail && e.detail.mover); caja.classList.toggle('moviendo', MOVER); });
  const PLANO = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), vp = new THREE.Vector3();
  const sobrePiso = e => { const r = lienzo.getBoundingClientRect(); pt.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); ray.setFromCamera(pt, cam); return ray.ray.intersectPlane(PLANO, vp) ? mundo.worldToLocal(vp.clone()) : null; };
  lienzo.addEventListener('pointerdown', e => {
    if (MOVER) {
      const o = tocado(e), q = o && sobrePiso(e);
      if (o && q) { arr = { pieza: o, dx: o.position.x - q.x, dz: o.position.z - q.z, mov: false }; lienzo.setPointerCapture && lienzo.setPointerCapture(e.pointerId); return; }
    }
    arr = { x: e.clientX, y: e.clientY, r: rotObjetivo, mov: false };
  });
  addEventListener('pointermove', e => {
    if (arr && arr.pieza) {
      const q = sobrePiso(e); if (!q) return;
      const o = arr.pieza, lx = medidas.fw / 2 - .3, lz = medidas.fd / 2 - .3;
      o.position.x = Math.max(-lx, Math.min(lx, q.x + arr.dx)); o.position.z = Math.max(-lz, Math.min(lz, q.z + arr.dz));
      delete o.userData.dest; arr.mov = true; tip.style.opacity = 0; pedir(); return;
    }
    if (arr) { const dx = e.clientX - arr.x; if (Math.abs(dx) > 4) arr.mov = true; if (arr.mov) { rotObjetivo = arr.r + dx * .008; ultimaInteraccion = performance.now() / 1000; pedir(); } }
  });
  addEventListener('pointerup', e => {
    if (arr && arr.pieza) {
      const o = arr.pieza;
      if (arr.mov) caja.dispatchEvent(new CustomEvent('cn:movido', { bubbles: true, detail: { key: o.userData.key, x: +o.position.x.toFixed(2), z: +o.position.z.toFixed(2) } }));
      else elegir(e);
      arr = null; return;
    }
    if (arr && !arr.mov && e.target === lienzo) SELEC ? elegir(e) : nombrar(e, true);
    arr = null;
  });

  const ACERCA_MAX = 4;
  function acercar(f, nx = 0, ny = 0) {
    const asp = (caja.clientWidth || 600) / (caja.clientHeight || 450);
    const z0 = objetivo / acercaObj, nuevo = Math.max(1, Math.min(ACERCA_MAX, acercaObj * f)), z1 = objetivo / nuevo;
    // el punto bajo el cursor se queda quieto mientras se acerca
    oxObj += nx * (z0 - z1) * asp; oyObj += ny * (z0 - z1);
    acercaObj = nuevo;
    const lx = objetivo * asp * (1 - 1 / nuevo), ly = objetivo * (1 - 1 / nuevo);
    oxObj = Math.max(-lx, Math.min(lx, oxObj)); oyObj = Math.max(-ly, Math.min(ly, oyObj));
    if (nuevo === 1) oxObj = oyObj = 0;
    caja.classList.toggle('acercada', nuevo > 1.01);
    ultimaInteraccion = performance.now() / 1000; pedir();
  }
  const ndc = e => { const r = lienzo.getBoundingClientRect(); return [((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1]; };
  lienzo.addEventListener('wheel', e => { e.preventDefault(); acercar(Math.exp(-e.deltaY * .0016), ...ndc(e)); }, { passive: false });
  lienzo.addEventListener('dblclick', () => acercar(1 / ACERCA_MAX));
  const dedos = new Map(); let pellizco = 0;
  lienzo.addEventListener('pointerdown', e => { if (e.pointerType === 'touch') dedos.set(e.pointerId, e); if (dedos.size === 2) { const [a1, b1] = [...dedos.values()]; pellizco = Math.hypot(a1.clientX - b1.clientX, a1.clientY - b1.clientY); arr = null; } });
  lienzo.addEventListener('pointermove', e => {
    if (!dedos.has(e.pointerId)) return; dedos.set(e.pointerId, e);
    if (dedos.size !== 2 || !pellizco) return;
    const [a1, b1] = [...dedos.values()], d = Math.hypot(a1.clientX - b1.clientX, a1.clientY - b1.clientY);
    const [nx, ny] = ndc({ clientX: (a1.clientX + b1.clientX) / 2, clientY: (a1.clientY + b1.clientY) / 2 });
    acercar(d / pellizco, nx, ny); pellizco = d; arr = null;
  });
  const soltarDedo = e => { dedos.delete(e.pointerId); if (dedos.size < 2) pellizco = 0; };
  lienzo.addEventListener('pointerup', soltarDedo); lienzo.addEventListener('pointercancel', soltarDedo);
  const lupa = document.createElement('div'); lupa.className = 'vista-lupa';
  lupa.innerHTML = '<button type="button" data-z="1.6" aria-label="Acercar">+</button><button type="button" data-z="0.625" aria-label="Alejar">−</button><button type="button" data-z="0" aria-label="Ver todo" class="vista-lupa-todo"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg></button>';
  lupa.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const f = +b.dataset.z; acercar(f || 1 / ACERCA_MAX); });
  caja.append(lupa);

  let tipT = 0;
  function nombrar(e, fijo) {
    const r = lienzo.getBoundingClientRect(); pt.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(pt, cam);
    const hit = ray.intersectObjects([...vivos.values()], true).find(h => h.object.isMesh);
    let o = hit && hit.object; while (o && !o.userData.nombre) o = o.parent;
    clearTimeout(tipT);
    if (o) { tip.textContent = o.userData.nombre; tip.style.left = (e.clientX - r.left) + 'px'; tip.style.top = (e.clientY - r.top) + 'px'; tip.style.opacity = 1; if (fijo) tipT = setTimeout(() => { tip.style.opacity = 0; }, 2200); }
    else tip.style.opacity = 0;
  }
  function tocado(e) {
    const r = lienzo.getBoundingClientRect(); pt.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(pt, cam);
    const pieza = h => { let o = h.object; while (o && !o.userData.key) o = o.parent; return o; };
    const hits = ray.intersectObjects([...vivos.values()], true).filter(h => h.object.isMesh).map(pieza).filter(Boolean);
    return hits.find(o => o.userData.tipo !== 'toldo') || hits[0] || null;
  }
  function elegir(e) {
    const o = tocado(e);
    caja.dispatchEvent(new CustomEvent('cn:elegir', { bubbles: true, detail: o ? { key: o.userData.key, tipo: o.userData.tipo, nombre: o.userData.nombre } : null }));
  }
  // anillo que late debajo del objeto elegido
  let marca = null;
  caja.addEventListener('cn:marcar', e => {
    if (marca) { marca.g.remove(marca.m); marca.g.userData.ticks = marca.g.userData.ticks.filter(f => f !== marca.f); marca = null; }
    const g = e.detail && vivos.get(e.detail); if (!g) { pedir(); return; }
    const b = new THREE.Box3().setFromObject(g), R = Math.max(b.max.x - b.min.x, b.max.z - b.min.z) * .5 / Math.max(.001, g.scale.x) + .25;
    const m = new THREE.Mesh(new THREE.RingGeometry(R, R + .12, 64), new THREE.MeshBasicMaterial({ color: '#FFFFFF', transparent: true, opacity: .9, side: THREE.DoubleSide, depthWrite: false }));
    m.rotation.x = -Math.PI / 2; m.position.y = .06; g.add(m);
    const f = t => { const k = 1 + Math.sin(t * 4) * .04; m.scale.set(k, k, 1); m.material.opacity = .65 + Math.sin(t * 4) * .3; };
    g.userData.ticks.push(f); marca = { g, m, f }; pedir();
  });
  if (matchMedia('(hover: hover)').matches) {
    lienzo.addEventListener('pointermove', e => { if (arr && arr.mov) { tip.style.opacity = 0; return; } nombrar(e, false); if (SELEC) lienzo.style.cursor = tocado(e) ? (MOVER ? 'move' : 'pointer') : 'grab'; });
    lienzo.addEventListener('pointerleave', () => { tip.style.opacity = 0; });
  }
  if (!FOTOS && caja.dataset.controles !== 'no') {
    const ic = { izq: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9a8 8 0 1 1 1 7"/><path d="M4 4v5h5"/></svg>', der: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 9a8 8 0 1 0-1 7"/><path d="M20 4v5h-5"/></svg>' };
    const ctrl = document.createElement('div'); ctrl.className = 'vista-ctrl';
    ctrl.innerHTML = `<button type="button" data-girar="1" aria-label="Girar a la izquierda">${ic.izq}</button><button type="button" data-girar="-1" aria-label="Girar a la derecha">${ic.der}</button><button type="button" data-arriba aria-pressed="false">Ver desde arriba</button>`;
    caja.append(ctrl);
    ctrl.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.girar) rotObjetivo += +b.dataset.girar * Math.PI / 4;
      else { const arriba = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', arriba); elObj = arriba ? 1.5 : .6; }
      ultimaInteraccion = performance.now() / 1000; pedir();
    });
  }

  /* ---------- bucle ---------- */
  let visible = true, pendiente = true;
  const pedir = () => { pendiente = true; };
  new IntersectionObserver(es => { visible = es[0].isIntersecting; }).observe(caja);
  const easeBack = u => { const c = 1.6; return 1 + (c + 1) * Math.pow(u - 1, 3) + c * Math.pow(u - 1, 2); };
  function cuadro(ms) {
    requestAnimationFrame(cuadro);
    if (!visible || document.hidden) return;
    const t = ms / 1000;
    let mover = pendiente;
    // aparecer y encogerse
    mundo.children.forEach(g => {
      const u = g.userData;
      if (u.muere !== undefined) { const k = Math.max(0, 1 - (t - u.muere) / .3); g.scale.setScalar(Math.max(.001, k)); if (k <= 0) { mundo.remove(g); } mover = true; return; }
      if (u.nace !== undefined) { const k = Math.min(1, Math.max(0, (t - u.nace) / .65)); g.scale.setScalar(Math.max(.001, easeBack(k))); g.position.y = (1 - Math.min(1, k * 1.6)) * 1.2; if (k >= 1) { delete u.nace; g.position.y = 0; } mover = true; }
      if (u.dest) { g.position.x += (u.dest[0] - g.position.x) * .14; g.position.z += (u.dest[1] - g.position.z) * .14; if (Math.abs(u.dest[0] - g.position.x) + Math.abs(u.dest[1] - g.position.z) < .005) delete u.dest; mover = true; }
      if (!quieto && u.ticks && u.ticks.length) { u.ticks.forEach(f => f(t)); mover = true; }
    });
    const veloQ = velo.mouse || t > velo.hasta ? .22 : 1;
    if (Math.abs(veloQ - velo.v) > .004) {
      velo.v += (veloQ - velo.v) * (quieto ? 1 : .07);
      vivos.forEach(g => { if (g.userData.tipo === 'toldo') g.traverse(c => { if (c.isMesh) { c.material.opacity = c.userData.op0 * velo.v; c.material.depthWrite = velo.v > .95; c.castShadow = velo.v > .6; } }); });
      mover = true;
    }
    if (decoGlobal && !quieto) decoGlobal.traverse(c => { if (c.userData.ticks) { c.userData.ticks.forEach(f => f(t)); mover = true; } });
    // giro suave cuando nadie toca; zoom hacia el encuadre
    if (AUTO && !quieto && t - ultimaInteraccion > 2.5) { rotObjetivo += .004; mover = true; }
    const balanceo = quieto || AUTO || t - ultimaInteraccion < 4 ? 0 : Math.sin(t * .22) * .16;
    rotar += (rotObjetivo + balanceo - rotar) * (quieto ? 1 : .06);
    mundo.rotation.y = rotar;
    zoom += (objetivo - zoom) * (quieto ? 1 : .1);
    if (Math.abs(acercaObj - acerca) > .001 || Math.abs(oxObj - ox) > .001 || Math.abs(oyObj - oy) > .001) {
      const k = quieto ? 1 : .16; acerca += (acercaObj - acerca) * k; ox += (oxObj - ox) * k; oy += (oyObj - oy) * k; mover = true;
    }
    if (Math.abs(elObj - EL) > .001) { EL += (elObj - EL) * (quieto ? 1 : .12); ponerCam(); encuadrar(); mover = true; }
    if (Math.abs(objetivo - zoom) > .002 || !quieto) mover = true;
    if (mover) { ajustarCamara(); renderer.render(escena, cam); pendiente = false; }
  }
  requestAnimationFrame(cuadro);

  if (FOTOS) return fotografiar();
  document.addEventListener(EV, e => aplicar(e.detail));
  if (window[GLOBAL]) aplicar(window[GLOBAL]);

  /* ---------- modo fotos: cada objeto solo, para la propuesta de medidas ---------- */
  function fotografiar() {
    const d = window.CN_FOTOS3D; if (!d) return;
    renderer.setSize(520, 380, false); caja.style.width = '520px'; caja.style.height = '380px';
    d.items.forEach(it => {
      const img = document.querySelector(`[data-foto3d="${it.id}"]`); if (!img) return;
      [...mundo.children].forEach(c => mundo.remove(c)); piso = null; decoGlobal = null;
      const plan = { W: it.w, H: it.d, globales: {}, objetos: [] };
      armarPiso(plan, { lugar: '' }, d.pal);
      const g = crear({ ...it, x: 0, z: 0, o: it.o || {} }, d.pal); mundo.add(g);
      g.traverse(c => (c.userData.ticks || []).forEach(f => f(1.2)));
      medidas = { fw: it.w + .8, fd: it.d + .8, alto: Math.max(2, it.alto || 2.5) };
      rotar = rotObjetivo = 0; mundo.rotation.y = 0; encuadrar(true); ajustarCamara();
      renderer.render(escena, cam);
      img.src = renderer.domElement.toDataURL('image/png');
    });
    caja.dataset.estado = 'fotos-listas';
  }
}

/* sin 3D: plano desde arriba con los mismos datos */
function respaldo(caja) {
  caja.dataset.estado = 'plano';
  const pintar = d => { if (d && d.plan && window.PLAN_FIESTA) caja.innerHTML = window.PLAN_FIESTA.svg(d.plan, d.pal); };
  document.addEventListener(caja.dataset.evento || 'cn:fiesta', e => pintar(e.detail));
  pintar(window[caja.dataset.global || 'CN_FIESTA']);
}
