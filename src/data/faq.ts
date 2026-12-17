/**
 * PREGUNTAS FRECUENTES.
 *
 * Están ordenadas por la duda que de verdad frena la compra en Ecuador: primero el
 * miedo a pagar por adelantado, después la entrega, y al final el producto.
 * La respuesta admite HTML sencillo (enlaces, negritas).
 *
 * Las preguntas marcadas con PENDIENTE hay que completarlas con los datos del producto.
 */
import { TIENDA, whatsappVisible } from "../config/tienda.ts";

const wa = whatsappVisible();

export interface Pregunta { p: string; r: string }

export const FAQ: Pregunta[] = [
  {
    p: "¿Tengo que pagar algo por adelantado?",
    r: "No. Pagas <strong>cuando el producto está en tus manos</strong>, en efectivo y al repartidor. No pedimos transferencias, depósitos ni datos de tarjeta.",
  },
  {
    p: "¿Puedo revisar el producto antes de pagar?",
    r: "Sí. Ábrelo delante del repartidor. Si no es lo que pediste o llegó dañado, no lo recibas: se devuelve sin costo para ti.",
  },
  {
    p: "¿Cuánto demora en llegar?",
    r: `El plazo estimado es de <strong>${TIENDA.envio.plazo}</strong> desde que confirmamos el pedido por WhatsApp. Te avisamos el día de entrega.`,
  },
  {
    p: "¿A qué provincias llegan?",
    r:
      TIENDA.envio.sinCobertura.length > 0
        ? `Llegamos a todo ${TIENDA.pais} continental. Por ahora no tenemos contra entrega en ${TIENDA.envio.sinCobertura.join(", ")}; si vives ahí escríbenos y vemos una alternativa.`
        : `Llegamos a las 24 provincias de ${TIENDA.pais}.`,
  },
  {
    p: "¿Cuánto cuesta el envío?",
    r:
      TIENDA.envio.costoCentavos === 0
        ? "El envío es <strong>gratis</strong> dentro de nuestra zona de cobertura."
        : TIENDA.envio.costoCentavos === null
          ? "Te confirmamos el valor del envío por WhatsApp antes de despachar, para que sepas el total exacto."
          : `El envío cuesta $${(TIENDA.envio.costoCentavos / 100).toFixed(2)}.`,
  },
  {
    p: "¿Cómo sé que esto es real y no una estafa?",
    r: `Es una pregunta justa. Por eso no te pedimos dinero por adelantado: pagas solo cuando recibes. Además te atendemos por WhatsApp ${wa ? `al <strong>${wa}</strong>` : ""} con una persona de verdad, ${TIENDA.whatsapp.horario.toLowerCase()}.`,
  },
  {
    p: "No me llegó la confirmación por WhatsApp, ¿qué hago?",
    r: `Revisa que el mensaje se haya enviado en tu chat de WhatsApp (a veces queda escrito pero sin enviar). Si no aparece, escríbenos ${wa ? `al <strong>${wa}</strong>` : `a <a href="mailto:${TIENDA.correo}">${TIENDA.correo}</a>`} con tu número de pedido.`,
  },
  {
    p: "¿Puedo pedir más de una unidad?",
    r: `Sí, en el formulario eliges la cantidad. Para pedidos de más de ${TIENDA.cantidadMaxima} unidades escríbenos directamente y coordinamos.`,
  },
  // PENDIENTE: añadir aquí las preguntas propias del producto.
  // Ejemplos de lo que la gente suele preguntar: cómo se usa, cada cuánto, si tiene
  // contraindicaciones, qué incluye la caja, si trae garantía del fabricante.
];
