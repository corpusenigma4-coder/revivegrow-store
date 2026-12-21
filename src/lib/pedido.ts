/**
 * LÓGICA DEL PEDIDO — sin dependencias, para que la usen igual el navegador y las pruebas.
 * Todos los importes van en centavos de dólar.
 */
import { TIENDA, whatsappNumero, type ConfigEnvio } from "../config/tienda.ts";
import { PRODUCTO, paquetes, lineaProducto, type Paquete } from "../config/producto.ts";
import { PROVINCIAS } from "./provincias.ts";

export type { Paquete };

/* ------------------------------------------------------------------ dinero */

/** 2990 → "$29,90" · 123456 → "$1.234,56" (formato de Ecuador). */
export function formatoUSD(centavos: number): string {
  const negativo = centavos < 0;
  const abs = Math.abs(Math.round(centavos));
  const enteros = Math.floor(abs / 100)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  const decimales = (abs % 100).toString().padStart(2, "0");
  return `${negativo ? "-" : ""}$${enteros},${decimales}`;
}

export function paquetePorId(id: string, lista: Paquete[] = paquetes()): Paquete | undefined {
  return lista.find((p) => p.id === id);
}

/** Ahorro real de un paquete frente a comprar esas mismas unidades sueltas. */
export function ahorroPaquete(p: Paquete, lista: Paquete[] = paquetes()) {
  const unitario = lista.find((x) => x.unidades === 1);
  if (!unitario || p.unidades <= 1) return null;
  const porSeparado = unitario.precioCentavos * p.unidades;
  const ahorro = porSeparado - p.precioCentavos;
  if (ahorro <= 0) return null;
  return {
    porSeparadoCentavos: porSeparado,
    ahorroCentavos: ahorro,
    porcentaje: Math.round((ahorro / porSeparado) * 100),
  };
}

/* ------------------------------------------------------------------ envío */

export type Envio =
  | { estado: "definido"; centavos: number }
  | { estado: "por-confirmar" }
  | { estado: "sin-cobertura" };

export function costoEnvio(provincia?: string | null, envio: ConfigEnvio = TIENDA.envio): Envio {
  if (provincia && envio.sinCobertura.includes(provincia)) return { estado: "sin-cobertura" };
  if (provincia && provincia in envio.porProvincia) return { estado: "definido", centavos: envio.porProvincia[provincia] };
  if (envio.costoCentavos === null) return { estado: "por-confirmar" };
  return { estado: "definido", centavos: envio.costoCentavos };
}

export function totalPedido(p: Paquete, provincia?: string | null, envio: ConfigEnvio = TIENDA.envio) {
  const e = costoEnvio(provincia, envio);
  return {
    precioCentavos: p.precioCentavos,
    envio: e,
    totalCentavos: e.estado === "definido" ? p.precioCentavos + e.centavos : null,
  };
}

export function textoEnvio(e: Envio): string {
  if (e.estado === "definido") return e.centavos === 0 ? "Gratis" : formatoUSD(e.centavos);
  if (e.estado === "sin-cobertura") return "Sin cobertura de pago contra entrega";
  return "Por confirmar";
}

export function textoTotal(t: ReturnType<typeof totalPedido>): string {
  return t.totalCentavos !== null ? formatoUSD(t.totalCentavos) : `${formatoUSD(t.precioCentavos)} + envío por confirmar`;
}

/* ------------------------------------------- fechas (Ecuador, UTC−5 todo el año) */

const OFFSET_EC = -5 * 60 * 60 * 1000;

function partesEcuador(fecha: Date) {
  const d = new Date(fecha.getTime() + OFFSET_EC);
  const p = (n: number) => n.toString().padStart(2, "0");
  return {
    dd: p(d.getUTCDate()),
    mm: p(d.getUTCMonth() + 1),
    aaaa: d.getUTCFullYear().toString(),
    hh: p(d.getUTCHours()),
    mi: p(d.getUTCMinutes()),
  };
}

/** "17/12/2026 14:05" en hora de Ecuador continental. */
export function fechaEcuador(fecha: Date): string {
  const x = partesEcuador(fecha);
  return `${x.dd}/${x.mm}/${x.aaaa} ${x.hh}:${x.mi}`;
}

const DIAS = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
const MESES = [
  "enero", "febrero", "marzo", "abril", "mayo", "junio",
  "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre",
];

/** Suma días hábiles (lunes a viernes) en hora de Ecuador. */
function sumarHabiles(desde: Date, n: number): Date {
  const d = new Date(desde.getTime() + OFFSET_EC);
  const f = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
  let quedan = n;
  while (quedan > 0) {
    f.setUTCDate(f.getUTCDate() + 1);
    const dia = f.getUTCDay();
    if (dia !== 0 && dia !== 6) quedan--;
  }
  return f;
}

