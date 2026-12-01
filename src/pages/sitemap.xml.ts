import type { APIRoute } from "astro";
import { LEGAL } from "../data/legal";

export const GET: APIRoute = ({ site }) => {
  const base = (import.meta.env.BASE_URL ?? "/").replace(/\/$/, "");
  const origin = site?.origin ?? "https://revivegrow.store";
  const pages = ["/", "/contact/", ...LEGAL.map((p) => `/${p.slug}/`)];
  const body = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages
    .map((p) => `  <url><loc>${origin}${base}${p}</loc></url>`)
    .join("\n")}\n</urlset>\n`;
  return new Response(body, { headers: { "Content-Type": "application/xml; charset=utf-8" } });
};
