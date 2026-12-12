/* Casa Nube · Ilustraciones de temáticas (planas, sin personajes con licencia).
   Uso: <script src=".../temas.js"></script> y luego TEMAS.futbol.svg() → string <svg> (viewBox 0 0 400 400).
   TEMAS[id] = { nombre, edades, colores, svg(opciones) }. */
(function () {
  const P = { papel: '#FBF8F3', tinta: '#1B2A47', nube: '#BFDDF5', cielo: '#2E6BA8', durazno: '#F5CDB0', mante: '#F6E3A3', blanco: '#FFFFFF', coral: '#F28B82', verde: '#6DBB7A' };
  let uid = 0;
  const rnd = seed => { let s = seed; return () => (s = (s * 9301 + 49297) % 233280) / 233280; };
  const poly = (cx, cy, r, n, rot = -90) => Array.from({ length: n }, (_, i) => { const a = (rot + i * 360 / n) * Math.PI / 180; return `${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`; }).join(' ');
  const estrella = (cx, cy, R, r, n = 5) => Array.from({ length: n * 2 }, (_, i) => { const a = (-90 + i * 180 / n) * Math.PI / 180, q = i % 2 ? r : R; return `${(cx + q * Math.cos(a)).toFixed(1)},${(cy + q * Math.sin(a)).toFixed(1)}`; }).join(' ');
  function confeti(seed, n, cols, caja = [0, 0, 400, 400]) {
    const r = rnd(seed); let o = '';
    for (let i = 0; i < n; i++) {
      const x = caja[0] + r() * caja[2], y = caja[1] + r() * caja[3], c = cols[Math.floor(r() * cols.length)], t = r();
      o += t < .45 ? `<rect x="${x.toFixed(0)}" y="${y.toFixed(0)}" width="10" height="5" rx="2" fill="${c}" transform="rotate(${(r() * 180).toFixed(0)} ${x.toFixed(0)} ${y.toFixed(0)})"/>`
        : t < .8 ? `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${(2.5 + r() * 2.5).toFixed(1)}" fill="${c}"/>`
        : `<path d="M${x.toFixed(0)} ${y.toFixed(0)}q5-6 10 0t10 0" fill="none" stroke="${c}" stroke-width="3" stroke-linecap="round"/>`;
    }
    return o;
  }
  function banderines(y, cols, x0 = -10, x1 = 410, n = 10, sag = 34) {
    let o = `<path d="M${x0} ${y}Q${(x0 + x1) / 2} ${y + sag * 2} ${x1} ${y}" fill="none" stroke="${P.tinta}" stroke-opacity=".35" stroke-width="2"/>`;
    for (let i = 1; i < n; i++) { const t = i / n, x = x0 + (x1 - x0) * t, yy = y + 4 * sag * t * (1 - t); o += `<path d="M${(x - 13).toFixed(0)} ${(yy - 1).toFixed(0)}h26l-13 30z" fill="${cols[i % cols.length]}" transform="rotate(${((t - .5) * 18).toFixed(1)} ${x.toFixed(0)} ${yy.toFixed(0)})"/>`; }
    return o;
  }
  const nubeF = (x, y, s = 1, c = P.blanco, o = 1) => `<g transform="translate(${x} ${y}) scale(${s})" fill="${c}" opacity="${o}"><circle cx="-26" cy="6" r="18"/><circle cx="0" cy="-6" r="26"/><circle cx="28" cy="6" r="16"/><rect x="-44" y="6" width="88" height="18" rx="9"/></g>`;
  const wrap = (bg, body, o = {}) => { const id = 'tc' + (uid++); const rx = o.rx ?? 0; return `<svg viewBox="0 0 400 400" xmlns="http://www.w3.org/2000/svg" ${o.w ? `width="${o.w}" height="${o.w}"` : ''} role="img" aria-label="${o.label || ''}"><defs><clipPath id="${id}"><rect width="400" height="400" rx="${rx}"/></clipPath></defs><g clip-path="url(#${id})"><rect width="400" height="400" fill="${bg}"/>${body}</g></svg>`; };

  const TEMAS = {
    futbol: { nombre: 'Fútbol', edades: '4 a 10 años', colores: ['#5BAE6E', P.blanco, P.tinta, P.mante], svg: o => {
      let franjas = ''; for (let i = 0; i < 8; i++) if (i % 2) franjas += `<rect x="${i * 50}" y="0" width="50" height="400" fill="#53A466"/>`;
      const parches = [0, 72, 144, 216, 288].map(a => { const r = a * Math.PI / 180 - Math.PI / 2; return `<polygon points="${poly(200 + 44 * Math.cos(r), 255 + 44 * Math.sin(r), 15, 5, a + 90)}" fill="${P.tinta}"/>`; }).join('');
      const cid = 'bal' + (uid++);
      return wrap('#5BAE6E', `${franjas}
        <g fill="none" stroke="#fff" stroke-opacity=".8" stroke-width="6"><circle cx="200" cy="255" r="88"/><path d="M-10 255H410"/><rect x="110" y="-10" width="180" height="80"/></g>
        <g stroke="#fff" stroke-opacity=".55" stroke-width="2.5">${Array.from({ length: 9 }, (_, i) => `<path d="M${130 + i * 18} 0V58"/>`).join('')}${[14, 30, 46].map(y => `<path d="M128 ${y}H272"/>`).join('')}</g>
        <path d="M128 0V60H272V0" fill="none" stroke="#fff" stroke-width="8" stroke-linejoin="round"/>
        <ellipse cx="206" cy="318" rx="58" ry="12" fill="#2F7D4F" opacity=".45"/>
        <defs><clipPath id="${cid}"><circle cx="200" cy="255" r="58"/></clipPath></defs>
        <circle cx="200" cy="255" r="58" fill="#fff"/><g clip-path="url(#${cid})"><polygon points="${poly(200, 255, 19, 5)}" fill="${P.tinta}"/>${parches}</g>
        <circle cx="200" cy="255" r="58" fill="none" stroke="${P.tinta}" stroke-opacity=".15" stroke-width="3"/>
        ${banderines(78, [P.mante, P.blanco, P.cielo], -10, 410, 10, 22)}
        ${confeti(11, 26, [P.mante, P.blanco, P.durazno], [0, 120, 400, 280])}`, { ...o, label: 'Fiesta de fútbol' });
    } },
    espacio: { nombre: 'Espacio', edades: '4 a 10 años', colores: [P.tinta, '#6C63D9', P.mante, P.durazno], svg: o => {
      const r = rnd(7); let est = ''; for (let i = 0; i < 46; i++) est += `<circle cx="${(r() * 400).toFixed(0)}" cy="${(r() * 400).toFixed(0)}" r="${(0.8 + r() * 2).toFixed(1)}" fill="${r() > .5 ? P.mante : P.papel}" opacity="${(.5 + r() * .5).toFixed(2)}"/>`;
      const destello = (x, y, s) => `<path d="M${x} ${y - s}Q${x} ${y} ${x + s} ${y}Q${x} ${y} ${x} ${y + s}Q${x} ${y} ${x - s} ${y}Q${x} ${y} ${x} ${y - s}z" fill="${P.mante}"/>`;
      return wrap(P.tinta, `${est}${destello(86, 300, 12)}${destello(340, 250, 9)}${destello(60, 150, 7)}
        <circle cx="76" cy="84" r="26" fill="${P.nube}"/><circle cx="68" cy="78" r="5" fill="#A9CBE8"/><circle cx="86" cy="94" r="4" fill="#A9CBE8"/>
        <g transform="rotate(-18 292 128)"><path d="M208 128a84 20 0 0 1 168 0" fill="none" stroke="#8E86F0" stroke-width="9"/>
        <circle cx="292" cy="128" r="50" fill="${P.durazno}"/><circle cx="276" cy="112" r="10" fill="#EDB894"/><circle cx="308" cy="144" r="7" fill="#EDB894"/><circle cx="312" cy="108" r="5" fill="#EDB894"/>
        <path d="M208 128a84 20 0 0 0 168 0" fill="none" stroke="#8E86F0" stroke-width="9"/></g>
        <g transform="translate(168 262) rotate(32)">
          <path d="M-18 44Q0 118 18 44z" fill="${P.mante}"/><path d="M-10 44Q0 92 10 44z" fill="${P.durazno}"/>
          <path d="M-30 4-58 54-30 44z" fill="#E5484D"/><path d="M30 4 58 54 30 44z" fill="#E5484D"/>
          <path d="M0-96C32-66 36-14 31 46H-31C-36-14-32-66 0-96z" fill="${P.papel}"/>
          <path d="M0-96C14-82 23-66 27-52H-27C-23-66-14-82 0-96z" fill="#E5484D"/>
          <circle cx="0" cy="-18" r="16" fill="${P.cielo}" stroke="${P.nube}" stroke-width="6"/><path d="M-31 30H31" stroke="${P.nube}" stroke-width="6"/></g>`, { ...o, label: 'Fiesta del espacio' });
    } },
    dinosaurios: { nombre: 'Dinosaurios', edades: '3 a 8 años', colores: ['#6DBB7A', '#F2B35E', '#DDEFD3', P.tinta], svg: o => {
      const pinchos = [150, 178, 206, 234, 262].map((x, i) => `<path d="M${x - 13} ${226 - (i === 2 ? 6 : i % 4 ? 3 : 0)}l13-24 13 24z" fill="#F2B35E"/>`).join('');
      return wrap('#DDEFD3', `<circle cx="80" cy="80" r="38" fill="${P.mante}"/>
        <path d="M250 330 300 170 350 330z" fill="#B9DDB0"/><path d="M286 214q14-10 28 0l-14-44z" fill="#F2B35E" opacity=".8"/>
        <path d="M-10 330Q100 290 200 310T410 300V410H-10z" fill="#A8D59B"/>
        <g fill="#4E9C5D"><path d="M48 330q-6-60 10-90" stroke="#4E9C5D" stroke-width="8" fill="none" stroke-linecap="round"/>
        <ellipse cx="34" cy="232" rx="30" ry="10" transform="rotate(-25 34 232)"/><ellipse cx="82" cy="228" rx="30" ry="10" transform="rotate(25 82 228)"/><ellipse cx="58" cy="222" rx="10" ry="26"/></g>
        ${pinchos}
        <path d="M138 262Q72 262 40 222Q72 300 146 304z" fill="#6DBB7A"/>
        <g fill="#5AA867"><rect x="150" y="286" width="28" height="52" rx="13"/><rect x="250" y="286" width="28" height="52" rx="13"/></g>
        <ellipse cx="214" cy="272" rx="96" ry="54" fill="#6DBB7A"/>
        <path d="M262 246Q312 182 300 112" fill="none" stroke="#6DBB7A" stroke-width="36" stroke-linecap="round"/>
        <ellipse cx="312" cy="104" rx="34" ry="22" fill="#6DBB7A"/>
        <g fill="#5AA867"><rect x="178" y="292" width="28" height="52" rx="13"/><rect x="226" y="292" width="28" height="52" rx="13"/></g>
        <ellipse cx="222" cy="292" rx="66" ry="22" fill="#9BD3A2"/>
        <circle cx="176" cy="252" r="9" fill="#5AA867"/><circle cx="200" cy="238" r="6" fill="#5AA867"/><circle cx="246" cy="248" r="8" fill="#5AA867"/>
        <circle cx="322" cy="98" r="5" fill="${P.tinta}"/><circle cx="323.5" cy="96.5" r="1.6" fill="#fff"/><circle cx="330" cy="110" r="5" fill="${P.durazno}"/><path d="M300 112q10 7 20 3" fill="none" stroke="${P.tinta}" stroke-width="3" stroke-linecap="round"/>
        ${confeti(23, 16, ['#F2B35E', P.coral, P.mante], [100, 20, 300, 140])}`, { ...o, label: 'Fiesta de dinosaurios' });
    } },
    safari: { nombre: 'Safari', edades: '1 a 5 años', colores: [P.mante, '#E59A3C', '#4E9C5D', P.durazno], svg: o => {
      const melena = Array.from({ length: 14 }, (_, i) => { const a = i * Math.PI * 2 / 14; return `<circle cx="${(200 + 92 * Math.cos(a)).toFixed(0)}" cy="${(212 + 92 * Math.sin(a)).toFixed(0)}" r="36" fill="${i % 2 ? '#E59A3C' : '#D9822B'}"/>`; }).join('');
      const hoja = (x, y, rot, c = '#4E9C5D') => `<ellipse cx="${x}" cy="${y}" rx="46" ry="16" fill="${c}" transform="rotate(${rot} ${x} ${y})"/>`;
      return wrap(P.mante, `<circle cx="200" cy="212" r="168" fill="#F2D27E"/>
        ${hoja(20, 40, 35)}${hoja(50, 10, 70, '#6DBB7A')}${hoja(380, 360, 35)}${hoja(350, 392, 70, '#6DBB7A')}${hoja(386, 40, -35, '#6DBB7A')}${hoja(14, 370, -35, '#6DBB7A')}
        <circle cx="200" cy="212" r="104" fill="#D9822B"/>${melena}
        <circle cx="146" cy="146" r="22" fill="#F4C27A"/><circle cx="146" cy="146" r="11" fill="#E9A85C"/><circle cx="254" cy="146" r="22" fill="#F4C27A"/><circle cx="254" cy="146" r="11" fill="#E9A85C"/>
        <circle cx="200" cy="214" r="80" fill="#F4C27A"/>
        <ellipse cx="200" cy="246" rx="42" ry="30" fill="#FBE3B5"/>
        <circle cx="170" cy="198" r="8" fill="${P.tinta}"/><circle cx="230" cy="198" r="8" fill="${P.tinta}"/><circle cx="172.5" cy="195.5" r="2.6" fill="#fff"/><circle cx="232.5" cy="195.5" r="2.6" fill="#fff"/>
        <circle cx="150" cy="232" r="11" fill="${P.durazno}"/><circle cx="250" cy="232" r="11" fill="${P.durazno}"/>
        <path d="M188 230h24l-12 12z" fill="${P.tinta}" stroke="${P.tinta}" stroke-width="5" stroke-linejoin="round"/>
        <path d="M200 244v8m0 0q-10 10-20 2m20-2q10 10 20 2" fill="none" stroke="${P.tinta}" stroke-width="3.5" stroke-linecap="round"/>`, { ...o, label: 'Fiesta safari' });
    } },
    mar: { nombre: 'Fondo del mar', edades: '1 a 6 años', colores: ['#5DB8DA', '#2E86B5', P.coral, '#F3DDB0'], svg: o => {
      const burbujas = [[90, 120, 10], [104, 92, 6], [84, 70, 4], [310, 300, 8], [322, 274, 5], [250, 70, 7]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#fff" stroke-opacity=".8" stroke-width="2.5"/>`).join('');
      const alga = (x, h, c) => `<path d="M${x} 400q-18-${h / 4} 0-${h / 2}t0-${h / 2}" fill="none" stroke="${c}" stroke-width="12" stroke-linecap="round"/>`;
      const pez = (x, y, s, c, aleta) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M52 0 86-26V26z" fill="${c}"/><ellipse cx="0" cy="0" rx="62" ry="40" fill="${c}"/><path d="M-6-38q22-18 38 6z" fill="${aleta}"/><path d="M-10 0q14 14 0 26" fill="none" stroke="${aleta}" stroke-width="5" stroke-linecap="round"/><circle cx="-32" cy="-8" r="9" fill="#fff"/><circle cx="-34" cy="-8" r="5" fill="${P.tinta}"/><path d="M-50 12q6 4 12 0" fill="none" stroke="${P.tinta}" stroke-width="3" stroke-linecap="round"/></g>`;
      return wrap('#5DB8DA', `<path d="M-10 150q50-18 105 0t105 0 105 0 105 0V410H-10z" fill="#46A7CF"/><path d="M-10 250q50-16 105 0t105 0 105 0 105 0V410H-10z" fill="#2E86B5"/>
        <path d="M-10 350q60-24 130-6t140 0 150-8V410H-10z" fill="#F3DDB0"/>
        ${alga(40, 150, '#4E9C5D')}${alga(66, 100, '#6DBB7A')}${alga(356, 170, '#6DBB7A')}${alga(330, 110, '#4E9C5D')}
        ${pez(210, 190, 1, P.coral, '#E8675C')}${pez(300, 110, .48, P.mante, '#F2C94C')}
        <polygon points="${estrella(150, 352, 30, 13)}" fill="#F2A65A" stroke="#F2A65A" stroke-width="6" stroke-linejoin="round"/>
        <path d="M250 372q10-26 30-26t30 26z" fill="${P.durazno}"/><path d="M280 346v26M262 352l6 20M298 352l-6 20" stroke="#E7AE8C" stroke-width="3"/>
        ${burbujas}`, { ...o, label: 'Fiesta fondo del mar' });
    } },
    circo: { nombre: 'Circo', edades: '1 a 6 años', colores: ['#E5484D', P.papel, P.mante, P.cielo], svg: o => {
      const R = '#E5484D'; let gajos = '', festones = '', franjas = '';
      for (let i = 0; i < 8; i++) { const x0 = 70 + i * 32.5, x1 = x0 + 32.5; if (i % 2) gajos += `<path d="M200 96 ${x0} 214H${x1}z" fill="${P.papel}"/>`; festones += `<path d="M${x0} 212a16.25 16.25 0 0 0 32.5 0z" fill="${i % 2 ? R : P.papel}"/>`; }
      for (let i = 0; i < 7; i++) if (i % 2 === 0) franjas += `<rect x="${92 + i * 31.4}" y="214" width="31.4" height="120" fill="${R}"/>`;
      return wrap('#FBE5DA', `${confeti(5, 30, [P.mante, P.cielo, R, P.durazno])}
        <polygon points="${estrella(66, 90, 18, 8)}" fill="${P.mante}"/><polygon points="${estrella(336, 70, 14, 6)}" fill="${P.mante}"/><polygon points="${estrella(350, 190, 10, 4.5)}" fill="${P.cielo}"/>
        <ellipse cx="200" cy="340" rx="160" ry="16" fill="#E9C4B2"/>
        <rect x="92" y="214" width="216" height="120" fill="${P.papel}"/>${franjas}
        <path d="M168 334v-58a32 32 0 0 1 64 0v58z" fill="${P.tinta}"/><path d="M168 334v-58a32 32 0 0 1 32-32q-8 50-32 90z" fill="#C13A3F"/><path d="M232 334v-58a32 32 0 0 0-32-32q8 50 32 90z" fill="#C13A3F"/>
        <path d="M200 96 70 214H330z" fill="${R}"/>${gajos}${festones}
        <path d="M200 96V44" stroke="${P.tinta}" stroke-width="4"/><path d="M200 44h38l-10 11 10 11h-38z" fill="${P.mante}"/><circle cx="200" cy="96" r="7" fill="${P.mante}"/>`, { ...o, label: 'Fiesta de circo' });
    } },
    ciencia: { nombre: 'Ciencia loca', edades: '6 a 10 años', colores: ['#E4F4EC', '#7FD1AE', '#9B7BE0', P.durazno], svg: o => {
      const cid = 'fl' + (uid++), F = 'M176 120V182L118 300Q110 322 134 322H266Q290 322 282 300L224 182V120z';
      return wrap('#E4F4EC', `<g fill="none" stroke="#9B7BE0" stroke-width="6"><ellipse cx="306" cy="104" rx="58" ry="20"/><ellipse cx="306" cy="104" rx="58" ry="20" transform="rotate(60 306 104)"/><ellipse cx="306" cy="104" rx="58" ry="20" transform="rotate(-60 306 104)"/></g><circle cx="306" cy="104" r="12" fill="${P.durazno}"/>
        <defs><clipPath id="${cid}"><path d="${F}"/></clipPath></defs>
        <path d="${F}" fill="#fff" opacity=".9"/><g clip-path="url(#${cid})"><path d="M100 240q25-12 50 0t50 0 50 0 50 0V340H100z" fill="#7FD1AE"/><circle cx="170" cy="282" r="9" fill="#BDEBD5"/><circle cx="214" cy="300" r="6" fill="#BDEBD5"/><circle cx="236" cy="268" r="5" fill="#BDEBD5"/></g>
        <path d="${F}" fill="none" stroke="${P.tinta}" stroke-opacity=".25" stroke-width="5" stroke-linejoin="round"/><rect x="166" y="108" width="68" height="16" rx="8" fill="${P.tinta}" opacity=".85"/>
        <circle cx="196" cy="86" r="12" fill="#7FD1AE" opacity=".8"/><circle cx="214" cy="56" r="8" fill="#9B7BE0" opacity=".7"/><circle cx="192" cy="34" r="5" fill="#7FD1AE" opacity=".7"/>
        <g transform="rotate(-12 70 260)"><rect x="52" y="180" width="36" height="130" rx="18" fill="#fff" opacity=".9"/><path d="M52 250h36v42a18 18 0 0 1-36 0z" fill="#F28B82"/></g>
        <g transform="rotate(10 336 270)"><rect x="318" y="196" width="36" height="120" rx="18" fill="#fff" opacity=".9"/><path d="M318 252h36v46a18 18 0 0 1-36 0z" fill="#9B7BE0"/></g>
        <rect x="0" y="330" width="400" height="80" fill="#CDEBDD"/>
        ${confeti(9, 12, ['#9B7BE0', '#7FD1AE', P.durazno], [20, 20, 360, 120])}`, { ...o, label: 'Fiesta de ciencia' });
    } },
    arcoiris: { nombre: 'Arcoíris y nubes', edades: '1 a 4 años', colores: [P.coral, P.durazno, P.mante, P.nube], svg: o => {
      const cols = [P.coral, '#F5B38E', P.mante, '#A8D5A2', P.nube, '#B7A9E8'];
      const arcos = cols.map((c, i) => { const r = 150 - i * 22; return `<path d="M${200 - r} 290a${r} ${r} 0 0 1 ${2 * r} 0" fill="none" stroke="${c}" stroke-width="22"/>`; }).join('');
      return wrap(P.papel, `${confeti(3, 30, [P.coral, P.mante, P.nube, '#B7A9E8'])}${arcos}
        ${nubeF(70, 278, 1.5)}${nubeF(330, 278, 1.5)}${nubeF(312, 92, .7, P.nube)}${nubeF(84, 120, .55, P.nube)}
        <circle cx="200" cy="100" r="0" fill="none"/>`, { ...o, label: 'Fiesta arcoíris y nubes' });
    } },
    gamer: { nombre: 'Gamer', edades: '7 a 10 años', colores: ['#2A2350', '#6C5CE7', '#00C2A8', P.coral], svg: o => {
      let grilla = ''; for (let i = 0; i <= 400; i += 25) grilla += `<path d="M${i} 0V400M0 ${i}H400" stroke="#fff" stroke-opacity=".05"/>`;
      const corazon = (x, y, s, c) => { const m = ['.XX.XX.', 'XXXXXXX', 'XXXXXXX', '.XXXXX.', '..XXX..', '...X...']; let o = ''; m.forEach((f, j) => [...f].forEach((ch, i) => { if (ch === 'X') o += `<rect x="${x + i * s}" y="${y + j * s}" width="${s}" height="${s}" fill="${c}"/>`; })); return o; };
      return wrap('#2A2350', `${grilla}${corazon(40, 40, 8, P.coral)}${corazon(110, 40, 8, P.coral)}${corazon(180, 40, 8, '#4A4278')}
        <g fill="${P.mante}">${[[330, 60], [350, 90], [60, 330], [340, 330]].map(([x, y]) => `<rect x="${x}" y="${y}" width="10" height="10"/>`).join('')}</g>
        <ellipse cx="200" cy="330" rx="130" ry="14" fill="#1B1640"/>
        <path d="M112 196Q102 158 146 158H254Q298 158 288 196L312 270Q320 312 280 306Q262 304 250 280H150Q138 304 120 306Q80 312 88 270z" fill="#6C5CE7"/>
        <path d="M150 280H250Q262 304 280 306" fill="none" stroke="#5546C9" stroke-width="4"/>
        <g fill="${P.papel}"><rect x="128" y="206" width="54" height="18" rx="5"/><rect x="146" y="188" width="18" height="54" rx="5"/></g>
        <circle cx="262" cy="196" r="11" fill="#00C2A8"/><circle cx="286" cy="218" r="11" fill="${P.coral}"/><circle cx="238" cy="218" r="11" fill="${P.mante}"/><circle cx="262" cy="240" r="11" fill="${P.nube}"/>
        <circle cx="178" cy="262" r="15" fill="#4A3DB8"/><circle cx="222" cy="262" r="15" fill="#4A3DB8"/>
        <rect x="186" y="200" width="28" height="8" rx="4" fill="#4A3DB8"/>`, { ...o, label: 'Fiesta gamer' });
    } },
    piratas: { nombre: 'Piratas', edades: '4 a 8 años', colores: [P.cielo, '#A0673A', P.mante, P.tinta], svg: o => {
      return wrap('#CFE6F2', `<circle cx="320" cy="80" r="34" fill="${P.mante}"/>${nubeF(90, 80, .9)}${nubeF(250, 130, .5)}
        <path d="M200 70V270" stroke="#7A4E2C" stroke-width="8"/>
        <path d="M206 84Q262 120 206 186z" fill="${P.papel}"/><path d="M194 96Q130 150 194 230z" fill="${P.papel}"/><path d="M194 96Q150 160 194 230" fill="none" stroke="#E2D8CB" stroke-width="4"/>
        <path d="M200 70h46l-8 12 8 12h-46z" fill="${P.tinta}"/><circle cx="220" cy="80" r="5.5" fill="#fff"/><circle cx="218" cy="79" r="1.4" fill="${P.tinta}"/><circle cx="222" cy="79" r="1.4" fill="${P.tinta}"/>
        <path d="M96 262H304L278 322H122z" fill="#A0673A"/><path d="M96 262H304" stroke="#7A4E2C" stroke-width="8" stroke-linecap="round"/>
        <circle cx="160" cy="288" r="8" fill="${P.mante}"/><circle cx="200" cy="288" r="8" fill="${P.mante}"/><circle cx="240" cy="288" r="8" fill="${P.mante}"/>
        <path d="M-10 312q35-18 70 0t70 0 70 0 70 0 70 0 70 0V410H-10z" fill="${P.cielo}"/><path d="M-10 344q35-16 70 0t70 0 70 0 70 0 70 0 70 0V410H-10z" fill="#24578A"/>
        <path d="M20 328q14-8 28 0M150 326q14-8 28 0M300 330q14-8 28 0" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="3" stroke-linecap="round"/>`, { ...o, label: 'Fiesta de piratas' });
    } },
    heroes: { nombre: 'Superhéroes', edades: '4 a 10 años', colores: ['#2E6BA8', '#E5484D', P.mante, P.tinta], svg: o => {
      const r = rnd(4); let edif = '', x = -10;
      while (x < 410) { const w = 40 + r() * 36, h = 90 + r() * 120; edif += `<rect x="${x.toFixed(0)}" y="${(330 - h).toFixed(0)}" width="${w.toFixed(0)}" height="${h.toFixed(0)}" fill="#24578A"/>`; for (let yy = 330 - h + 14; yy < 316; yy += 22) for (let xx = x + 9; xx < x + w - 12; xx += 16) if (r() > .35) edif += `<rect x="${xx.toFixed(0)}" y="${yy.toFixed(0)}" width="7" height="10" fill="${P.mante}" opacity=".75"/>`; x += w + 6; }
      let puntos = ''; for (let i = 0; i < 9; i++) for (let j = 0; j < 9; j++) puntos += `<circle cx="${120 + i * 20}" cy="${70 + j * 20}" r="3.2" fill="#F2C94C"/>`;
      return wrap('#3B7DC0', `${edif}<rect y="330" width="400" height="80" fill="#1E4B78"/>
        <polygon points="${estrella(200, 160, 150, 92, 12)}" fill="${P.mante}"/><g opacity=".7">${puntos}</g>
        <path d="M200 92 268 116V176Q268 230 200 262 132 230 132 176V116z" fill="#E5484D" stroke="${P.papel}" stroke-width="10" stroke-linejoin="round"/>
        <polygon points="${estrella(200, 172, 40, 17)}" fill="${P.papel}"/>
        <path d="M118 300q20-60 82-60t82 60l-30 10q-22-34-52-34t-52 34z" fill="${P.tinta}" opacity="0"/>
        ${confeti(17, 14, [P.mante, P.papel, '#E5484D'], [0, 0, 400, 120])}`, { ...o, label: 'Fiesta de superhéroes' });
    } },
    reino: { nombre: 'Reino encantado', edades: '3 a 8 años', colores: ['#F7D9E3', '#B7A9E8', P.mante, P.papel], svg: o => {
      const torre = (x, w, h, c, techo) => `<rect x="${x}" y="${330 - h}" width="${w}" height="${h}" fill="${c}"/><path d="M${x - 8} ${330 - h}h${w + 16}l-${(w + 16) / 2} -${w * 1.3}z" fill="${techo}"/><path d="M${x + w / 2} ${330 - h - w * 1.3}v-22" stroke="${P.tinta}" stroke-width="3"/><path d="M${x + w / 2} ${330 - h - w * 1.3 - 22}h20l-6 6 6 6h-20z" fill="${P.mante}"/>`;
      return wrap('#F7D9E3', `${confeti(13, 22, [P.mante, '#B7A9E8', P.papel])}${nubeF(80, 90, .8)}${nubeF(320, 70, .6)}
        <polygon points="${estrella(200, 70, 16, 7)}" fill="${P.mante}"/>
        ${torre(70, 54, 150, P.papel, '#B7A9E8')}${torre(276, 54, 150, P.papel, '#B7A9E8')}${torre(154, 92, 160, '#FFFFFF', '#9C8CDB')}
        <rect x="112" y="230" width="176" height="100" fill="${P.papel}"/>
        ${[0, 1, 2, 3, 4, 5, 6].map(i => `<rect x="${112 + i * 26}" y="218" width="16" height="14" fill="${P.papel}"/>`).join('')}
        <path d="M176 330v-44a24 24 0 0 1 48 0v44z" fill="#9C8CDB"/><circle cx="200" cy="196" r="14" fill="${P.mante}"/><circle cx="97" cy="230" r="10" fill="${P.mante}"/><circle cx="303" cy="230" r="10" fill="${P.mante}"/>
        <path d="M-10 330H410V410H-10z" fill="#BFE0B5"/><path d="M150 330q50 30 100 0" fill="none" stroke="#A3CF97" stroke-width="10"/>`, { ...o, label: 'Fiesta reino encantado' });
    } },
    /* v9 (12/12): las tres que faltaban para las tarjetas de Temáticas. Personajes es un escenario con telón y estrella:
       nunca un personaje con licencia. */
    granja: { nombre: 'Granja', edades: '1 a 4 años', colores: ['#E5484D', P.mante, '#6DBB7A', P.blanco], svg: o => {
      const valla = Array.from({ length: 9 }, (_, i) => -6 + i * 52).filter(x => x < 110 || x > 280).map(x => `<rect x="${x}" y="282" width="12" height="52" rx="5" fill="${P.papel}"/>`).join('');
      return wrap('#CFE6F7', `<circle cx="322" cy="78" r="36" fill="${P.mante}"/>${nubeF(86, 84, .85)}${nubeF(236, 52, .55, P.blanco, .9)}
        <path d="M-10 250Q90 196 200 236T410 222V410H-10z" fill="#A9D79F"/><path d="M-10 286Q120 250 230 276T410 270V410H-10z" fill="#8CC97F"/>
        <rect x="128" y="176" width="144" height="134" fill="#E5484D"/><path d="M112 184L200 112L288 184z" fill="#B8323A"/>
        <rect x="182" y="150" width="36" height="30" rx="4" fill="${P.papel}"/><path d="M200 150v30M182 165h36" stroke="#B8323A" stroke-width="4"/>
        <rect x="168" y="236" width="64" height="74" fill="#B8323A"/><path d="M174 242l52 62M226 242l-52 62" stroke="${P.papel}" stroke-width="7" stroke-linecap="round"/>
        <rect x="140" y="196" width="24" height="24" rx="3" fill="${P.papel}"/><rect x="236" y="196" width="24" height="24" rx="3" fill="${P.papel}"/>
        ${valla}<rect x="-10" y="294" width="132" height="10" rx="5" fill="${P.papel}"/><rect x="-10" y="316" width="132" height="10" rx="5" fill="${P.papel}"/>
        <rect x="282" y="294" width="140" height="10" rx="5" fill="${P.papel}"/><rect x="282" y="316" width="140" height="10" rx="5" fill="${P.papel}"/>
        <rect x="40" y="306" width="64" height="40" rx="8" fill="#F2C94C"/><path d="M46 318h52M46 332h52" stroke="#D9A93A" stroke-width="3"/>
        <ellipse cx="318" cy="344" rx="30" ry="6" fill="#6FAE63" opacity=".6"/><circle cx="318" cy="318" r="24" fill="#FFD45C"/><circle cx="332" cy="300" r="15" fill="#FFD45C"/>
        <path d="M345 300l12 4-12 5z" fill="#F2994A"/><circle cx="336" cy="296" r="2.6" fill="${P.tinta}"/><path d="M302 314q12 10 22 0" fill="none" stroke="#F2B53C" stroke-width="4" stroke-linecap="round"/>`, { ...o, label: 'Fiesta de granja' });
    } },
    personajes: { nombre: 'Personajes', edades: '2 a 8 años', colores: ['#E5484D', P.mante, P.tinta, P.blanco], svg: o => {
      const festón = Array.from({ length: 9 }, (_, i) => `<circle cx="${i * 50}" cy="40" r="30" fill="#C8333B"/>`).join('');
      return wrap('#23365C', `<path d="M150 -10h100l110 330H40z" fill="#FFF3C4" opacity=".16"/>
        ${confeti(29, 22, [P.mante, '#FF7DB0', P.blanco, '#84C4FF'], [60, 60, 280, 200])}
        <polygon points="${estrella(200, 186, 70, 30)}" fill="${P.mante}"/><polygon points="${estrella(200, 186, 34, 15)}" fill="#FFE9A8"/>
        <polygon points="${estrella(110, 132, 14, 6)}" fill="${P.papel}"/><polygon points="${estrella(296, 116, 11, 5)}" fill="${P.papel}"/>
        <path d="M-10 0H96Q86 150 120 300Q60 322 -10 318z" fill="#E5484D"/><path d="M410 0H304Q314 150 280 300Q340 322 410 318z" fill="#E5484D"/>
        <path d="M30 20Q34 170 64 304" fill="none" stroke="#C8333B" stroke-width="8" stroke-linecap="round"/><path d="M370 20Q366 170 336 304" fill="none" stroke="#C8333B" stroke-width="8" stroke-linecap="round"/>
        <rect x="-10" y="0" width="420" height="40" fill="#C8333B"/>${festón}
        <rect x="-10" y="300" width="420" height="40" fill="#C1773F"/><rect x="-10" y="336" width="420" height="80" fill="#8E5530"/>
        <ellipse cx="200" cy="312" rx="96" ry="10" fill="#FFF3C4" opacity=".35"/>`, { ...o, label: 'Fiesta de personajes' });
    } },
    baby: { nombre: 'Baby shower', edades: '', colores: ['#BFDDF5', '#F7D9E3', P.blanco, '#E7D3B0'], svg: o => {
      const body = (x, y, s, c) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-34 0L-14 -8Q0 6 14 -8L34 0L46 24L26 32L24 22V66Q24 78 12 78H6Q0 68 -6 78H-12Q-24 78 -24 66V22L-26 32L-46 24z" fill="${c}"/><circle cx="0" cy="30" r="4" fill="${P.papel}" opacity=".9"/><circle cx="0" cy="44" r="4" fill="${P.papel}" opacity=".9"/><rect x="-16" y="-16" width="7" height="16" rx="2" fill="#E7D3B0"/><rect x="9" y="-16" width="7" height="16" rx="2" fill="#E7D3B0"/></g>`;
      const globo = (x, y, c) => `<path d="M${x} ${y + 36}q-6 30 6 60" fill="none" stroke="${P.tinta}" stroke-opacity=".3" stroke-width="2"/><ellipse cx="${x}" cy="${y}" rx="26" ry="32" fill="${c}"/><path d="M${x - 5} ${y + 32}h10l-5 7z" fill="${c}"/><ellipse cx="${x - 9}" cy="${y - 12}" rx="6" ry="9" fill="#fff" opacity=".55"/>`;
      return wrap('#EAF3FC', `${confeti(31, 18, ['#F7B6D2', '#BFDDF5', '#FFE38A'], [0, 0, 400, 140])}
        <path d="M-10 96Q200 170 410 96" fill="none" stroke="${P.tinta}" stroke-opacity=".3" stroke-width="2.5"/>
        ${body(96, 124, .95, '#BFDDF5')}${body(204, 140, 1.15, '#F7B6D2')}${body(310, 122, .85, '#FFE38A')}
        ${globo(342, 250, '#F7B6D2')}${globo(300, 276, '#BFDDF5')}${globo(66, 262, '#FFE38A')}
        ${nubeF(70, 372, 1.9, P.blanco)}${nubeF(220, 384, 2.3, P.blanco)}${nubeF(360, 370, 1.7, P.blanco)}`, { ...o, label: 'Baby shower' });
    } },
  };
  // Granja, personajes y baby shower solo ilustran las tarjetas de Temáticas: el armador sigue con sus temáticas de siempre.
  const SOLO_TARJETA = {};
  ['granja', 'personajes', 'baby'].forEach(k => { SOLO_TARJETA[k] = TEMAS[k]; delete TEMAS[k]; });
  window.TEMAS_ILUS = { ...TEMAS, ...SOLO_TARJETA };
  window.TEMAS = TEMAS; window.TEMAS_UTIL = { confeti, banderines, nubeF, estrella, P };
})();
