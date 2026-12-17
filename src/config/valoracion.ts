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
  activa: false,

  /** Nota promedio tal como aparece en la fuente, ej. 4.8 */
  nota: null as number | null,
  /** Cuántas valoraciones respaldan esa nota, ej. 2341 */
  total: null as number | null,

  /** Nombre visible de la fuente, ej. "AliExpress". */
  fuente: null as string | null,
  /** Enlace directo a la página donde se puede comprobar. */
  url: null as string | null,
  /** Fecha en que lo verificaste (AAAA-MM-DD). Se muestra para que se note que es un dato con fecha. */
  verificadoEl: null as string | null,

  /**
   * Qué se está valorando exactamente. Importante ser preciso: si lo valorado es la
   * faja y no el kit completo, hay que decirlo así.
   */
  queSeValora: "el modelo de faja térmica del kit",
} as const;

/** True solo cuando hay datos completos y comprobables. */
export function hayValoracion(): boolean {
  return (
    VALORACION.activa &&
    VALORACION.nota !== null &&
    VALORACION.total !== null &&
    !!VALORACION.fuente &&
    !!VALORACION.url
  );
}

/** "4,8" con coma decimal, como se escribe en Ecuador. */
export function notaVisible(): string {
  return VALORACION.nota === null ? "" : VALORACION.nota.toFixed(1).replace(".", ",");
}

/** "2.341" con punto de miles. */
export function totalVisible(): string {
  return VALORACION.total === null ? "" : VALORACION.total.toLocaleString("es-EC");
}
