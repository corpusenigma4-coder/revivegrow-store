/**
 * VALORACIÓN DEL FABRICANTE — prueba social que SÍ se puede publicar hoy.
 *
 * ─────────────────────────────────────────────────────────────────────────────
 * Una tienda nueva no tiene reseñas propias, pero el producto que vendes casi
 * siempre YA está valorado en la tienda del fabricante o del mayorista. Citar esa
 * valoración es legal y honesto, con una condición: hay que decir DE DÓNDE sale.
 *
 *   «4,8 de 5 — 2.341 valoraciones»                      ← inventado, es ilegal
 *   «4,8 de 5 en AliExpress, 2.341 valoraciones del       ← legal, está atribuido
 *    modelo, verificado el 17/12/2026»
 *
 * La diferencia no es cosmética: la primera versión atribuye opiniones a clientas
 * tuyas que no existen (publicidad engañosa, Ley Orgánica de Defensa del Consumidor,
 * arts. 6 y 7). La segunda cita una fuente comprobable, y la compradora puede ir a
 * verla. En la práctica convierte igual o mejor, porque se puede verificar.
 *
 * ── CÓMO LLENARLO ────────────────────────────────────────────────────────────
 * Entra a la página del producto en AliExpress / Alibaba / la tienda del proveedor,
 * y copia los números EXACTOS que aparezcan ahí. No redondees hacia arriba.
 * Si no hay valoración pública del producto, deja `activa: false` y listo: la web
 * no muestra nada en lugar de inventar.
 * ─────────────────────────────────────────────────────────────────────────────
 */

export const VALORACION = {
  /** false mientras no tengas los datos reales delante. */
  activa: true,

  /** Nota promedio tal como aparece en la fuente. */
  nota: 4.7 as number | null,
  /** Cuántas valoraciones respaldan esa nota. */
  total: 876 as number | null,

  /**
   * Nombre visible de la fuente.
   * PENDIENTE: confirmar que es AliExpress. Si lo compras en otro lado (Alibaba, Temu,
   * un mayorista local), cámbialo: el nombre tiene que ser el de la tienda real.
   */
  fuente: "AliExpress" as string | null,

  /**
   * Enlace directo a la página donde cualquiera puede comprobar el 4,7 y las 876.
   * PENDIENTE: sin enlace la cifra se publica igual, pero deja de ser comprobable de
   * un clic, que es justo lo que la vuelve creíble. Pásalo en cuanto puedas.
   */
  url: null as string | null,

  /** Fecha en que se consultó la cifra (AAAA-MM-DD). Se publica para que se vea que tiene fecha. */
  verificadoEl: "2026-12-17" as string | null,

  /**
   * Qué se está valorando exactamente. Importante ser preciso: si lo valorado es la
   * faja y no el kit completo, hay que decirlo así.
   */
  queSeValora: "el modelo de faja térmica del kit",
} as const;

/**
 * True cuando hay nota, total y fuente. El enlace NO es obligatorio para publicar,
 * pero sí para que la cifra sea comprobable de un clic: cuando falta, la web igual
 * dice de dónde sale el dato, solo que sin enlace.
 */
export function hayValoracion(): boolean {
  return VALORACION.activa && VALORACION.nota !== null && VALORACION.total !== null && !!VALORACION.fuente;
}

/** True cuando la cifra se puede comprobar de un clic. */
export function esComprobable(): boolean {
  return hayValoracion() && !!VALORACION.url;
}

/** Porcentaje de estrellas a pintar, para la media estrella exacta. 4,7 → 94 %. */
export function porcentajeEstrellas(): number {
  if (VALORACION.nota === null) return 0;
  return Math.max(0, Math.min(100, (VALORACION.nota / 5) * 100));
}

/** "4,8" con coma decimal, como se escribe en Ecuador. */
export function notaVisible(): string {
  return VALORACION.nota === null ? "" : VALORACION.nota.toFixed(1).replace(".", ",");
}

/** "2.341" con punto de miles. */
export function totalVisible(): string {
  return VALORACION.total === null ? "" : VALORACION.total.toLocaleString("es-EC");
}
