/**
 * Consentimiento de cookies + Píxel de Meta.
 *
 * El píxel solo se carga después de que el visitante pulse «Aceptar»: hasta entonces
 * no se envía nada a Meta. Si TIENDA.metaPixelId está en null, no se carga nunca
 * y la barra de cookies ni aparece.
 */
import { TIENDA } from "../config/tienda.ts";

export type Consentimiento = "aceptado" | "rechazado";
const CLAVE = "rg-cookies-v1";

type Fbq = ((...args: unknown[]) => void) & {
  callMethod?: (...a: unknown[]) => void;
  queue?: unknown[];
  loaded?: boolean;
  version?: string;
  push?: unknown;
};
declare global { interface Window { fbq?: Fbq; _fbq?: Fbq } }

export function consentimiento(): Consentimiento | null {
  try {
    const v = localStorage.getItem(CLAVE);
    return v === "aceptado" || v === "rechazado" ? v : null;
  } catch { return null; }
}

function guardar(v: Consentimiento) {
  try { localStorage.setItem(CLAVE, v); } catch { /* modo privado: la elección dura esta página */ }
}

let enEspera: Array<[string, Record<string, unknown> | undefined]> = [];
let cargado = false;

function cargarPixel() {
  if (cargado || !TIENDA.metaPixelId) return;
  cargado = true;
  const w = window;
  if (!w.fbq) {
    const n: Fbq = function (...args: unknown[]) {
      n.callMethod ? n.callMethod(...args) : n.queue!.push(args);
    } as Fbq;
    w.fbq = n;
    if (!w._fbq) w._fbq = n;
    n.push = n; n.loaded = true; n.version = "2.0"; n.queue = [];
    const s = document.createElement("script");
    s.async = true;
    s.src = "https://connect.facebook.net/es_LA/fbevents.js";
    document.head.appendChild(s);
  }
  w.fbq!("init", TIENDA.metaPixelId);
  w.fbq!("track", "PageView");
  enEspera.forEach(([e, p]) => w.fbq!("track", e, p));
  enEspera = [];
}

/** Envía un evento estándar si hay consentimiento; si no, lo guarda hasta que el visitante decida. */
export function medir(evento: string, parametros?: Record<string, unknown>) {
  if (!TIENDA.metaPixelId) return;
  const c = consentimiento();
  if (c === "aceptado" && cargado) window.fbq?.("track", evento, parametros);
  else if (c !== "rechazado") enEspera.push([evento, parametros]);
}

function mostrarBarra(mostrar: boolean) {
  const barra = document.getElementById("cookies");
  if (barra) barra.hidden = !mostrar;
}

export function iniciarCookies() {
  // Sin píxel configurado no hay cookies que consentir: la barra no molesta a nadie.
  if (!TIENDA.metaPixelId) return;

  const c = consentimiento();
  if (c === "aceptado") cargarPixel();
  else if (c === null) mostrarBarra(true);

  document.getElementById("cookies-aceptar")?.addEventListener("click", () => {
    guardar("aceptado"); mostrarBarra(false); cargarPixel();
  });
  document.getElementById("cookies-rechazar")?.addEventListener("click", () => {
    guardar("rechazado"); mostrarBarra(false); enEspera = [];
  });
  document.querySelectorAll("[data-cookies-ajustes]").forEach((b) =>
    b.addEventListener("click", () => {
      mostrarBarra(true);
      document.getElementById("cookies-aceptar")?.focus();
    }),
  );
}
