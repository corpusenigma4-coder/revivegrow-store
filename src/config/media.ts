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

/** Una imagen es «ancha» cuando su formato se acerca más a 16:9 que a un cuadrado. */
export function esAncha(img: ImageMetadata): boolean {
  return img.width > img.height * 1.25;
}

/**
 * Fotos de la galería del producto: SOLO las cuadradas.
 *
 * Mezclar cuadradas con banners 16:9 obliga a recortar o a dejar bandas vacías, y hace
 * que la galería cambie de alto al deslizar. Las anchas se publican enteras en la
 * sección de infografías, que es donde se leen bien.
 *
 * Si no existe ninguna cuadrada, cae al marcador para que la galería no quede vacía.
 */
export function galeria(): { src: ImageMetadata; alt: string; vacia: boolean }[] {
  const posibles = ["producto-1", "producto-2", "producto-3", "producto-4", "cierre"];
  const cuadradas = posibles.filter((h) => tieneImagen(h) && !esAncha(imagen(h)));
  const usar = cuadradas.length > 0 ? cuadradas : ["producto-1"];
  return quitarRepetidas(usar).map((h, i) => ({
    src: imagen(h),
    alt: ALT[h] ?? `Foto ${i + 1} del producto`,
    vacia: !tieneImagen(h),
  }));
}

/**
 * Infografías del proveedor: las imágenes anchas (16:9) de los huecos `detalle-*`
 * y cualquier `producto-*` que resulte ser un banner. Se muestran enteras.
 */
export function infografias(): { src: ImageMetadata; alt: string }[] {
  const posibles = ["detalle-1", "detalle-2", "detalle-3", "detalle-4"];
  const anchas = posibles.filter((h) => tieneImagen(h) && esAncha(imagen(h)));
  return quitarRepetidas(anchas).map((h) => ({ src: imagen(h), alt: ALT[h] ?? "Detalle del producto" }));
}

/**
 * Quita huecos que apuntan al mismo archivo.
 * Pasa de verdad: subir la misma foto como `producto-2` y como `cierre` dejaría la
 * galería mostrando dos veces la misma imagen.
 */
function quitarRepetidas(huecos: string[]): string[] {
  const vistas = new Set<string>();
  return huecos.filter((h) => {
    const clave = imagen(h).src;
    if (vistas.has(clave)) return false;
    vistas.add(clave);
    return true;
  });
}

/** Una imagen cuadrada para secciones sueltas, distinta de la portada si se puede. */
export function imagenCuadrada(preferida: string, respaldo = "producto-1"): ImageMetadata {
  if (tieneImagen(preferida) && !esAncha(imagen(preferida))) return imagen(preferida);
  const alternativa = ["producto-4", "producto-3", "producto-2", "producto-1"].find(
    (h) => tieneImagen(h) && !esAncha(imagen(h)),
  );
  return imagen(alternativa ?? respaldo);
}

/** Huecos que todavía no tienen foto. */
export function huecosVacios(): string[] {
  return HUECOS.filter((h) => !tieneImagen(h));
}
