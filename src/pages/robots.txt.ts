import type { APIRoute } from "astro";

export const GET: APIRoute = ({ site }) => {
  const base = (import.meta.env.BASE_URL ?? "/").replace(/\/$/, "");
  const origin = site?.origin ?? "https://revivegrow.store";
  return new Response(
    ["User-agent: *", "Allow: /", `Disallow: ${base}/basket/`, `Disallow: ${base}/checkout/`, `Disallow: ${base}/order-confirmed/`, `Sitemap: ${origin}${base}/sitemap.xml`, ""].join("\n"),
    { headers: { "Content-Type": "text/plain; charset=utf-8" } },
  );
};
