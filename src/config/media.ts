/**
 * HUECOS DE IMAGEN — la web busca sola las fotos en src/assets/img/.
 *
 * Cada sección pide su imagen por NOMBRE, sin extensión. Si el archivo existe se usa;
 * si no existe se muestra el marcador de «aquí va una foto» y la web igual compila.
 *
 * Por eso quien ponga las imágenes NO toca código: basta con dejar el archivo en
 * src/assets/img/ con el nombre exacto del hueco y cualquier extensión soportada
 * (.jpg .jpeg .png .webp .avif). La lista de huecos y sus medidas está en
 * src/config/huecos.ts y explicada en IMAGENES.md.
 */
import type { ImageMetadata } from "astro";
import marcador from "../assets/img/_placeholder.png";
import { HUECOS, HUECOS_DETALLE, ALT } from "./huecos";

export { HUECOS, HUECOS_DETALLE, ALT };

/** Orden de preferencia cuando existe el mismo nombre en varios formatos. */
const EXTENSIONES = ["avif", "webp", "jpg", "jpeg", "png"] as const;

const encontradas = import.meta.glob<{ default: ImageMetadata }>(
  "../assets/img/*.{avif,webp,jpg,jpeg,png,AVIF,WEBP,JPG,JPEG,PNG}",
  { eager: true },
);

/** nombre en minúsculas → { extensión → imagen } */
const porNombre = new Map<string, Map<string, ImageMetadata>>();
for (const [ruta, modulo] of Object.entries(encontradas)) {
  const archivo = ruta.split("/").pop() ?? "";
  const punto = archivo.lastIndexOf(".");
  if (punto <= 0) continue;
  const nombre = archivo.slice(0, punto).toLowerCase();
  if (nombre.startsWith("_")) continue; // _placeholder y auxiliares
  const ext = archivo.slice(punto + 1).toLowerCase();
  if (!porNombre.has(nombre)) porNombre.set(nombre, new Map());
  porNombre.get(nombre)!.set(ext, modulo.default);
}

/** La imagen del hueco, o el marcador si todavía no hay foto. */
export function imagen(hueco: string): ImageMetadata {
  const formatos = porNombre.get(hueco.toLowerCase());
  if (!formatos) return marcador;
  for (const ext of EXTENSIONES) {
    const img = formatos.get(ext);
    if (img) return img;
  }
  return formatos.values().next().value ?? marcador;
}

/** True si el hueco ya tiene una foto de verdad. */
export function tieneImagen(hueco: string): boolean {
  return porNombre.has(hueco.toLowerCase());
}

/**
 * Fotos de la galería del producto, en orden y solo las que existen.
 * Si no hay ninguna, devuelve un marcador para que la galería no quede vacía.
 */
export function galeria(): { src: ImageMetadata; alt: string; vacia: boolean }[] {
  const posibles = ["producto-1", "producto-2", "producto-3", "producto-4"];
  const conFoto = posibles.filter(tieneImagen);
  const usar = conFoto.length > 0 ? conFoto : [posibles[0]];
  return usar.map((h, i) => ({
    src: imagen(h),
    alt: ALT[h] ?? `Foto ${i + 1} del producto`,
    vacia: !tieneImagen(h),
  }));
}

/** Huecos que todavía no tienen foto. */
export function huecosVacios(): string[] {
  return HUECOS.filter((h) => !tieneImagen(h));
}
