/**
 * Comportamiento del formulario de pedido en el navegador.
 *
 * No se envía nada a ningún servidor: se valida, se arma el mensaje y se abre WhatsApp.
 * El pedido queda guardado en sessionStorage para que la página de confirmación pueda
 * volver a ofrecer el envío si el cliente no llegó a mandarlo.
 */
import { paquetes } from "../config/producto";
import {
  validarPedido, paquetePorId, totalPedido, textoEnvio, textoTotal, formatoUSD,
  numeroPedido, mensajePedido, enlaceWhatsapp, entregaEstimada, cargaRespaldo, type Campo,
} from "../lib/pedido";
import { ruta } from "../lib/ruta";
import { medir } from "./seguimiento";
import { respaldarPedido } from "./respaldo";

/** Clave donde viaja el pedido hasta la página de confirmación. */
export const CLAVE_PEDIDO = "rg-pedido-v1";

export interface PedidoGuardado {
  numero: string;
  mensaje: string;
  enlace: string | null;
  total: string;
  creadoEl: number;
  /** Nombre de pila, para saludarla por su nombre en la confirmación. */
  nombre: string;
  /** Rango de entrega ya en texto, ej. "entre el viernes 18 y el martes 22 de diciembre". */
  entrega: string;
  /** Qué llevó, ej. "2 unidades". */
  cantidad: string;
}

function bytesAleatorios(n: number): Uint8Array {
  const b = new Uint8Array(n);
  if (globalThis.crypto?.getRandomValues) globalThis.crypto.getRandomValues(b);
  else for (let i = 0; i < n; i++) b[i] = Math.floor(Math.random() * 256);
  return b;
}

export function guardarPedido(p: PedidoGuardado) {
  try { sessionStorage.setItem(CLAVE_PEDIDO, JSON.stringify(p)); } catch { /* modo privado: seguimos igual */ }
}

export function leerPedido(): PedidoGuardado | null {
  try {
    const crudo = sessionStorage.getItem(CLAVE_PEDIDO);
    if (!crudo) return null;
    const p = JSON.parse(crudo) as PedidoGuardado;
    return p && typeof p.numero === "string" ? p : null;
  } catch { return null; }
}

export function iniciarFormularioPedido() {
  const form = document.querySelector<HTMLFormElement>("[data-form-pedido]");
  if (!form) return;

  const lista = paquetes();
  const fallo = form.querySelector<HTMLElement>("[data-fallo]");
  const boton = form.querySelector<HTMLButtonElement>("[data-enviar]");

  const verError = (campo: Campo, texto: string | null) => {
    const p = form.querySelector<HTMLElement>(`[data-error="${campo}"]`);
    if (p) p.textContent = texto ?? "";
    const control = form.elements.namedItem(campo);
    const el = control instanceof RadioNodeList ? control[0] : control;
    if (el instanceof HTMLElement && !(el instanceof HTMLInputElement && el.type === "checkbox")) {
      if (texto) el.setAttribute("aria-invalid", "true");
      else el.removeAttribute("aria-invalid");
    }
  };

  const valores = () => {
    const d = new FormData(form);
    return {
      nombre: d.get("nombre"),
      celular: d.get("celular"),
      provincia: d.get("provincia"),
      ciudad: d.get("ciudad"),
      direccion: d.get("direccion"),
      referencia: d.get("referencia"),
      paquete: d.get("paquete") ?? lista[0]?.id ?? "",
      acepta: d.get("acepta"),
    };
  };

  /* ------------------------------------------------ resumen en vivo */
  const pintarResumen = () => {
    const v = valores();
    const paquete = paquetePorId(String(v.paquete), lista) ?? lista[0];
    const provincia = v.provincia ? String(v.provincia) : null;
    const poner = (sel: string, texto: string) => {
      const el = form.querySelector<HTMLElement>(sel);
      if (el) el.textContent = texto;
    };
    if (!paquete) {
      poner("[data-resumen-producto]", "—");
      poner("[data-resumen-precio]", "Por confirmar");
      poner("[data-resumen-envio]", "Por confirmar");
      poner("[data-resumen-total]", "Por confirmar");
      return;
    }
    const t = totalPedido(paquete, provincia);
    poner("[data-resumen-producto]", paquete.nombre);
    poner("[data-resumen-precio]", formatoUSD(paquete.precioCentavos));
    poner("[data-resumen-envio]", textoEnvio(t.envio));
    poner("[data-resumen-total]", textoTotal(t));
  };

  form.addEventListener("change", (e) => {
    const t = e.target as HTMLElement;
    if (t instanceof HTMLInputElement && t.name === "paquete") pintarResumen();
    if (t instanceof HTMLSelectElement && t.name === "provincia") { pintarResumen(); verError("provincia", null); }
  });
  // Al corregir un campo se borra su mensaje de error, sin esperar al siguiente envío.
  form.addEventListener("input", (e) => {
    const t = e.target as HTMLInputElement;
    if (t?.name) verError(t.name as Campo, null);
  });
  pintarResumen();

  let yaEmpezo = false;
  form.addEventListener("focusin", () => {
    if (yaEmpezo) return;
    yaEmpezo = true;
    medir("InitiateCheckout");
  }, { once: false });

  /* -------------------------------------------------------- enviar */
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (boton?.disabled) return;
    if (fallo) fallo.hidden = true;

    const r = validarPedido(valores(), lista);
    (["nombre", "celular", "provincia", "ciudad", "direccion", "referencia", "paquete", "acepta"] as Campo[])
      .forEach((c) => verError(c, r.errores[c] ?? null));

    if (!r.ok || !r.paquete) {
      const primero = form.querySelector<HTMLElement>('[aria-invalid="true"]')
        ?? form.querySelector<HTMLElement>("[data-error]:not(:empty)");
      primero?.scrollIntoView({ block: "center", behavior: "smooth" });
      if (primero instanceof HTMLInputElement || primero instanceof HTMLSelectElement) primero.focus({ preventScroll: true });
      return;
    }

    const ahora = new Date();
    const numero = numeroPedido(ahora, bytesAleatorios);
    const mensaje = mensajePedido({ numero, fecha: ahora, datos: r.datos, paquete: r.paquete });
    const enlace = enlaceWhatsapp(mensaje);
    const total = textoTotal(totalPedido(r.paquete, r.datos.provincia));

    guardarPedido({
      numero, mensaje, enlace, total,
      creadoEl: ahora.getTime(),
      nombre: r.datos.nombre.split(" ")[0],
      entrega: entregaEstimada(ahora),
      cantidad: r.paquete.nombre,
    });
    medir("Lead", { numero_pedido: numero });

    // Respaldo por correo: el pedido queda guardado aunque el WhatsApp falle, se pierda
    // el teléfono o la clienta cierre WhatsApp sin enviar el mensaje.
    respaldarPedido(cargaRespaldo({ numero, fecha: ahora, datos: r.datos, paquete: r.paquete }));

    if (!enlace) {
      if (fallo) {
        fallo.textContent = "La tienda todavía no tiene configurado su WhatsApp, así que el pedido no se puede enviar. Inténtalo más tarde.";
        fallo.hidden = false;
      }
      return;
    }

    // WhatsApp en una pestaña nueva y la confirmación en esta. Si el navegador bloquea la
    // pestaña, la página de confirmación vuelve a ofrecer el botón con el mismo mensaje.
    try { window.open(enlace, "_blank", "noopener"); } catch { /* lo retoma la confirmación */ }
    window.location.href = `${ruta("/pedido-recibido/")}?n=${encodeURIComponent(numero)}`;
  });
}
