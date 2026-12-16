/* Casa Nube · Cinco pasos (como-trabajamos.html, v9): el paso que llega a la altura de lectura se enciende y la foto quieta cambia.
   La luz de color detrás de la foto (pv-aura) es la misma foto muy difuminada: la foto "tiñe" la página en vez de quedar pegada. */
(function () {
  const movil = matchMedia('(max-width: 860px)').matches;
  document.querySelectorAll('[data-pasos]').forEach(sec => {
    const pasos = [...sec.querySelectorAll('.pv-paso')], fotos = [...sec.querySelectorAll('.pv-fotos img')], aura = sec.querySelector('.pv-aura'), marcas = [...sec.querySelectorAll('.pv-marcas i')];
    let act = 0, t = 0;
    const poner = i => {
      if (i < 0 || i === act) return;
      act = i;
      pasos.forEach((p, k) => p.classList.toggle('on', k === i));
      fotos.forEach((f, k) => f.classList.toggle('on', k === i));
      marcas.forEach((m, k) => m.classList.toggle('on', k === i));
      if (aura) { clearTimeout(t); aura.classList.add('cambia'); t = setTimeout(() => { aura.src = fotos[i].currentSrc || fotos[i].src; aura.classList.remove('cambia'); }, 280); }
    };
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) poner(pasos.indexOf(e.target)); }), { rootMargin: movil ? '-68% 0px -24% 0px' : '-46% 0px -46% 0px' });
    pasos.forEach(p => io.observe(p));
    // las cinco fotos se cargan juntas cuando la sección se acerca, para que el cambio sea inmediato
    new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { fotos.forEach(f => { f.loading = 'eager'; }); o.disconnect(); } }, { rootMargin: '800px 0px' }).observe(sec);
  });
})();
