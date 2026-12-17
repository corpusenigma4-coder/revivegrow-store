/** Antepone la base del sitio a una ruta interna (GitHub Pages puede servir bajo una subcarpeta). */
const BASE: string = ((import.meta as unknown as { env?: { BASE_URL?: string } }).env?.BASE_URL ?? "/").replace(/\/$/, "");

export function ruta(p: string): string {
  return `${BASE}${p.startsWith("/") ? p : `/${p}`}`;
}
