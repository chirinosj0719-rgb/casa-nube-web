/* Casa Nube · burbujas de vidrio (v8, 12/12/2026) — WebGL 1, sin librerías.
   En cada sección con [data-burbujas], las burbujas suben despacio sobre su foto (.fondo) y la refractan de verdad:
   el centro aumenta un poco, el borde dobla la imagen, separa los colores (aberración) y tiene la película de colores
   del jabón y dos brillos. Se apartan del cursor y, si las tocas, revientan en confeti (confeti.js).
   Sin WebGL queda la foto sola; con ?estatico o movimiento reducido se dibuja una sola imagen quieta. */
(function () {
  const quieto = /[?&]estatico/.test(location.search) || matchMedia('(prefers-reduced-motion: reduce)').matches;
  const MAX = 14;
  const VS = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  const FS = `precision highp float;
uniform sampler2D uImg; uniform vec2 uRes, uTam, uFoco; uniform float uT;
uniform vec4 uB[${MAX}]; uniform vec4 uC[${MAX}]; uniform int uN;
vec2 cubrir(vec2 p){ float s=max(uRes.x/uTam.x,uRes.y/uTam.y); vec2 z=uTam*s; return (p-(uRes-z)*uFoco)/z; }
vec3 foto(vec2 p){ return texture2D(uImg, clamp(cubrir(p), vec2(.001), vec2(.999))).rgb; }
vec3 iris(float t){ return .5+.5*cos(6.2832*(t+vec3(0.,.33,.67))); }
void main(){
  vec2 p=vec2(gl_FragCoord.x, uRes.y-gl_FragCoord.y);
  vec3 col=foto(p);
  for(int i=0;i<${MAX};i++){
    if(i>=uN) break;
    vec4 b=uB[i]; vec4 c=uC[i];
    if(b.w<=.001) continue;
    vec2 d=p-b.xy;
    float ca=cos(c.y), sa=sin(c.y);
    vec2 q=vec2(ca*d.x+sa*d.y, -sa*d.x+ca*d.y)*vec2(1./c.x, c.x);
    float r=b.z, L=length(q)/r;
    if(L>1.) continue;
    float m=1.-smoothstep(1.-1.8/r, 1., L);
    float z=sqrt(max(0.,1.-L*L));
    vec2 n=d/r;
    float k=.9-.34*pow(1.-z,1.4)-c.z*.2;
    vec2 base=b.xy+d*k;
    vec2 ab=n*r*.045*(1.-z);
    vec3 ref=vec3(foto(base+ab).r, foto(base).g, foto(base-ab).b)*1.1+.03;
    vec3 pel=iris(L*1.4+atan(n.y,n.x)*.18+uT*.06+c.w*6.);
    float borde=smoothstep(.3,1.,L);
    ref=mix(ref, ref*.5+pel*.85, borde*.72);
    ref*=1.-smoothstep(.78,.9,L)*(1.-smoothstep(.9,.97,L))*.22;
    ref+=pow(L,5.)*.62;
    ref+=smoothstep(.93,.985,L)*(1.-smoothstep(.985,1.,L))*.45;
    ref+=smoothstep(.34,.0,length((n-vec2(-.36,-.4))*vec2(1.,1.5)))*.9;
    ref+=smoothstep(.13,.0,length(n-vec2(.46,.5)))*.4;
    ref+=c.z*.3;
    col=mix(col, ref, m*b.w);
  }
  gl_FragColor=vec4(col,1.);
}`;

  function programa(gl) {
    const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
    const pr = gl.createProgram();
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(pr));
    return pr;
  }

  function montar(sec) {
    const img = sec.querySelector(':scope > .fondo');
    if (!img) return;
    const cv = document.createElement('canvas');
    cv.className = 'burbujas-cv'; cv.setAttribute('aria-hidden', 'true');
    img.after(cv);
    const gl = cv.getContext('webgl', { antialias: false, alpha: false, depth: false, stencil: false, powerPreference: 'low-power' });
    let pr;
    try { if (!gl) throw new Error('sin webgl'); pr = programa(gl); } catch (e) { cv.remove(); return; }
    gl.useProgram(pr);
    const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const ap = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(ap); gl.vertexAttribPointer(ap, 2, gl.FLOAT, false, 0, 0);
    const U = n => gl.getUniformLocation(pr, n);
    const uRes = U('uRes'), uTam = U('uTam'), uFoco = U('uFoco'), uT = U('uT'), uB = U('uB'), uC = U('uC'), uN = U('uN');
    const datB = new Float32Array(MAX * 4), datC = new Float32Array(MAX * 4);

    const tex = gl.createTexture();
    let conTex = false;
    const subir = () => {
      if (!img.naturalWidth) return;
      gl.bindTexture(gl.TEXTURE_2D, tex);
      try { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img); } catch (e) { cv.remove(); return; }
      [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(([a, b]) => gl.texParameteri(gl.TEXTURE_2D, a, b));
      gl.uniform2f(uTam, img.naturalWidth, img.naturalHeight);
      const pos = getComputedStyle(img).objectPosition.split(' ').map(v => (v.endsWith('%') ? parseFloat(v) / 100 : .5));
      gl.uniform2f(uFoco, pos[0] ?? .5, pos[1] ?? .5);
      conTex = true; pedir(true);
    };

    let W = 0, H = 0, dpr = 1, bs = [], raf = 0, antes = 0, visible = false;
    const t0 = performance.now(), ptr = { x: -9999, y: -9999 };
    const escala = () => Math.max(.6, Math.min(1, W / 1440));
    const nueva = inicio => {
      const s = escala(), r = (30 + Math.pow(Math.random(), 1.5) * 112) * s;
      const lado = Math.random() < .74 ? .36 + Math.random() * .64 : Math.random();
      return { x: lado * W, y: inicio ? Math.random() * H : H + r + Math.random() * H * .3, r, ix: 0, iy: 0,
        vy: -(16 + Math.random() * 26) * (1.2 - r / (122 * s) * .5), fase: Math.random() * 6.283, f: .35 + Math.random() * .5,
        a: quieto ? 1 : 0, pop: 0, semilla: Math.random() };
    };
    const medir = () => {
      const w = sec.clientWidth, h = sec.clientHeight;
      if (!w || !h) return;
      if (W && bs.length) bs.forEach(b => { b.x *= w / W; b.y *= h / H; });
      W = w; H = h;
      dpr = Math.min(devicePixelRatio || 1, 1.5);
      if (W * H * dpr * dpr > 2.6e6) dpr = Math.sqrt(2.6e6 / (W * H));
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      gl.viewport(0, 0, cv.width, cv.height);
      gl.uniform2f(uRes, cv.width, cv.height);
      const n = Math.max(5, Math.min(12, Math.round(W * H / 115000)));
      while (bs.length < n) bs.push(nueva(true));
      bs.length = n;
      pedir(true);
    };

    function dibujar(t) {
      if (!conTex) return;
      bs.forEach((b, i) => {
        const j = i * 4, rr = b.r * (1 + b.pop * .2);
        datB[j] = b.x * dpr; datB[j + 1] = b.y * dpr; datB[j + 2] = rr * dpr; datB[j + 3] = b.a * (1 - b.pop);
        datC[j] = 1 + .04 * Math.sin(t * 2.1 + b.fase); datC[j + 1] = t * .35 + b.fase; datC[j + 2] = b.pop; datC[j + 3] = b.semilla;
      });
      gl.uniform1f(uT, t); gl.uniform1i(uN, bs.length);
      gl.uniform4fv(uB, datB); gl.uniform4fv(uC, datC);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      if (!cv.classList.contains('listo')) cv.classList.add('listo');
    }
    function paso(ahora) {
      raf = 0;
      const dt = Math.min(.05, (ahora - antes) / 1000); antes = ahora;
      const t = (ahora - t0) / 1000, freno = Math.exp(-2.4 * dt);
      if (!quieto) bs.forEach((b, i) => {
        if (b.pop > 0) { b.pop += dt / .24; if (b.pop >= 1) bs[i] = nueva(false); return; }
        b.a = Math.min(1, b.a + dt * .6);
        const dx = b.x - ptr.x, dy = b.y - ptr.y, d = Math.hypot(dx, dy), alcance = b.r + 120;
        if (d < alcance && d > .1) { const k = (1 - d / alcance) * 700 * dt; b.ix += dx / d * k; b.iy += dy / d * k; }
        b.ix *= freno; b.iy *= freno;
        b.x += (b.ix + Math.sin(t * b.f + b.fase) * 12) * dt;
        b.y += (b.vy + b.iy) * dt;
        if (b.y < -b.r * 1.3 || b.x < -b.r * 2.5 || b.x > W + b.r * 2.5) bs[i] = nueva(false);
      });
      dibujar(t);
      if (!quieto && visible && !document.hidden) raf = requestAnimationFrame(paso);
    }
    function pedir(forzar) {
      if (raf) return;
      if (quieto || forzar || visible) { antes = performance.now(); raf = requestAnimationFrame(paso); }
    }

    new ResizeObserver(medir).observe(sec);
    new IntersectionObserver(es => { visible = es[0].isIntersecting; if (visible) pedir(); }, { rootMargin: '80px' }).observe(sec);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) pedir(); });
    if (img.complete && img.naturalWidth) subir(); else img.addEventListener('load', subir, { once: true });

    if (quieto) return;
    const interactivo = e => e.target.closest('a, button, input, textarea, select, label, summary');
    sec.addEventListener('pointermove', e => {
      const r = cv.getBoundingClientRect(); ptr.x = e.clientX - r.left; ptr.y = e.clientY - r.top;
      const encima = !interactivo(e) && bs.some(b => !b.pop && Math.hypot(b.x - ptr.x, b.y - ptr.y) < b.r);
      sec.style.cursor = encima ? 'pointer' : '';
    }, { passive: true });
    sec.addEventListener('pointerleave', () => { ptr.x = ptr.y = -9999; sec.style.cursor = ''; });
    sec.addEventListener('pointerdown', e => {
      if (interactivo(e)) return;
      const r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      let la = null;
      bs.forEach(b => { if (!b.pop && Math.hypot(b.x - x, b.y - y) < b.r * 1.1 && (!la || b.r < la.r)) la = b; });
      if (!la) return;
      la.pop = .001;
      if (window.CNConfeti) CNConfeti.lanzar(r.left + la.x, r.top + la.y, { n: Math.round(16 + la.r * .5), fuerza: .45 + la.r / 220, abre: Math.PI * 2 });
      pedir(true);
    });
  }

  document.querySelectorAll('[data-burbujas]').forEach(montar);
})();
