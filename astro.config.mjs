// @ts-check
import { defineConfig } from "astro/config";

// Sitio estático publicado en GitHub Pages (.github/workflows/pages.yml), que pasa su
// dirección y su subcarpeta con SITE_URL y BASE_PATH. Con el dominio propio
// revivegrow.store se usan los valores por defecto.
//
// No hay servidor: los pedidos no se guardan en ninguna base de datos, se envían por
// WhatsApp desde el navegador del cliente (ver src/scripts/pedido.ts).
const base = process.env.BASE_PATH ? `${process.env.BASE_PATH.replace(/\/$/, "")}/` : "/";

export default defineConfig({
  site: process.env.SITE_URL || "https://revivegrow.store",
  base,
  trailingSlash: "ignore",
  build: { format: "directory", assets: "assets", inlineStylesheets: "always" },
  compressHTML: true,
  devToolbar: { enabled: false },
});
