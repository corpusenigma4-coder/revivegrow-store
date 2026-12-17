/**
 * Lista lo que falta antes de abrir ventas. Solo para el dueño de la tienda;
 * nunca se muestra en la web. Se ejecuta con: npm run pendientes
 */
import { readdirSync } from "node:fs";
import { TIENDA, whatsappNumero } from "../src/config/tienda.ts";
import { PRODUCTO, tienePrecio } from "../src/config/producto.ts";
import { HUECOS } from "../src/config/huecos.ts";

/* ----------------------------------------------------------- imágenes */
let archivos: string[] = [];
try { archivos = readdirSync("src/assets/img"); } catch { /* carpeta vacía */ }

const conFoto = new Set(
  archivos
    .filter((a) => !a.startsWith("_") && /\.(avif|webp|jpe?g|png)$/i.test(a))
    .map((a) => a.slice(0, a.lastIndexOf(".")).toLowerCase()),
);
const sinFoto = HUECOS.filter((h) => !conFoto.has(h));

/* ------------------------------------------------------------- datos */
const revisar: [boolean, string][] = [
  [whatsappNumero() !== null, "Número de WhatsApp donde llegan los pedidos (TIENDA.whatsapp.numero) — sin esto el botón de pedir no funciona"],
  [tienePrecio(), "Precio del producto (PRODUCTO.precioCentavos)"],
  [PRODUCTO.nombre !== "Nombre del producto", "Nombre real del producto (PRODUCTO.nombre)"],
  [!PRODUCTO.descripcion.startsWith("Un párrafo corto"), "Descripción real del producto (PRODUCTO.descripcion)"],
  [PRODUCTO.beneficios.every((b) => !b.titulo.match(/^(Primer|Segundo|Tercer) beneficio$/)), "Beneficios reales del producto (PRODUCTO.beneficios)"],
  [TIENDA.envio.costoCentavos !== null, "Costo del envío, 0 si es gratis (TIENDA.envio.costoCentavos)"],
  [!!TIENDA.legal.razonSocial, "Nombre o razón social del vendedor (TIENDA.legal.razonSocial)"],
  [!!TIENDA.legal.ruc, "RUC o cédula (TIENDA.legal.ruc)"],
  [!!TIENDA.legal.direccion, "Dirección del vendedor, también se usa para devoluciones (TIENDA.legal.direccion)"],
  [TIENDA.devoluciones.fleteLoPaga !== null, "Quién paga el flete de una devolución por arrepentimiento (TIENDA.devoluciones.fleteLoPaga)"],
  [!!TIENDA.metaPixelId, "Píxel de Meta, si vas a hacer publicidad (TIENDA.metaPixelId) — opcional"],
];

const faltan = revisar.filter(([ok]) => !ok);

console.log("");
console.log(`REVIVEGROW — qué falta para vender`);
console.log("".padEnd(42, "─"));

if (faltan.length === 0) console.log("Datos: nada pendiente.");
else {
  console.log(`Datos pendientes (${faltan.length}):`);
  for (const [, texto] of faltan) console.log(`  • ${texto}`);
}

console.log("");
if (sinFoto.length === 0) console.log("Imágenes: todos los huecos tienen foto.");
else {
  console.log(`Imágenes pendientes (${sinFoto.length} de ${HUECOS.length}) — ver IMAGENES.md:`);
  for (const h of sinFoto) console.log(`  • ${h}`);
}
console.log("");
