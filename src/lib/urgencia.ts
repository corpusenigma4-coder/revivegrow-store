/**
 * Lógica de la urgencia real, sin dependencias: la usan el navegador y las pruebas.
 * Todo se calcula en hora de Ecuador (UTC−5 todo el año).
 */

const OFFSET_EC = -5 * 60 * 60 * 1000;
const DIAS = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];

export interface ConfigDespacho {
  horaCorte: number;
  diasDespacho: readonly number[];
}

export type EstadoDespacho =
  | { tipo: "hoy"; segundos: number }
  | { tipo: "proximo"; cuando: string };

/** ¿Todavía se despacha hoy? Si no, ¿cuándo sale el próximo despacho? */
export function estadoDespacho(ahora: Date, cfg: ConfigDespacho): EstadoDespacho | null {
  const ec = new Date(ahora.getTime() + OFFSET_EC);
  const dia = ec.getUTCDay();
  const segundosDelDia = ec.getUTCHours() * 3600 + ec.getUTCMinutes() * 60 + ec.getUTCSeconds();
  const corte = cfg.horaCorte * 3600;

  if (cfg.diasDespacho.includes(dia) && segundosDelDia < corte) {
    return { tipo: "hoy", segundos: corte - segundosDelDia };
  }
  for (let n = 1; n <= 7; n++) {
    const d = (dia + n) % 7;
    if (cfg.diasDespacho.includes(d)) {
      return { tipo: "proximo", cuando: n === 1 ? "mañana" : `el ${DIAS[d]}` };
    }
  }
  return null;
}

/** 8040 → "2 h 14 min" · 125 → "2 min 5 s" · 40 → "40 s" */
export function formatoRestante(segundos: number): string {
  const s = Math.max(0, Math.floor(segundos));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  if (h >= 1) return `${h} h ${String(m).padStart(2, "0")} min`;
  if (m >= 1) return `${m} min ${s % 60} s`;
  return `${s} s`;
}

export interface ConfigStock {
  disponible: number | null;
  actualizadoEl: string;
  diasValidez: number;
  umbral: number;
}

/** El stock solo se publica si es reciente y está entre 1 y el umbral. */
export function stockVigente(cfg: ConfigStock, ahora: Date = new Date()) {
  const f = Date.parse(`${cfg.actualizadoEl}T00:00:00-05:00`);
  const reciente = Number.isFinite(f) && ahora.getTime() - f <= cfg.diasValidez * 86_400_000;
  const n = cfg.disponible;
  const mostrar = reciente && n !== null && n >= 1 && n <= cfg.umbral;
  return { mostrar, disponible: n ?? 0, reciente };
}
