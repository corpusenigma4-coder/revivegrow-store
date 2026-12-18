/**
 * Lista lo que falta antes de abrir ventas. Solo para el dueño de la tienda;
 * nunca se muestra en la web. Se ejecuta con: npm run pendientes
 */
import { readdirSync } from "node:fs";
import { TIENDA, whatsappNumero } from "../src/config/tienda.ts";
import { existsSync } from "node:fs";
import { PRODUCTO, tienePrecio } from "../src/config/producto.ts";
import { HUECOS } from "../src/config/huecos.ts";
import { hayValoracion } from "../src/config/valoracion.ts";
import { URGENCIA } from "../src/config/urgencia.ts";
import { stockVigente } from "../src/lib/urgencia.ts";
import { RESENAS } from "../src/data/resenas.ts";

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
  [hayValoracion(), "Valoración del fabricante con su fuente (src/config/valoracion.ts) — es la prueba social que SÍ se puede publicar hoy"],
  [RESENAS.length > 0, "Primeras reseñas reales de clientas (src/data/resenas.ts) — pídelas por WhatsApp tras cada entrega"],
  [!!TIENDA.metaPixelId, "Píxel de Meta, si vas a hacer publicidad (TIENDA.metaPixelId) — opcional"],
];

revisar.push([
  URGENCIA.stock.disponible === null || stockVigente(URGENCIA.stock).reciente,
  `El stock publicado (${URGENCIA.stock.disponible} kits, al ${URGENCIA.stock.actualizadoEl}) ya venció y la web lo oculta: actualiza URGENCIA.stock.disponible y actualizadoEl`,
]);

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

/* ------------------------------------------------------------ videos */
console.log("");
const videos = PRODUCTO.videos.map((v) => {
  const archivo = `public${v.archivo}`;
  const poster = `public${v.poster}`;
  return { ...v, existe: existsSync(archivo), tienePoster: existsSync(poster), archivo, poster };
});
const activos = videos.filter((v) => v.activo);
const rotos = activos.filter((v) => !v.existe);

if (activos.length === 0) {
  console.log(`Videos: ninguno activo todavía (${videos.length} huecos preparados).`);
  for (const v of videos) {
    const estado = v.existe ? "archivo listo, falta poner activo: true" : "falta el archivo";
    console.log(`  • ${v.archivo} — ${v.etiqueta} (${estado})`);
  }
} else if (rotos.length > 0) {
  console.log(`¡OJO! ${rotos.length} video(s) marcados como activos pero sin archivo:`);
  for (const v of rotos) console.log(`  • ${v.archivo} — el visitante vería un recuadro vacío`);
} else {
  console.log(`Videos: ${activos.length} activo(s) y con archivo.`);
  for (const v of activos.filter((x) => !x.tienePoster)) {
    console.log(`  • falta el póster ${v.poster} (se verá un recuadro gris antes de cargar)`);
  }
}
console.log("");
