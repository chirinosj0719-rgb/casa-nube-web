/* Casa Nube · Lista de inflables (v10, 15/12/2026)
   ─────────────────────────────────────────────────────────────────────────────
   ESTE ES EL ARCHIVO PARA EDITAR LOS INFLABLES DE LA WEB.
   El dueño pidió tener la lista de inflables en un solo lugar fácil de cambiar. Por ahora son TIPOS GENÉRICOS
   (por tamaño y edad), no modelos de un proveedor: cuando el dueño pase los inflables que consigan, se reemplazan aquí.

   Cada inflable lleva:
   - tipo:   el nombre corto que se ve en el armador ("¿De qué tipo?") y en el mensaje de WhatsApp.
   - n:      el nombre largo que se ve al pasar el cursor por la vista previa.
   - edad:   para qué edades es (texto libre).
   - medida: [ancho, fondo] en metros; la vista previa 3D reserva ese espacio en el plano.
   El rango de precio estimado NO va aquí: lo calcula 05_web/precios/generar-precios.mjs con los precios publicados
   por tipo (si se agrega un tipo nuevo, se agrega también su línea en ese generador).
   Para quitar uno de la web, se borra su línea. Para sumar uno, se copia una línea y se cambian sus datos.
   ───────────────────────────────────────────────────────────────────────────── */
window.CN_INFLABLES = [
  { tipo: 'Castillo', n: 'Castillo inflable', edad: '3 a 9 años', medida: [4.5, 4] },
  { tipo: 'Tobogán', n: 'Tobogán inflable', edad: '4 a 12 años', medida: [7, 4] },
  { tipo: 'Con obstáculos', n: 'Inflable con obstáculos', edad: '5 a 12 años', medida: [10, 3] },
  { tipo: 'Gigante', n: 'Inflable gigante', edad: '6 años a más', medida: [8, 6] },
  { tipo: 'Burbuja', n: 'Casa burbuja', edad: '2 a 8 años', medida: [4, 4] },
  { tipo: 'Para bebés', n: 'Inflable para bebés', edad: 'Hasta 3 años', medida: [3, 3] },
];
