/**
 * Respaldo de cada pedido por correo.
 *
 * El pedido viaja por WhatsApp, pero eso depende de UN solo teléfono: si se pierde, los
 * pedidos se pierden con él. Por eso, además, cada pedido se envía al correo de la tienda
 * mediante FormSubmit (formsubmit.co), un servicio gratuito de formularios.
 *
 * Es un respaldo, no un requisito: se manda sin esperar respuesta y cualquier fallo se
 * ignora, así que la clienta nunca se queda bloqueada por esto.
 *
 * ACTIVACIÓN: la primera vez, FormSubmit envía un correo a la dirección configurada con
 * un botón «Activate». Mientras no se pulse, los pedidos no llegan. Hay que hacer un
 * pedido de prueba y confirmarlo antes de abrir anuncios.
 */
import { TIENDA } from "../config/tienda.ts";

export function respaldarPedido(carga: Record<string, string>): void {
  const r = TIENDA.respaldo;
  if (!r.activo || !r.correo) return;
  try {
    void fetch(`https://formsubmit.co/ajax/${r.correo}`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({
        _subject: `Nuevo pedido ${carga["Pedido"] ?? ""} · ${TIENDA.marca}`,
        _template: "table",
        _captcha: "false",
        _honey: "",
        ...carga,
      }),
      // Sigue enviándose aunque la página navegue enseguida a la confirmación.
      keepalive: true,
    }).catch(() => { /* es un respaldo: si falla, el pedido sigue por WhatsApp */ });
  } catch { /* idem */ }
}
