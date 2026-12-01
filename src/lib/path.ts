/** Prefixes an internal path with the site base (GitHub Pages may serve the site under a sub-folder). */
const BASE: string = ((import.meta as unknown as { env?: { BASE_URL?: string } }).env?.BASE_URL ?? "/").replace(/\/$/, "");

export function path(p: string): string {
  return `${BASE}${p.startsWith("/") ? p : `/${p}`}`;
}
