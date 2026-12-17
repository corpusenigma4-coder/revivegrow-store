/**
 * RESEÑAS DE CLIENTAS.
 *
 * ────────────────────────────────────────────────────────────────────────────
 * LA LISTA ARRANCA VACÍA A PROPÓSITO. Aquí solo van opiniones REALES de gente
 * que compró y recibió el kit. Mientras esté vacía, la sección de reseñas y las
 * estrellas de la portada no se muestran.
 *
 * Inventar reseñas es publicidad engañosa (Ley Orgánica de Defensa del Consumidor,
 * arts. 6 y 7) y, en la práctica, es la forma más rápida de quemar la tienda: la
 * compradora ecuatoriana abre el WhatsApp, pregunta y compara antes de pedir, y
 * cuando huele reseñas falsas no vuelve ni te recomienda.
 *
 * ── CÓMO CONSEGUIR LAS PRIMERAS, RÁPIDO ──────────────────────────────────────
 * Dos o tres días después de cada entrega, escribe a la clienta por WhatsApp:
 *
 *   «Hola [nombre], ¿cómo te fue con el kit? Si te sirvió, ¿me regalas una frase
 *    corta para poner en la página? Con tu nombre y tu ciudad nomás, sin apellido.»
 *
 * Con cinco entregas tienes tres reseñas reales. Pégala aquí tal como te la escribió,
 * sin maquillarla: las reseñas reales se notan justamente porque no son perfectas.
 * ────────────────────────────────────────────────────────────────────────────
 */

export interface Resena {
  /** Nombre como lo autorizó la persona, ej. "María C." */
  nombre: string;
  /** Ciudad o provincia. */
  lugar: string;
  /** De 1 a 5. */
  estrellas: number;
  /** El texto tal como lo escribió la clienta. */
  texto: string;
  /** Fecha en formato AAAA-MM-DD. */
  fecha: string;
  /** true solo si consta que el pedido existió (tienes el número RG-). */
  compraVerificada: boolean;
  /** Número de pedido, para poder auditarla después. No se publica. */
  pedido?: string;
}

/*
  EJEMPLO DEL FORMATO — copia este bloque, pégalo dentro de RESENAS y rellénalo:

  {
    nombre: "María C.",
    lugar: "Guayaquil",
    estrellas: 5,
    texto: "Llegó en dos días y pagué al repartidor, tal cual decía la página.",
    fecha: "2026-12-20",
    compraVerificada: true,
    pedido: "RG-261218-7KQ2M",
  },
*/
export const RESENAS: Resena[] = [];

/** Promedio y total. null cuando no hay reseñas: la web entonces no muestra nada. */
export function resumenResenas() {
  if (RESENAS.length === 0) return null;
  const suma = RESENAS.reduce((t, r) => t + r.estrellas, 0);
  return {
    promedio: suma / RESENAS.length,
    total: RESENAS.length,
    verificadas: RESENAS.filter((r) => r.compraVerificada).length,
  };
}

/** Cuántas reseñas hay de cada puntuación, para las barras: [5★, 4★, 3★, 2★, 1★]. */
export function desgloseResenas(): { estrellas: number; cantidad: number; porcentaje: number }[] {
  const total = RESENAS.length;
  if (total === 0) return [];
  return [5, 4, 3, 2, 1].map((e) => {
    const cantidad = RESENAS.filter((r) => Math.round(r.estrellas) === e).length;
    return { estrellas: e, cantidad, porcentaje: Math.round((cantidad / total) * 100) };
  });
}
