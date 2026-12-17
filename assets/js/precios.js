/* Casa Nube · Rangos de precio ESTIMADOS del armador y de Personalizar (v12: catering y mobiliario por persona).
   ARCHIVO GENERADO por 05_web/precios/generar-precios.mjs el 2026-12-17: no se edita a mano.
   Son precios de venta aproximados por opción (soles, IGV incluido), calculados con precios de mercado;
   los valores de ganancia, imprevistos e IGV están en el generador y están por confirmar con el dueño.
   Aquí no hay costos internos. Una opción que no está en la lista se cotiza en la propuesta. */
(function () {
  const R = {"mago":[270,330],"payaso":[140,180],"animadoras":[180,260],"horaloca":[180,250],"robotled":[630,630],"titeres":[220,270],"burbujas":[140,220],"globoflexia":[120,200],"granja":[1060,1190],"comediante":[340,470],"showprincesas":[220,220],"princesas":[220,220],"heroesvivo":[220,220],"munecos":[120,180],"disfrazcumple":[50,50],"figuras":[70,80],"inflable:Castillo":[1010,1500],"inflable:Tobogán":[1610,1930],"inflable:Con obstáculos":[1230,1230],"inflable:Gigante":[1610,1930],"inflable:Burbuja":[1230,1410],"inflable:Para bebés":[690,1140],"softplay":[870,1360],"bebes":[520,1000],"circuito":[1230,1230],"talleres":[1090,1180],"gamer":[430,610],"vr":[810,810],"karaoke":[110,130],"decotematica":[390,2570],"arco":[170,260],"photocall":[80,120],"neon":[230,500],"trono":[110,110],"carritos":[180,330],"fuente":[90,140],"hotdogs":[630,630],"dj":[240,600],"sonido":[650,690],"minidisco":[490,490],"proyector":[260,570],"fotografo":[180,630],"video":[180,230],"cabina360":[270,900],"fotocabina":[1260,2160],"lounge":[450,450],"mozos":[170,190],"limpieza":[140,220],"generador":[1520,2160],"banos":[270,270]};
  // v12: catering y carritos por invitado, mobiliario por niño y por adulto, y mozos (uno cada 30), ya con el margen
  const PP = {"hotdogs":[12.8,13.8,"total"],"hamburguesas":[15,16.9,"total"],"salchipapas":[14.1,14.1,"total"],"nuggets":[14.1,14.1,"total"],"pizzas":[19.8,19.8,"total"],"sanguches":[27.4,27.4,"total"],"fruta":[14.1,14.1,"total"],"mesadulces":[14.1,14.1,"total"],"bebidas":[11.5,13.6,"total"],"carritos:Canchita":[9.1,10,"total"],"carritos:Algodón de azúcar":[10.9,11.8,"total"],"carritos:Raspadilla":[14.1,14.1,"total"],"carritos:Helados":[16.3,19.7,"total"],"carritos:Churros":[12.3,12.3,"total"],"carritos:Waffles o crepes":[15.3,15.3,"total"],"bocaditos":[7.9,23.8,"mixto",11.1,33.3],"bocadulces":[4.8,10.7,"mixto",4.8,10.7]}, MOB = {"nino":[9.9,9.9],"adulto":[5.4,16.2],"fijo":108}, MOZO = [130,310];
  // E.sel del armador: { id: true } o { id: ['tipo', ...] }. Cada tipo elegido cuenta como una unidad.
  // E (opcional): niños y adultos; con ellos, lo que va por persona se multiplica y se suma el mobiliario.
  function estimar(sel, K, E) {
    let lo = 0, hi = 0, n = 0;
    const cotizar = [], ninos = E ? Math.max(0, +E.ninos || 0) : 0, adultos = E ? Math.max(0, +E.adultos || 0) : 0, total = ninos + adultos;
    Object.entries(sel || {}).forEach(([id, v]) => {
      if (!v) return;
      const it = K && K.item ? K.item(id) : null, nom = it ? it.n : id;
      const tipos = Array.isArray(v) && v.length ? v : [null];
      tipos.forEach(t => {
        const pp = total && ((t && PP[id + ':' + t]) || (!t && PP[id]));
        if (pp && pp[2] === 'mixto') { lo += pp[0] * ninos + pp[3] * adultos; hi += pp[1] * ninos + pp[4] * adultos; n++; return; }
        if (pp) { const k = pp[2] === 'ninos' ? ninos : pp[2] === 'adultos' ? adultos : total; lo += pp[0] * k; hi += pp[1] * k; n++; return; }
        if (id === 'mozos' && total) { const m = Math.max(1, Math.ceil(total / 30)); lo += MOZO[0] * m; hi += MOZO[1] * m; n++; return; }
        const r = (t && R[id + ':' + t]) || R[id];
        if (r) { lo += r[0]; hi += r[1]; n++; } else if (!cotizar.includes(nom)) cotizar.push(nom);
      });
    });
    const mobiliario = total ? [MOB.nino[0] * ninos + MOB.adulto[0] * adultos + MOB.fijo, MOB.nino[1] * ninos + MOB.adulto[1] * adultos + MOB.fijo] : null;
    if (mobiliario) { lo += mobiliario[0]; hi += mobiliario[1]; n++; }
    return { lo: Math.floor(lo / 10) * 10, hi: Math.ceil(hi / 10) * 10, n, cotizar, porPersona: !!total };
  }
  const soles = v => 'S/ ' + v.toLocaleString('es-PE');
  window.CN_PRECIOS = { R, estimar, soles, nota: 'Cotización estimada. El precio final se confirma en la propuesta.' };
})();
