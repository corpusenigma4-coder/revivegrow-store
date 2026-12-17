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
    donde: "Primera imagen de la galería: presentación comercial del kit.",
    proporcion: "horizontal 16:9",
    minimo: "1400 px de ancho",
    alt: "Presentación del kit de alivio completo REVIVEGROW con faja térmica, estuche y parches",
  },
  {
    nombre: "producto-2",
    donde: "Segunda foto de la galería y miniatura al compartir. El kit completo.",
    proporcion: "cuadrada 1:1",
    minimo: "1400 × 1400 px",
    alt: "El kit completo de faja térmica gris, batería, estuche, parches, toallas y bolsas para desechos",
  },
  {
    nombre: "producto-3",
    donde: "Tercera foto de la galería. El kit abierto y su conexión a la batería.",
    proporcion: "cuadrada 1:1",
    minimo: "1400 × 1400 px",
    alt: "Una persona conecta la batería del cinturón junto al estuche abierto y sus accesorios",
  },
  {
    nombre: "producto-4",
    donde: "Cuarta foto de la galería. Detalle del estuche.",
    proporcion: "cuadrada 1:1",
    minimo: "1400 × 1400 px",
    alt: "Estuche multiusos rosado REVIVEGROW sostenido en la mano",
  },
  {
    nombre: "detalle-1",
    donde: "Sección «El cinturón térmico», junto al texto. Ficha visual.",
    proporcion: "horizontal 16:9",
    minimo: "1200 px de ancho",
    alt: "Ficha visual de la faja térmica portátil: botón de encendido, cierre ajustable, felpa suave y batería",
  },
  {
    nombre: "detalle-2",
    donde: "Sección «El estuche», junto al texto. Ficha visual.",
    proporcion: "horizontal 16:9",
    minimo: "1200 px de ancho",
    alt: "Ficha visual del estuche multiusos REVIVEGROW: cierre, costuras y tamaño compacto",
  },
  {
    nombre: "detalle-3",
    donde: "Ficha de parches térmicos, junto a la ficha del estuche.",
    proporcion: "horizontal 16:9",
    minimo: "1200 px de ancho",
    alt: "Ficha visual de los parches térmicos menstruales del kit",
  },
  {
    nombre: "antes",
    donde: "Lado izquierdo del comparador antes/después.",
    proporcion: "4:3 horizontal",
    minimo: "Mismas dimensiones y encuadre que «despues»",
    alt: "Una mujer con cólico menstrual, encogida en el sofá",
  },
  {
    nombre: "despues",
    donde: "Lado derecho del comparador antes/después.",
    proporcion: "4:3 horizontal",
    minimo: "Mismas dimensiones y encuadre que «antes»",
    alt: "La misma mujer sentada en el sofá, sonriente, con la faja térmica y una taza entre las manos",
  },
  {
    nombre: "cierre",
    donde: "Sección final, sobre fondo verde oscuro. Funciona mejor una foto luminosa.",
    proporcion: "cuadrada 1:1",
    minimo: "1200 × 1200 px",
    alt: "El kit ordenado y listo para enviar, sobre fondo claro",
  },
];

/** Solo los nombres, en orden. */
export const HUECOS = HUECOS_DETALLE.map((h) => h.nombre);

/** { "producto-1": "El producto completo…" } */
export const ALT: Record<string, string> = Object.fromEntries(HUECOS_DETALLE.map((h) => [h.nombre, h.alt]));
