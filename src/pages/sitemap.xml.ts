import type { APIRoute } from "astro";
import { TIENDA } from "../config/tienda";
import { PAGINAS_LEGALES } from "../data/legal";

/** Páginas indexables. /pedido-recibido/ queda fuera a propósito. */
const RUTAS = ["/", "/contacto/", ...PAGINAS_LEGALES.map((p) => `/${p.slug}/`)];

export const GET: APIRoute = ({ site }) => {
  const base = (site ?? new URL(TIENDA.url)).href.replace(/\/$/, "");
  const hoy = new Date().toISOString().slice(0, 10);
  const urls = RUTAS.map(
    (r) => `  <url><loc>${base}${r}</loc><lastmod>${hoy}</lastmod><changefreq>weekly</changefreq></url>`,
  ).join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`;
  return new Response(xml, { headers: { "Content-Type": "application/xml; charset=utf-8" } });
};
