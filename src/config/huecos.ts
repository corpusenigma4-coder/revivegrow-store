/**
 * LOS HUECOS DE IMAGEN — nombre, para qué sirve y qué medida necesita.
 *
 * Es la lista maestra: la usa la web (src/config/media.ts), el aviso de pendientes
 * (npm run pendientes) y la guía IMAGENES.md.
 *
 * Archivo sin dependencias a propósito, para que lo pueda leer también Node.
 */

export interface Hueco {
  nombre: string;
  /** Dónde aparece en la web. */
  donde: string;
  /** Proporción que espera el diseño. */
  proporcion: string;
  /** Lado mínimo recomendado en píxeles. */
  minimo: string;
  /** Texto alternativo por defecto (accesibilidad y SEO). */
  alt: string;
  /** Si falta, la web sigue viéndose bien igual. */
  opcional?: boolean;
}

export const HUECOS_DETALLE: Hueco[] = [
  {
    nombre: "logo",
    donde: "Cabecera y pie. Si falta, se escribe REVIVEGROW con la tipografía de la marca.",
    proporcion: "libre, horizontal",
    minimo: "400 px de ancho, fondo transparente (PNG o WebP)",
    alt: "REVIVEGROW",
    opcional: true,
  },
  {
    nombre: "producto-1",
    donde: "Primera foto de la galería y imagen que se ve al compartir el enlace. Es la más importante.",
    proporcion: "cuadrada 1:1",
    minimo: "1400 × 1400 px",
    alt: "El producto completo, visto de frente",
  },
  {
    nombre: "producto-2",
    donde: "Segunda foto de la galería.",
    proporcion: "cuadrada 1:1",
    minimo: "1400 × 1400 px",
    alt: "El producto desde otro ángulo",
  },
  {
    nombre: "producto-3",
    donde: "Tercera foto de la galería.",
    proporcion: "cuadrada 1:1",
    minimo: "1400 × 1400 px",
    alt: "Detalle del producto",
  },
  {
    nombre: "producto-4",
    donde: "Cuarta foto de la galería.",
    proporcion: "cuadrada 1:1",
    minimo: "1400 × 1400 px",
    alt: "El producto en uso",
  },
  {
    nombre: "detalle-1",
    donde: "Sección «El producto», junto al texto explicativo.",
    proporcion: "cuadrada 1:1",
    minimo: "1200 × 1200 px",
    alt: "Detalle del producto",
  },
  {
    nombre: "detalle-2",
    donde: "Sección «Cómo se usa». Si se activa el video del producto, el video reemplaza esta imagen.",
    proporcion: "cuadrada 1:1",
    minimo: "1200 × 1200 px",
    alt: "El producto en uso",
  },
  {
    nombre: "antes",
    donde: "Lado izquierdo del comparador antes/después.",
    proporcion: "cuadrada 1:1",
    minimo: "1200 × 1200 px, mismo encuadre que «despues»",
    alt: "Situación antes de usar el producto",
  },
  {
    nombre: "despues",
    donde: "Lado derecho del comparador antes/después.",
    proporcion: "cuadrada 1:1",
    minimo: "1200 × 1200 px, mismo encuadre que «antes»",
    alt: "Situación después de usar el producto",
  },
  {
    nombre: "cierre",
    donde: "Sección final, sobre fondo verde oscuro. Funciona mejor una foto luminosa.",
    proporcion: "cuadrada 1:1",
    minimo: "1200 × 1200 px",
    alt: "El producto listo para enviar",
  },
];

/** Solo los nombres, en orden. */
export const HUECOS = HUECOS_DETALLE.map((h) => h.nombre);

/** { "producto-1": "El producto completo…" } */
export const ALT: Record<string, string> = Object.fromEntries(HUECOS_DETALLE.map((h) => [h.nombre, h.alt]));
