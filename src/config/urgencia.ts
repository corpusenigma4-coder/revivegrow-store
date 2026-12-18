/**
 * URGENCIA — solo con datos REALES.
 *
 * Aquí no hay contadores que se reinicien ni visitantes inventados: cada número que se
 * publica es uno que tú controlas y que tiene que ser verdad el día que se muestra.
 * Inventar escasez o prisa es publicidad engañosa (Ley Orgánica de Defensa del Consumidor).
 */

export const URGENCIA = {
  /**
   * STOCK. El número de kits que de verdad quedan disponibles para despachar.
   *
   * - `disponible: null` oculta el bloque.
   * - `actualizadoEl` es la fecha en que contaste el stock (AAAA-MM-DD, hora de Ecuador).
   * - Pasados `diasValidez` días sin actualizar, el bloque SE OCULTA SOLO en el navegador
   *   del visitante: así un "quedan 9" olvidado nunca se convierte en una mentira.
   *   Para mantenerlo, actualiza el número y la fecha cuando cambie el stock.
   * - Solo se muestra entre 1 y `umbral` kits: con más stock no hay urgencia que decir.
   */
  stock: {
    disponible: 9 as number | null,
    actualizadoEl: "2026-12-17",
    diasValidez: 5,
    umbral: 30,
  },

  /**
   * CORTE DE DESPACHO. Cuenta atrás hasta la hora límite para despachar el mismo día.
   *
   * ES REAL SOLO SI LO CUMPLES: si dices «lo despachamos hoy» a quien pide antes de las
   * 15:00, ese pedido tiene que salir hoy. Cambia la hora y los días a lo que de verdad
   * haces, o pon `activo: false`.
   *
   * `horaCorte` en hora de Ecuador, formato 24 h. `diasDespacho`: 0 = domingo … 6 = sábado.
   */
  despacho: {
    activo: true,
    horaCorte: 15,
    diasDespacho: [1, 2, 3, 4, 5, 6] as readonly number[],
  },
} as const;
