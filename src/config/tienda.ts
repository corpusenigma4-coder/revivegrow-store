/**
 * CONFIGURACIÓN DE LA TIENDA — el único sitio donde se tocan los datos del negocio.
 *
 * Marca, WhatsApp, cobertura de envío y datos legales. Lo que todavía no está confirmado
 * se deja en `null`: la web nunca inventa un dato, lo marca como «por confirmar».
 * `npm run pendientes` lista todo lo que falta antes de abrir ventas.
 */

/** Forma de la configuración de envío, para que la lógica y las pruebas compartan tipo. */
export interface ConfigEnvio {
  /** 0 = gratis · null = todavía por confirmar. */
  costoCentavos: number | null;
  /** Excepciones al costo general, por nombre de provincia. */
  porProvincia: Record<string, number>;
  /** Provincias sin pago contra entrega. */
  sinCobertura: readonly string[];
  /** Días hábiles estimados de entrega. */
  dias: { min: number; max: number };
  /** Texto corto del plazo. */
  plazo: string;
}

export const TIENDA = {
  marca: "REVIVEGROW",
  url: "https://revivegrow.store",
  idioma: "es-EC",
  moneda: "USD",
  pais: "Ecuador",

  /** Correo de atención al cliente. */
  correo: "corpusenigma4@gmail.com",

  /**
   * WHATSAPP — a dónde llegan los pedidos.
   * `numero`: formato internacional sin «+» ni espacios (Ecuador = 593 + celular sin el 0).
   * Ej.: el celular 0991234567 se escribe aquí como "593991234567".
   * Mientras sea `null`, el formulario avisa que los pedidos aún no se reciben.
   */
  whatsapp: {
    // Sin número, el formulario queda cerrado y no se publica ningún WhatsApp.
    numero: null as string | null,
    /** Cómo se muestra en la web. Si es null se calcula desde `numero`. */
    visible: null as string | null,
    /** Horario de atención que se muestra junto al botón. */
    horario: "Lunes a sábado, 9:00 a 19:00",
  },

  /**
   * ENVÍO — contra entrega.
   * `costoCentavos`: 0 = envío gratis · null = todavía por confirmar.
   * `porProvincia`: excepciones al costo general.
   * `sinCobertura`: provincias donde NO hay pago contra entrega; el formulario las rechaza.
   */
  envio: {
    costoCentavos: 0 as number | null,
    porProvincia: {} as Record<string, number>,
    sinCobertura: ["Galápagos"] as string[],
    /** Días hábiles estimados de entrega. */
    dias: { min: 1, max: 3 },
    /** Texto corto del plazo, para el mensaje de WhatsApp. */
    plazo: "1 a 3 días hábiles",
  },

  /** Identidad del vendedor, para las páginas legales. */
  legal: {
    nombreComercial: "REVIVEGROW",
    /** Nombre o razón social de quien vende. */
    razonSocial: null as string | null,
    /** RUC o cédula del vendedor. */
    ruc: null as string | null,
    /** Dirección para correspondencia y devoluciones. */
    direccion: null as string | null,
    /** Ciudad desde donde se despacha. */
    ciudad: null as string | null,
  },

  devoluciones: {
    /** Días para solicitar cambio o devolución. */
    dias: 7,
    /** Quién paga el flete de la devolución por arrepentimiento. */
    fleteLoPaga: null as "cliente" | "nosotros" | null,
  },

  /** Píxel de Meta. Carga solo después de que el visitante acepte las cookies. */
  metaPixelId: null as string | null,

  /**
   * RESPALDO POR CORREO. Cada pedido, además de ir por WhatsApp, llega a este correo, para
   * que perder el teléfono no signifique perder los pedidos. Ver src/scripts/respaldo.ts.
   * Hay que activarlo una vez desde el correo que envía FormSubmit.
   */
  respaldo: {
    activo: true,
    correo: "corpusenigma4@gmail.com",
  },

  /** Máximo de unidades por pedido. */
  cantidadMaxima: 6,
} as const;

/** Número de WhatsApp listo para un enlace wa.me, o null si aún no está configurado. */
export function whatsappNumero(): string | null {
  const n = TIENDA.whatsapp.numero;
  if (!n) return null;
  const limpio = n.replace(/\D/g, "");
  return /^593\d{9}$/.test(limpio) ? limpio : null;
}

/** "+593 99 123 4567" para mostrar en pantalla. */
export function whatsappVisible(): string | null {
  if (TIENDA.whatsapp.visible) return TIENDA.whatsapp.visible;
  const n = whatsappNumero();
  if (!n) return null;
  return `+593 ${n.slice(3, 5)} ${n.slice(5, 8)} ${n.slice(8)}`;
}

/** True cuando la tienda ya puede recibir pedidos. */
export function recibePedidos(): boolean {
  return whatsappNumero() !== null;
}