export function rangoEntrega(ahora: Date, dias: { min: number; max: number } = TIENDA.envio.dias) {
  return { desde: sumarHabiles(ahora, dias.min), hasta: sumarHabiles(ahora, dias.max) };
}

/** "entre el viernes 18 y el martes 22 de diciembre". */
export function textoRangoEntrega(r: { desde: Date; hasta: Date }): string {
  const dia = (f: Date) => `${DIAS[f.getUTCDay()]} ${f.getUTCDate()}`;
  const mes = (f: Date) => MESES[f.getUTCMonth()];
  if (r.desde.getTime() === r.hasta.getTime()) return `el ${dia(r.desde)} de ${mes(r.desde)}`;
  return r.desde.getUTCMonth() === r.hasta.getUTCMonth()
    ? `entre el ${dia(r.desde)} y el ${dia(r.hasta)} de ${mes(r.hasta)}`
    : `entre el ${dia(r.desde)} de ${mes(r.desde)} y el ${dia(r.hasta)} de ${mes(r.hasta)}`;
}

/* ------------------------------------------------------- número de pedido */

const ALFABETO = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // sin 0/O ni 1/I, para dictarlo por teléfono

/** "RG-261217-7KQ2M". `aleatorio` devuelve bytes (crypto.getRandomValues). */
export function numeroPedido(fecha: Date, aleatorio: (n: number) => Uint8Array): string {
  const x = partesEcuador(fecha);
  let sufijo = "";
  for (const b of aleatorio(5)) sufijo += ALFABETO[b % ALFABETO.length];
  return `RG-${x.aaaa.slice(2)}${x.mm}${x.dd}-${sufijo}`;
}

/* ------------------------------------------------------------- validación */

export interface DatosPedido {
  nombre: string;
  celular: string;
  provincia: string;
  ciudad: string;
  direccion: string;
  referencia: string;
  paquete: string;
  acepta: boolean;
}

export type Campo = keyof DatosPedido;

/** Quita caracteres de control, espacios repetidos y recorta. */
export function limpiarTexto(valor: unknown, max = 200): string {
  return String(valor ?? "")
    .normalize("NFC")
    .replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2066-\u2069]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, max);
}

/** Acepta 0991234567, 099 123 4567, +593 99 123 4567, 593991234567, 991234567 → "0991234567". */
export function normalizarCelular(valor: unknown): string | null {
  let d = String(valor ?? "").replace(/[^\d+]/g, "");
  if (d.startsWith("+")) d = d.slice(1);
  d = d.replace(/\D/g, "");
  if (d.startsWith("00593")) d = d.slice(5);
  else if (d.startsWith("593")) d = d.slice(3);
  if (d.length === 9 && d.startsWith("9")) d = "0" + d;
  return /^09\d{8}$/.test(d) ? d : null;
}

/** "0991234567" → "099 123 4567" */
export function celularVisible(celular: string): string {
  return `${celular.slice(0, 3)} ${celular.slice(3, 6)} ${celular.slice(6)}`;
}

const LETRAS = /\p{L}/gu;

export function validarPedido(entrada: Partial<Record<Campo, unknown>>, lista: Paquete[] = paquetes()) {
  const errores: Partial<Record<Campo, string>> = {};
  const datos: DatosPedido = {
    nombre: limpiarTexto(entrada.nombre, 80),
    celular: normalizarCelular(entrada.celular) ?? limpiarTexto(entrada.celular, 20),
    provincia: limpiarTexto(entrada.provincia, 40),
    ciudad: limpiarTexto(entrada.ciudad, 60),
    direccion: limpiarTexto(entrada.direccion, 160),
    referencia: limpiarTexto(entrada.referencia, 160),
    paquete: limpiarTexto(entrada.paquete, 10),
    acepta: entrada.acepta === true || entrada.acepta === "true" || entrada.acepta === "on",
  };

  const palabras = datos.nombre.split(" ").filter((w) => (w.match(LETRAS) ?? []).length >= 2);
  if (!datos.nombre) errores.nombre = "Escribe tu nombre y apellido.";
  else if (palabras.length < 2) errores.nombre = "Escribe tu nombre y tu apellido.";
  else if (/[<>{}\\]/.test(datos.nombre)) errores.nombre = "El nombre tiene caracteres no válidos.";

  if (!datos.celular) errores.celular = "Escribe tu número de celular.";
  else if (!normalizarCelular(datos.celular)) errores.celular = "Revisa el número: 10 dígitos y empieza con 09.";

  if (!datos.provincia) errores.provincia = "Elige tu provincia.";
  else if (!(PROVINCIAS as readonly string[]).includes(datos.provincia)) errores.provincia = "Elige una provincia de la lista.";
  else if (costoEnvio(datos.provincia).estado === "sin-cobertura")
    errores.provincia = "Todavía no hay pago contra entrega en esta provincia. Escríbenos por WhatsApp.";

  if (datos.ciudad.length < 3) errores.ciudad = "Escribe tu ciudad o cantón.";
  if (datos.direccion.length < 8) errores.direccion = "Escribe la dirección completa: calle principal, secundaria y número.";
  if (datos.referencia.length < 4) errores.referencia = "Añade una referencia para el repartidor.";

  const paquete = paquetePorId(datos.paquete, lista);
  if (!paquete) errores.paquete = "Elige una cantidad.";

  if (!datos.acepta) errores.acepta = "Debes aceptar los términos y la política de privacidad.";

  return { ok: Object.keys(errores).length === 0, datos, errores, paquete };
}

