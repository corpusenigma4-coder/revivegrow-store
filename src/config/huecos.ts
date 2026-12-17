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
    donde: "Primera foto de la galería y la que se ve al compartir el enlace. **La más importante.** El kit completo.",
    proporcion: "cuadrada 1:1",
    minimo: "1400 × 1400 px",
    alt: "El kit completo: cinturón térmico gris, batería portátil, estuche rosado, parches térmicos, toallas sanitarias y bolsas para desechos",
  },
  {
    nombre: "producto-2",
    donde: "Segunda foto de la galería. El cinturón térmico solo.",
    proporcion: "cuadrada 1:1",
    minimo: "1400 × 1400 px",
    alt: "El cinturón térmico de felpa gris extendido, con su velcro y el botón de encendido",
  },
  {
    nombre: "producto-3",
    donde: "Tercera foto de la galería. El estuche y lo que trae dentro.",
    proporcion: "cuadrada 1:1",
    minimo: "1400 × 1400 px",
    alt: "El estuche rosado REVIVEGROW abierto, con los parches y las toallas dentro",
  },
  {
    nombre: "producto-4",
    donde: "Cuarta foto de la galería. El kit en uso, con persona.",
    proporcion: "cuadrada 1:1",
    minimo: "1400 × 1400 px",
    alt: "Una mujer con el cinturón térmico puesto bajo la ropa, en su casa",
  },
  {
    nombre: "detalle-1",
    donde: "Sección «El cinturón térmico», junto al texto. El cinturón puesto o bien visible.",
    proporcion: "cuadrada 1:1",
    minimo: "1200 × 1200 px",
    alt: "El cinturón térmico ajustado a la cintura, con el velcro cerrado",
  },
  {
    nombre: "detalle-2",
    donde: "Sección «El estuche», junto al texto. El estuche abierto con su contenido.",
    proporcion: "cuadrada 1:1",
    minimo: "1200 × 1200 px",
    alt: "El estuche rosado REVIVEGROW abierto, con los parches, las toallas y las bolsas",
  },
  {
    nombre: "antes",
    donde: "Lado izquierdo del comparador antes/después.",
    proporcion: "cuadrada 1:1",
    minimo: "1200 × 1200 px, mismo encuadre que «despues»",
    alt: "Una mujer con cólico menstrual, encogida en el sofá",
  },
  {
    nombre: "despues",
    donde: "Lado derecho del comparador antes/después.",
    proporcion: "cuadrada 1:1",
    minimo: "1200 × 1200 px, mismo encuadre que «antes»",
    alt: "La misma mujer, aliviada y de pie, con el cinturón térmico puesto",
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
