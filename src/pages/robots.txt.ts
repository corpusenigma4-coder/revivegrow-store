import type { APIRoute } from "astro";
import { TIENDA } from "../config/tienda";

export const GET: APIRoute = ({ site }) => {
  const base = (site ?? new URL(TIENDA.url)).href.replace(/\/$/, "");
  const cuerpo = [
    "User-agent: *",
    "Allow: /",
    "Disallow: /pedido-recibido/",
    "",
    `Sitemap: ${base}/sitemap.xml`,
    "",
  ].join("\n");
  return new Response(cuerpo, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
};