/* ---------------------------------------------------------------- mensaje */

export interface ResumenPedido {
  numero: string;
  fecha: Date;
  datos: DatosPedido;
  paquete: Paquete;
}

/**
 * El texto que la clienta envía por WhatsApp.
 *
 * Importante: este mensaje queda en SU chat, así que ella lo relee. Por eso está
 * escrito como un comprobante ordenado y humano, no como un volcado de datos
 * administrativos: lo primero que ve es su pedido y lo que va a pagar.
 * Aun así lleva todo lo necesario para despachar.
 */
export function mensajePedido({ numero, fecha, datos, paquete }: ResumenPedido): string {
  const t = totalPedido(paquete, datos.provincia);
  const entrega = textoRangoEntrega(rangoEntrega(fecha));
  const nombrePila = datos.nombre.split(" ")[0];

  const lineas: (string | null)[] = [
    `Hola ${TIENDA.marca} 👋 Soy ${nombrePila} y quiero confirmar mi pedido.`,
    "",
    `*Pedido ${numero}*`,
    lineaProducto(),
    `Cantidad: ${paquete.nombre}`,
    `Precio: ${formatoUSD(paquete.precioCentavos)}`,
    `Envío: ${textoEnvio(t.envio)}`,
    `*Total a pagar al recibir: ${textoTotal(t)}*`,
    "",
    "*Mis datos de entrega*",
    datos.nombre,
    celularVisible(datos.celular),
    `${datos.provincia} · ${datos.ciudad}`,
    datos.direccion,
    `Referencia: ${datos.referencia}`,
    "",
    `🚚 Entrega estimada: ${entrega}`,
    "💵 Pago contra entrega, en efectivo al recibir.",
    "",
    `_Enviado desde ${TIENDA.url} · ${fechaEcuador(fecha)}_`,
  ];
  return lineas.filter((l) => l !== null).join("\n");
}

/** Rango de entrega en texto, para mostrárselo a la clienta en la confirmación. */
export function entregaEstimada(fecha: Date): string {
  return textoRangoEntrega(rangoEntrega(fecha));
}

/**
 * El pedido tal como llega al correo de respaldo: todo lo necesario para despachar, un
 * enlace para escribirle a la clienta con un toque y el mensaje completo de WhatsApp.
 */
export function cargaRespaldo({ numero, fecha, datos, paquete }: ResumenPedido): Record<string, string> {
  const t = totalPedido(paquete, datos.provincia);
  return {
    "Pedido": numero,
    "Fecha": fechaEcuador(fecha),
    "Nombre": datos.nombre,
    "Celular": celularVisible(datos.celular),
    "Escribirle por WhatsApp": `https://wa.me/593${datos.celular.slice(1)}`,
    "Provincia": datos.provincia,
    "Ciudad": datos.ciudad,
    "Direccion": datos.direccion,
    "Referencia": datos.referencia,
    "Cantidad": paquete.nombre,
    "Precio": formatoUSD(paquete.precioCentavos),
    "Envio": textoEnvio(t.envio),
    "Total a cobrar al recibir": textoTotal(t),
    "Entrega estimada": textoRangoEntrega(rangoEntrega(fecha)),
    "Mensaje": mensajePedido({ numero, fecha, datos, paquete }),
  };
}

/** Enlace de WhatsApp con el pedido ya escrito. null si todavía no hay número configurado. */
export function enlaceWhatsapp(mensaje: string, numero: string | null = whatsappNumero()): string | null {
  if (!numero) return null;
  return `https://wa.me/${numero}?text=${encodeURIComponent(mensaje)}`;
}

/** Enlace de WhatsApp para una consulta suelta (botón de contacto, no un pedido). */
export function enlaceConsulta(texto = `Hola, quiero información sobre ${PRODUCTO.nombre}.`): string | null {
  return enlaceWhatsapp(texto);
}
