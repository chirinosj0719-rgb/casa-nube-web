/* Casa Nube · Rangos de precio ESTIMADOS del armador y de Personalizar (v10).
   ARCHIVO GENERADO por 05_web/precios/generar-precios.mjs el 2026-12-16: no se edita a mano.
   Son precios de venta aproximados por opción (soles, IGV incluido), calculados con los precios que publican los
   proveedores; los valores de ganancia, imprevistos e IGV están en el generador y están por confirmar con el dueño.
   Aquí no hay nombres de proveedores ni costos. Una opción que no está en la lista se cotiza en la propuesta. */
(function () {
  const R = {"mago":[270,330],"payaso":[140,180],"animadoras":[180,260],"horaloca":[180,250],"robotled":[630,630],"titeres":[220,270],"burbujas":[140,220],"globoflexia":[120,200],"granja":[1060,1190],"comediante":[340,470],"showprincesas":[220,220],"princesas":[220,220],"heroesvivo":[220,220],"munecos":[120,180],"disfrazcumple":[50,50],"figuras":[70,80],"inflable:Castillo":[1010,1500],"inflable:Tobogán":[1610,1930],"inflable:Con obstáculos":[1230,1230],"inflable:Gigante":[1610,1930],"inflable:Burbuja":[1230,1410],"inflable:Para bebés":[690,1140],"softplay":[870,1360],"bebes":[520,1000],"circuito":[1230,1230],"talleres":[1090,1180],"gamer":[430,610],"vr":[810,810],"karaoke":[110,130],"decotematica":[390,2570],"arco":[170,260],"photocall":[80,120],"neon":[230,500],"trono":[110,110],"carritos":[180,330],"fuente":[90,140],"hotdogs":[630,630],"dj":[240,600],"sonido":[650,690],"minidisco":[490,490],"proyector":[260,570],"fotografo":[180,630],"video":[180,230],"cabina360":[270,900],"fotocabina":[1260,2160],"lounge":[450,450],"mozos":[170,190],"limpieza":[140,220],"generador":[1520,2160],"banos":[270,270]};
  // E.sel del armador: { id: true } o { id: ['tipo', ...] }. Cada tipo elegido cuenta como una unidad.
  function estimar(sel, K) {
    let lo = 0, hi = 0, n = 0;
    const cotizar = [];
    Object.entries(sel || {}).forEach(([id, v]) => {
      if (!v) return;
      const it = K && K.item ? K.item(id) : null, nom = it ? it.n : id;
      const tipos = Array.isArray(v) && v.length ? v : [null];
      tipos.forEach(t => {
        const r = (t && R[id + ':' + t]) || R[id];
        if (r) { lo += r[0]; hi += r[1]; n++; } else if (!cotizar.includes(nom)) cotizar.push(nom);
      });
    });
    return { lo: Math.floor(lo / 10) * 10, hi: Math.ceil(hi / 10) * 10, n, cotizar };
  }
  const soles = v => 'S/ ' + v.toLocaleString('es-PE');
  window.CN_PRECIOS = { R, estimar, soles, nota: 'Cotización estimada. El precio final se confirma en la propuesta.' };
})();
