/**
 * RESEÑAS DE CLIENTES.
 *
 * La lista arranca vacía a propósito: aquí solo van opiniones REALES de gente que
 * compró. Mientras esté vacía, la sección de reseñas no se muestra en la web.
 *
 * Inventar reseñas no solo es publicidad engañosa (Ley Orgánica de Defensa del
 * Consumidor): también es la forma más rápida de perder la confianza del comprador
 * ecuatoriano, que compara la tienda con el WhatsApp real antes de pedir.
 *
 * Para añadir una: copia el bloque de ejemplo del comentario de abajo.
 */

export interface Resena {
  /** Nombre como lo autorizó la persona, ej. "María C.". */
  nombre: string;
  /** Ciudad o provincia. */
  lugar: string;
  /** De 1 a 5. */
  estrellas: number;
  texto: string;
  /** Fecha en formato AAAA-MM-DD. */
  fecha: string;
  /** true solo si consta que el pedido existió. */
  compraVerificada: boolean;
}

/*
  Ejemplo del formato:

  {
    nombre: "María C.",
    lugar: "Guayaquil",
    estrellas: 5,
    texto: "Lo recibí en dos días y pagué al repartidor, tal cual decía la página.",
    fecha: "2026-12-15",
    compraVerificada: true,
  },
*/
export const RESENAS: Resena[] = [];

/** Promedio y total. null cuando todavía no hay reseñas: la web no muestra nada. */
export function resumenResenas() {
  if (RESENAS.length === 0) return null;
  const suma = RESENAS.reduce((t, r) => t + r.estrellas, 0);
  return { promedio: suma / RESENAS.length, total: RESENAS.length };
}
