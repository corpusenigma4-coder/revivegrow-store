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
  {
    p: "¿La faja necesita estar enchufada a la pared?",
    r: "No. El kit <strong>incluye el power bank y el cable</strong>: la conectas a la batería y la usas donde estés, sin depender de un tomacorriente.",
  },
  {
    p: "¿Cuánto dura el calor de los parches?",
    r: "Según el fabricante, <strong>hasta 12 horas</strong> por parche. Se activan solos con el aire al abrir el sobre y se pegan a la ropa interior, no a la piel.",
  },
  {
    p: "¿Cuántos parches vienen?",
    r: "Un <strong>pack de 15 parches</strong> térmicos menstruales, dentro del estuche.",
  },
  {
    p: "¿Se nota la faja debajo de la ropa?",
    r: "Es delgada y se ajusta con velcro a la cintura, así que se disimula bien bajo un suéter o una blusa holgada. Debajo de ropa muy ceñida sí se marca.",
  },
  {
    p: "¿Se puede lavar?",
    r: "La faja lleva electrónica, así que <strong>no se sumerge en agua</strong>. Desconéctala del power bank y límpiala con un paño húmedo, siguiendo lo que indique el empaque.",
  },
  {
    p: "¿Esto reemplaza al médico o a la pastilla?",
    r: "No. El calor local ayuda a <strong>aliviar la molestia</strong>, nada más: no es un tratamiento médico ni cura nada. Si tus cólicos son muy fuertes, te incapacitan o cambiaron de un mes a otro, consulta con tu médico. Si estás embarazada, tienes alguna condición en la piel o problemas de sensibilidad, pregunta antes de usar calor.",
  },
];
