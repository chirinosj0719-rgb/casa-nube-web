/* Casa Nube · Planos de fiesta (vista desde arriba), paramétricos.
   PLANOS.svg({ ninos: 40, padres: 0, acento: '#6DBB7A', w: 900 }) → string <svg>.
   PLANOS.datos(cfg) → { W, H, area, mesasN, mesasP, juegos, carritos, staff, zonas: [...] }.
   Medidas en metros. Son referenciales (estimado): cada local se mide en la visita técnica. */
(function () {
  const P = { papel: '#FBF8F3', tinta: '#1B2A47', nube: '#BFDDF5', cielo: '#2E6BA8', durazno: '#F5CDB0', mante: '#F6E3A3', linea: '#E6E0D6', gris: '#5A6578', pasto: '#E3F1DC' };
  let uid = 0;

  // Tamaño sugerido del espacio (m) según asistentes. Estimado: ~3,2 m² por niño (juegos, pista y mesas) y ~2,2 m² por adulto sentado, más 70 m² de zonas fijas.
  function medidas(n, p) {
    const area = Math.max(120, 70 + n * 3.2 + p * 2.2);
    const ratio = p ? 1.45 : 1.3;
    const H = Math.round(Math.sqrt(area / ratio)), W = Math.round(area / H);
    return { W, H, area: W * H };
  }

  function datos(cfg) {
    const n = cfg.ninos, p = cfg.padres || 0, { W, H, area } = medidas(n, p);
    return {
      W, H, area,
      mesasN: Math.ceil(n / 10), mesasP: Math.ceil(p / 8),
      juegos: n <= 25 ? 1 : n <= 50 ? 2 : n <= 85 ? 3 : 4,
      carritos: n <= 25 ? 1 : n <= 50 ? 2 : n <= 85 ? 3 : 4,
      staff: 1 + Math.ceil(n / 15), // coordinador + 1 asistente cada 15 niños (estimado)
    };
  }

  function svg(cfg) {
    const id = uid++;
    const d = datos(cfg), { W, H } = d, n = cfg.ninos, p = cfg.padres || 0;
    const A = cfg.acento || P.cielo, S = cfg.escala || 30; // px por metro
    const px = m => +(m * S).toFixed(1);
    const M = 0.9; // margen interior
    const zonas = []; // para la leyenda
    let o = '';
    const etiqueta = (x, y, num, txt, color = P.tinta) => { zonas.push({ num, txt }); return `<g transform="translate(${px(x)} ${px(y)})"><circle r="${S * .42}" fill="${color}"/><text y="${S * .15}" text-anchor="middle" font-family="Inter, sans-serif" font-weight="700" font-size="${S * .44}" fill="#fff">${num}</text></g>`; };
    const txt = (x, y, t, size = .34, col = P.gris, anchor = 'middle') => `<text x="${px(x)}" y="${px(y)}" text-anchor="${anchor}" font-family="Inter, sans-serif" font-weight="600" font-size="${S * size}" fill="${col}">${t}</text>`;

    // Columnas: niños | padres
    const anchoP = p ? Math.max(5.5, W * .34) : 0;
    const Wk = W - anchoP;
    const topH = 3.6, botH = 3.2;
    const midY = topH, midH = H - topH - botH;

    // ---------- Banda superior: photocall · escenario/show · DJ · torta ----------
    const esW = Math.min(5.6, Wk * .28), esX = Wk / 2 - esW / 2;
    o += `<path d="M${px(esX)} ${px(M)}h${px(esW)}v${px(1.1)}a${px(esW / 2)} ${px(1.5)} 0 0 1 -${px(esW)} 0z" fill="${P.mante}"/>`;
    o += txt(Wk / 2, M + 1.15, 'Show y animación', .32, P.tinta);
    o += etiqueta(esX + .5, M + .5, 1, 'Escenario: show y animación');
    // DJ
    const djX = esX + esW + .4;
    o += `<rect x="${px(djX)}" y="${px(M + .2)}" width="${px(1.8)}" height="${px(1)}" rx="${px(.18)}" fill="${P.tinta}"/>` + [0, 1].map(i => `<circle cx="${px(djX + .55 + i * .9)}" cy="${px(M + .7)}" r="${px(.26)}" fill="none" stroke="${P.nube}" stroke-width="${S * .07}"/>`).join('');
    o += etiqueta(djX + .9, M - .45, 2, 'DJ, sonido y luces');
    // Photocall (izquierda)
    const phX = M;
    o += `<rect x="${px(phX)}" y="${px(M)}" width="${px(3.2)}" height="${px(.35)}" rx="${px(.1)}" fill="${A}"/>`;
    for (let i = 0; i < 9; i++) o += `<circle cx="${px(phX + .2 + i * .35)}" cy="${px(M + (i % 2 ? .05 : .45))}" r="${px(.26)}" fill="${[A, P.mante, P.durazno, P.nube][i % 4]}"/>`;
    o += txt(phX + 1.6, M + 1.25, 'Photocall', .32);
    o += etiqueta(phX + .2, M + 1.15, 3, 'Photocall con globos');
    // Mesa de torta (derecha de la banda niños)
    const toX = Math.max(djX + 1.8 + .4 + .75, Wk - M - .75);
    o += `<circle cx="${px(toX)}" cy="${px(M + .9)}" r="${px(.75)}" fill="#fff" stroke="${P.linea}" stroke-width="${S * .06}"/><circle cx="${px(toX)}" cy="${px(M + .9)}" r="${px(.35)}" fill="${P.durazno}"/><circle cx="${px(toX)}" cy="${px(M + .9)}" r="${px(.18)}" fill="${A}"/>`;
    o += etiqueta(toX, M - .45, 4, 'Mesa de torta y dulces');

    // ---------- Banda media: juegos | pista | mesas niños ----------
    const colsM = Math.max(1, Math.ceil(d.mesasN / Math.max(1, Math.floor(midH / 1.85)))), mW = colsM * 2.4;
    let jW = Math.max(4.2, Wk * .3), piW = Wk - jW - mW - 2 * M - 1;
    if (piW < 3) { jW = Math.max(3.4, jW - (3 - piW)); piW = Wk - jW - mW - 2 * M - 1; }
    // Juegos (inflables / soft play) apilados
    const jN = d.juegos, porFila = jN > 2 ? 2 : 1, filasJ = Math.ceil(jN / porFila);
    const jH = Math.min(4.6, (midH - .5 * (filasJ - 1) - .7) / filasJ), jw = (jW - (porFila - 1) * .5) / porFila;
    for (let i = 0; i < jN; i++) {
      const fx = M + (i % porFila) * (jw + .5), fy = midY + Math.floor(i / porFila) * (jH + .5), r = Math.min(jw, jH) * .16;
      o += `<rect x="${px(fx)}" y="${px(fy)}" width="${px(jw)}" height="${px(jH)}" rx="${px(r)}" fill="${A}" opacity=".9"/><rect x="${px(fx + .45)}" y="${px(fy + .45)}" width="${px(jw - .9)}" height="${px(jH - .9)}" rx="${px(r * .6)}" fill="#fff" opacity=".45"/>`;
      o += `<circle cx="${px(fx + jw * .3)}" cy="${px(fy + jH * .4)}" r="${px(.35)}" fill="#fff" opacity=".8"/><circle cx="${px(fx + jw * .6)}" cy="${px(fy + jH * .6)}" r="${px(.28)}" fill="#fff" opacity=".8"/>`;
    }
    o += txt(M + jW / 2, midY + Math.min(midH, Math.ceil(jN / porFila) * (jH + .5)) + .35, jN > 1 ? `${jN} juegos según la edad` : 'Juego según la edad', .32);
    o += etiqueta(M + .5, midY + .5, 5, 'Juegos: inflables, soft play o zona gamer');
    // Pista central
    const piX = M + jW + .5, piY = midY + .4, piH = midH - .8;
    o += `<rect x="${px(piX)}" y="${px(piY)}" width="${px(piW)}" height="${px(piH)}" rx="${px(1.2)}" fill="${P.nube}" opacity=".5" stroke="${P.cielo}" stroke-opacity=".35" stroke-width="${S * .06}" stroke-dasharray="${S * .3} ${S * .22}"/>`;
    o += txt(piX + piW / 2, piY + piH / 2, 'Pista', .5, P.cielo) + txt(piX + piW / 2, piY + piH / 2 + .6, 'hora loca y juegos', .3, P.cielo);
    o += etiqueta(piX + .55, piY + .55, 6, 'Pista: animación, hora loca y piñata');
    // Mesas niños (rectangulares 1,8 × 0,8, 10 sillas)
    const mx0 = Wk - M - mW, mesas = d.mesasN, filasM = Math.ceil(mesas / colsM);
    const paso = Math.min(2.2, midH / filasM);
    for (let i = 0; i < mesas; i++) {
      const cx = mx0 + (i % colsM) * (mW / colsM) + (mW / colsM) / 2, cy = midY + Math.floor(i / colsM) * paso + paso / 2;
      o += `<rect x="${px(cx - .9)}" y="${px(cy - .4)}" width="${px(1.8)}" height="${px(.8)}" rx="${px(.12)}" fill="#fff" stroke="${P.linea}" stroke-width="${S * .05}"/>`;
      for (let k = 0; k < 5; k++) o += `<circle cx="${px(cx - .72 + k * .36)}" cy="${px(cy - .62)}" r="${px(.13)}" fill="${P.durazno}"/><circle cx="${px(cx - .72 + k * .36)}" cy="${px(cy + .62)}" r="${px(.13)}" fill="${P.durazno}"/>`;
    }
    o += etiqueta(mx0 - .15, midY + paso / 2, 7, `Mesas de niños (${mesas} × 10)`);

    // ---------- Banda inferior: catering · recepción · entrada · carritos ----------
    const by = H - botH;
    o += `<rect x="${px(M)}" y="${px(by + .7)}" width="${px(3.4)}" height="${px(1.5)}" rx="${px(.2)}" fill="#fff" stroke="${P.linea}" stroke-width="${S * .05}" stroke-dasharray="${S * .2} ${S * .15}"/>`;
    o += txt(M + 1.7, by + 1.4, 'Catering', .3, P.gris) + txt(M + 1.7, by + 1.85, '(equipo Casa Nube)', .24, P.gris);
    o += etiqueta(M + .45, by + 1.15, 8, 'Catering y bebidas (lo coordina el equipo)');
    const reX = M + 3.4 + .7;
    o += `<rect x="${px(reX)}" y="${px(by + 1.2)}" width="${px(1.8)}" height="${px(.7)}" rx="${px(.12)}" fill="#fff" stroke="${P.linea}" stroke-width="${S * .05}"/><rect x="${px(reX + .3)}" y="${px(by + 1.35)}" width="${px(.4)}" height="${px(.4)}" fill="${P.durazno}"/><rect x="${px(reX + .85)}" y="${px(by + 1.3)}" width="${px(.5)}" height="${px(.5)}" fill="${A}" opacity=".7"/>`;
    o += etiqueta(reX + .9, by + .7, 9, 'Recepción y mesa de regalos');
    // Carritos de comida (fila)
    const cN = d.carritos, cX0 = Wk / 2 + 1.9, tope = p ? Wk - .3 : W - 2;
    for (let i = 0; i < cN; i++) {
      const cx = cX0 + i * 1.95; if (cx + 1.6 > tope) break;
      o += `<rect x="${px(cx)}" y="${px(by + 1.1)}" width="${px(1.6)}" height="${px(.9)}" rx="${px(.12)}" fill="#fff" stroke="${P.linea}" stroke-width="${S * .05}"/>`;
      for (let k = 0; k < 4; k++) o += `<rect x="${px(cx + k * .4)}" y="${px(by + .85)}" width="${px(.4)}" height="${px(.35)}" fill="${k % 2 ? '#fff' : A}"/>`;
    }
    o += etiqueta(cX0 + .8, by + .4, 10, `Carritos de comida (${cN})`);

    // ---------- Zona de padres ----------
    if (p) {
      const x0 = Wk, mesasP = d.mesasP, colsP = anchoP > 7 ? 3 : 2, filasP = Math.ceil(mesasP / colsP);
      o += `<rect x="${px(x0 + .1)}" y="${px(M)}" width="${px(anchoP - M - .1)}" height="${px(H - 2 * M)}" rx="${px(.6)}" fill="${P.mante}" opacity=".28"/>`;
      const altoUtil = H - 2 * M - 3.2, pasoY = Math.min(2.6, altoUtil / filasP), pasoX = (anchoP - M - .4) / colsP;
      for (let i = 0; i < mesasP; i++) {
        const cx = x0 + .3 + (i % colsP) * pasoX + pasoX / 2, cy = M + .8 + Math.floor(i / colsP) * pasoY + pasoY / 2;
        o += `<circle cx="${px(cx)}" cy="${px(cy)}" r="${px(.72)}" fill="#fff" stroke="${P.linea}" stroke-width="${S * .05}"/>`;
        for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; o += `<circle cx="${px(cx + 1.02 * Math.cos(a))}" cy="${px(cy + 1.02 * Math.sin(a))}" r="${px(.15)}" fill="${P.cielo}" opacity=".55"/>`; }
      }
      o += txt(x0 + anchoP / 2, H - M - 2.1, `Zona de padres`, .36, P.tinta) + txt(x0 + anchoP / 2, H - M - 1.55, `${mesasP} mesas de 8`, .3);
      o += `<rect x="${px(x0 + .8)}" y="${px(H - M - 1.25)}" width="${px(anchoP - 2.4)}" height="${px(.75)}" rx="${px(.12)}" fill="#fff" stroke="${P.linea}" stroke-width="${S * .05}" stroke-dasharray="${S * .2} ${S * .15}"/>`;
      o += txt(x0 + anchoP / 2 - .8, H - M - .75, 'Mesa de bebidas', .26);
      o += etiqueta(x0 + .5, M + .5, 11, `Zona de padres (${mesasP} mesas de 8)`);
    }

    // ---------- Entrada, baños, coordinación ----------
    const enX = Wk / 2 - .9;
    const muro = `<path d="M0 0H${px(W)}V${px(H)}H${px(enX + 1.8)}M${px(enX)} ${px(H)}H0z" fill="none" stroke="${P.tinta}" stroke-opacity=".55" stroke-width="${S * .12}" stroke-linejoin="round"/>`;
    o += `<path d="M${px(enX + .9)} ${px(H + .9)}v-${px(1.3)}m-${px(.4)} ${px(.45)} ${px(.4)}-${px(.45)} ${px(.4)} ${px(.45)}" fill="none" stroke="${P.cielo}" stroke-width="${S * .09}" stroke-linecap="round" stroke-linejoin="round"/>`;
    o += txt(enX + .9, H + 1.45, 'Entrada', .34, P.cielo);
    o += `<g transform="translate(${px(W - 1.6)} ${px(H - 1.4)})"><rect width="${px(1.2)}" height="${px(1)}" rx="${px(.12)}" fill="#fff" stroke="${P.linea}" stroke-width="${S * .05}"/><text x="${px(.6)}" y="${px(.62)}" text-anchor="middle" font-family="Inter, sans-serif" font-weight="700" font-size="${S * .26}" fill="${P.gris}">SS.HH.</text></g>`;
    o += `<g transform="translate(${px(enX + 2.6)} ${px(H - .9)})"><circle r="${S * .4}" fill="${P.cielo}"/><path d="M-${S * .16} 0l${S * .1} ${S * .12} ${S * .2}-${S * .24}" stroke="#fff" stroke-width="${S * .08}" fill="none" stroke-linecap="round"/></g>`;
    zonas.push({ num: '✓', txt: 'Punto del coordinador (recibe a la familia y a los proveedores)' });

    // Escala
    const esc = `<g transform="translate(0 ${px(H + .9)})"><path d="M0 0h${px(5)}" stroke="${P.tinta}" stroke-width="${S * .06}"/><path d="M0 -${S * .14}v${S * .28}M${px(5)} -${S * .14}v${S * .28}" stroke="${P.tinta}" stroke-width="${S * .06}"/><text x="${px(2.5)}" y="${S * .5}" text-anchor="middle" font-family="Inter, sans-serif" font-size="${S * .3}" font-weight="600" fill="${P.gris}">5 m</text></g>`;

    const pad = S * .6, vbW = px(W) + pad * 2, vbH = px(H) + px(1.9) + pad * 2;
    const ancho = cfg.w || vbW;
    const fondo = cfg.jardin ? P.pasto : '#fff';
    const s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${-pad} ${-pad} ${vbW} ${vbH}" width="${ancho}" height="${(ancho * vbH / vbW).toFixed(0)}" role="img" aria-label="Plano de fiesta para ${n} niños${p ? ' y ' + p + ' adultos' : ''}">
      <rect x="0" y="0" width="${px(W)}" height="${px(H)}" rx="${px(.3)}" fill="${fondo}"/>
      <g opacity=".5">${Array.from({ length: Math.floor(W) + 1 }, (_, i) => `<path d="M${px(i)} 0V${px(H)}" stroke="${P.linea}" stroke-width="1"/>`).join('')}${Array.from({ length: Math.floor(H) + 1 }, (_, i) => `<path d="M0 ${px(i)}H${px(W)}" stroke="${P.linea}" stroke-width="1"/>`).join('')}</g>
      ${o}${muro}${esc}</svg>`;
    return cfg.conZonas ? { svg: s, zonas, datos: d } : s;
  }

  const CASOS = [
    { id: 'n20', titulo: '20 niños', ninos: 20, padres: 0, lugar: 'Casa o jardín', nota: 'Cumpleaños íntimo: compañeros cercanos y primos.' },
    { id: 'n40', titulo: '40 niños', ninos: 40, padres: 0, lugar: 'Local de eventos o club', nota: 'El salón completo del colegio.' },
    { id: 'n80', titulo: '80 niños', ninos: 80, padres: 0, lugar: 'Local amplio o club', nota: 'Dos salones o el grado completo.' },
    { id: 'n100', titulo: '100 niños', ninos: 100, padres: 0, lugar: 'Local grande o club campestre', nota: 'Promoción de grado o fiesta de fin de año.' },
    { id: 'n40p', titulo: '40 niños + 30 adultos', ninos: 40, padres: 30, lugar: 'Local de eventos o jardín grande', nota: 'Los padres se quedan: zona propia con mesas.' },
    { id: 'n80p', titulo: '80 niños + 60 adultos', ninos: 80, padres: 60, lugar: 'Local amplio o club', nota: 'Fiesta familiar grande.' },
    { id: 'n100p', titulo: '100 niños + 50 adultos', ninos: 100, padres: 50, lugar: 'Club campestre o local grande', nota: '150 personas en total.' },
  ];

  window.PLANOS = { svg, datos, medidas, CASOS, P };
})();
