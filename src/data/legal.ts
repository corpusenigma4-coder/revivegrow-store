/**
 * PÁGINAS LEGALES — borradores en español de Ecuador.
 *
 * Están redactadas para una tienda con pago contra entrega y se apoyan en la Ley Orgánica
 * de Defensa del Consumidor. Los datos que todavía no existen (razón social, RUC, dirección)
 * se muestran marcados como «por confirmar» en vez de inventarse.
 *
 * AVISO: son borradores, no asesoría legal. Antes de vender en volumen conviene que
 * alguien con criterio legal los revise.
 */
import { TIENDA, whatsappVisible } from "../config/tienda.ts";

/** Devuelve el dato, o una marca visible de «por confirmar» si todavía no está. */
function dato(valor: string | null | undefined, descripcion: string): string {
  if (valor) return escapar(valor);
  return `<span class="por-confirmar">por confirmar: ${escapar(descripcion)}</span>`;
}

function escapar(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

export interface Bloque {
  tipo: "p" | "ul";
  /** HTML controlado por nosotros (no entra nada escrito por el visitante). */
  html?: string;
  puntos?: string[];
}

export interface SeccionLegal {
  titulo: string;
  bloques: Bloque[];
}

export interface PaginaLegal {
  slug: string;
  titulo: string;
  resumen: string;
  secciones: SeccionLegal[];
}

const vendedor = dato(TIENDA.legal.razonSocial, "nombre o razón social del vendedor");
const ruc = dato(TIENDA.legal.ruc, "RUC o cédula");
const direccion = dato(TIENDA.legal.direccion, "dirección del vendedor");
const wa = whatsappVisible();
const contacto = wa
  ? `WhatsApp ${escapar(wa)} o el correo <a href="mailto:${TIENDA.correo}">${TIENDA.correo}</a>`
  : `el correo <a href="mailto:${TIENDA.correo}">${TIENDA.correo}</a>`;

const costoEnvioTexto =
  TIENDA.envio.costoCentavos === 0
    ? "El envío es gratuito dentro de nuestra zona de cobertura."
    : TIENDA.envio.costoCentavos === null
      ? '<span class="por-confirmar">por confirmar: costo del envío</span>'
      : `El envío cuesta $${(TIENDA.envio.costoCentavos / 100).toFixed(2)}.`;

const fleteDevolucion =
  TIENDA.devoluciones.fleteLoPaga === "nosotros"
    ? "El costo del transporte de la devolución lo asumimos nosotros."
    : TIENDA.devoluciones.fleteLoPaga === "cliente"
      ? "El costo del transporte de la devolución corre por cuenta del cliente."
      : '<span class="por-confirmar">por confirmar: quién paga el flete de la devolución</span>';

export const PAGINAS_LEGALES: PaginaLegal[] = [
  {
    slug: "envios",
    titulo: "Envíos y entregas",
    resumen: `Cómo y cuándo llega tu pedido, y cómo funciona el pago contra entrega en ${TIENDA.pais}.`,
    secciones: [
      {
        titulo: "Cobertura",
        bloques: [
          { tipo: "p", html: `Entregamos en ${escapar(TIENDA.pais)} continental con pago contra entrega.` },
          TIENDA.envio.sinCobertura.length > 0
            ? {
                tipo: "p",
                html: `Por ahora <strong>no</strong> tenemos pago contra entrega en: ${TIENDA.envio.sinCobertura
                  .map(escapar)
                  .join(", ")}. Si vives ahí, escríbenos por ${contacto} y buscamos una alternativa.`,
              }
            : { tipo: "p", html: "Cubrimos todas las provincias del país." },
        ],
      },
      {
        titulo: "Plazos",
        bloques: [
          {
            tipo: "p",
            html: `El plazo estimado es de <strong>${escapar(TIENDA.envio.plazo)}</strong> contados desde que confirmamos el pedido por WhatsApp, no desde que llenas el formulario.`,
          },
          {
            tipo: "p",
            html: "Los plazos son estimados. Feriados, lluvias fuertes, cierres de vías o direcciones incompletas pueden retrasar una entrega; si eso pasa te avisamos por WhatsApp.",
          },
        ],
      },
      {
        titulo: "Costo del envío",
        bloques: [{ tipo: "p", html: costoEnvioTexto }],
      },
      {
        titulo: "Cómo se paga",
        bloques: [
          {
            tipo: "p",
            html: "Pagas <strong>al recibir</strong>, en efectivo y directamente al repartidor. No pedimos transferencias ni datos de tarjeta antes de la entrega.",
          },
          {
            tipo: "p",
            html: "Te recomendamos tener el valor exacto: el repartidor no siempre lleva cambio.",
          },
        ],
      },
      {
        titulo: "Si no estás cuando llegamos",
        bloques: [
          {
            tipo: "ul",
            puntos: [
              "Intentamos la entrega una segunda vez, coordinando el día por WhatsApp.",
              "Puedes autorizar que el pedido lo reciba otra persona en la misma dirección.",
              "Si tras el segundo intento no logramos entregar, el pedido se anula sin costo para ti.",
            ],
          },
        ],
      },
    ],
  },

  {
    slug: "devoluciones",
    titulo: "Cambios y devoluciones",
    resumen: "Qué hacer si el producto llegó mal, no es lo que esperabas o cambiaste de opinión.",
    secciones: [
      {
        titulo: "Revísalo delante del repartidor",
        bloques: [
          {
            tipo: "p",
            html: "Como pagas contra entrega, tienes la ventaja de poder <strong>abrir y revisar el paquete antes de pagar</strong>. Si lo que ves no corresponde a lo que pediste, no lo recibas y no pagues: el pedido se devuelve sin costo para ti.",
          },
        ],
      },
      {
        titulo: "Producto defectuoso o equivocado",
        bloques: [
          {
            tipo: "p",
            html: `Si ya pagaste y el producto llegó dañado, incompleto o distinto al que pediste, escríbenos por ${contacto} dentro de los <strong>${TIENDA.devoluciones.dias} días</strong> siguientes a la entrega, con fotos y el número de pedido.`,
          },
          {
            tipo: "p",
            html: "En ese caso lo cambiamos o te devolvemos el dinero, a tu elección, y el transporte corre por nuestra cuenta. Es tu derecho como consumidor, no una cortesía.",
          },
        ],
      },
      {
        titulo: "Cambiaste de opinión",
        bloques: [
          {
            tipo: "p",
            html: `Si simplemente ya no lo quieres, puedes devolverlo dentro de <strong>${TIENDA.devoluciones.dias} días</strong> siempre que esté sin usar, completo y en su empaque original.`,
          },
          { tipo: "p", html: fleteDevolucion },
          {
            tipo: "p",
            html: "Por higiene y seguridad, los productos de uso personal que ya fueron abiertos no se pueden devolver por cambio de opinión, salvo que presenten un defecto.",
          },
        ],
      },
      {
        titulo: "Cómo pedir la devolución",
        bloques: [
          {
            tipo: "ul",
            puntos: [
              "Escríbenos con tu número de pedido (empieza con RG-).",
              "Cuéntanos qué pasó y adjunta fotos si el producto llegó mal.",
              "Te respondemos con las instrucciones y la dirección de devolución.",
              "Una vez recibido y revisado el producto, procesamos el cambio o la devolución del dinero.",
            ],
          },
          { tipo: "p", html: `Dirección para devoluciones: ${direccion}` },
        ],
      },
    ],
  },

  {
    slug: "terminos",
    titulo: "Términos y condiciones",
    resumen: "Las reglas de la compra, en español claro.",
    secciones: [
      {
        titulo: "Quién vende",
        bloques: [
          {
            tipo: "p",
            html: `Esta tienda opera bajo el nombre comercial <strong>${escapar(TIENDA.legal.nombreComercial)}</strong>, en el sitio ${escapar(TIENDA.url)}.`,
          },
          { tipo: "p", html: `Vendedor: ${vendedor}` },
          { tipo: "p", html: `RUC / cédula: ${ruc}` },
          { tipo: "p", html: `Dirección: ${direccion}` },
          { tipo: "p", html: `Contacto: ${contacto}` },
        ],
      },
      {
        titulo: "Cómo se forma el pedido",
        bloques: [
          {
            tipo: "p",
            html: "Al llenar el formulario envías una <strong>solicitud</strong> de pedido, no una compra cerrada. La compra queda confirmada cuando te contactamos por WhatsApp y acordamos la entrega.",
          },
          {
            tipo: "p",
            html: "Podemos no aceptar un pedido si la dirección está fuera de cobertura, si los datos están incompletos o si no logramos contactarte. En ese caso no se te cobra nada, porque el pago ocurre solo contra entrega.",
          },
        ],
      },
      {
        titulo: "Precios y pago",
        bloques: [
          {
            tipo: "p",
            html: "Los precios están en dólares de Estados Unidos (USD) e incluyen los impuestos que correspondan. El valor que confirmamos por WhatsApp es el que pagas al recibir.",
          },
          { tipo: "p", html: "El pago es en efectivo, al repartidor, en el momento de la entrega." },
        ],
      },
      {
        titulo: "Lo que el producto sí y no promete",
        bloques: [
          {
            tipo: "p",
            html: "Describimos el producto con la información que nos da el fabricante. Las fotos son referenciales y pueden variar ligeramente en color o presentación.",
          },
          {
            tipo: "p",
            html: "Nada de lo publicado en esta tienda es consejo médico ni sustituye la opinión de un profesional de la salud. Si tienes una condición médica, estás embarazada o tomas medicación, consulta antes de usar el producto.",
          },
        ],
      },
      {
        titulo: "Tus derechos",
        bloques: [
          {
            tipo: "p",
            html: "Como consumidor en Ecuador te amparan la Ley Orgánica de Defensa del Consumidor y su reglamento. Nada de lo escrito aquí limita esos derechos; si algo en este texto los contradijera, prevalece la ley.",
          },
        ],
      },
      {
        titulo: "Cambios en estos términos",
        bloques: [
          {
            tipo: "p",
            html: "Podemos actualizar estos términos. La versión que se aplica a tu compra es la que estaba publicada el día en que hiciste el pedido.",
          },
        ],
      },
    ],
  },

  {
    slug: "privacidad",
    titulo: "Política de privacidad",
    resumen: "Qué datos pedimos, para qué los usamos y qué puedes exigirnos.",
    secciones: [
      {
        titulo: "Qué datos recogemos",
        bloques: [
          {
            tipo: "ul",
            puntos: [
              "Nombre y apellido.",
              "Número de celular.",
              "Provincia, ciudad, dirección y referencia de entrega.",
              "El detalle de tu pedido.",
            ],
          },
          {
            tipo: "p",
            html: "No pedimos cédula, ni datos bancarios, ni números de tarjeta. No los necesitamos: el pago es contra entrega.",
          },
        ],
      },
      {
        titulo: "Dónde van tus datos",
        bloques: [
          {
            tipo: "p",
            html: "Esta web es un sitio estático y no tiene base de datos propia. Cuando pulsas «Pedir por WhatsApp», tu pedido (nombre, celular, dirección y detalle) se envía a dos lugares: al mensaje que tú mandas a nuestro WhatsApp y, como respaldo, a nuestro correo mediante el servicio de formularios FormSubmit (formsubmit.co). Así no perdemos tu pedido si falla un teléfono.",
          },
          {
            tipo: "p",
            html: "Eso significa que tu pedido pasa por WhatsApp (Meta Platforms) y por FormSubmit, cada uno con sus propias condiciones y servidores fuera de Ecuador. Compartimos con el servicio de mensajería (courier) únicamente lo indispensable para entregarte el pedido: nombre, celular y dirección.",
          },
        ],
      },
      {
        titulo: "Para qué los usamos",
        bloques: [
          {
            tipo: "ul",
            puntos: [
              "Confirmar el pedido y coordinar la entrega.",
              "Atender consultas, cambios y devoluciones.",
              "Cumplir obligaciones legales y tributarias cuando correspondan.",
            ],
          },
          { tipo: "p", html: "No vendemos tus datos ni te inscribimos en listas de publicidad sin que lo pidas." },
        ],
      },
      {
        titulo: "Cuánto tiempo los guardamos",
        bloques: [
          {
            tipo: "p",
            html: "El historial del pedido permanece en el chat de WhatsApp y en nuestro correo mientras sea necesario para la garantía y para cumplir la ley. Puedes pedirnos que borremos la conversación y el correo cuando ya no haya un pedido abierto.",
          },
        ],
      },
      {
        titulo: "Tus derechos",
        bloques: [
          {
            tipo: "p",
            html: `La Ley Orgánica de Protección de Datos Personales te da derecho a acceder, rectificar, eliminar y oponerte al tratamiento de tus datos. Para ejercerlos escríbenos por ${contacto}.`,
          },
        ],
      },
      {
        titulo: "Cookies",
        bloques: [
          TIENDA.metaPixelId
            ? {
                tipo: "p",
                html: "Usamos el Píxel de Meta para medir el resultado de nuestra publicidad. Solo se carga si pulsas «Aceptar» en la barra de cookies, y puedes cambiar de opinión cuando quieras desde «Preferencias de cookies», al pie de la página.",
              }
            : {
                tipo: "p",
                html: "Hoy esta tienda no usa cookies de publicidad ni de análisis. Solo guardamos en tu navegador lo mínimo para que el formulario funcione.",
              },
        ],
      },
    ],
  },
];

export function paginaLegal(slug: string): PaginaLegal | undefined {
  return PAGINAS_LEGALES.find((p) => p.slug === slug);
}
