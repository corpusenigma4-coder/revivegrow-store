/**
 * EL PRODUCTO — todo el contenido comercial de la página en un solo archivo.
 *
 * Cambiar estos valores cambia la web entera: título, precio, beneficios, secciones y
 * el mensaje que llega por WhatsApp. No hay textos del producto escritos en las plantillas.
 *
 * Lo que está en `null` todavía no está confirmado y la web lo muestra como «por confirmar»
 * en vez de inventarlo. `npm run pendientes` lista lo que falta.
 */

export interface Paquete {
  id: string;
  unidades: number;
  /** Nombre visible, ej. "2 unidades". */
  nombre: string;
  /** Línea de apoyo, ej. "El más pedido". */
  detalle: string;
  precioCentavos: number;
  /** Marca visualmente la opción recomendada. */
  destacado?: boolean;
}

export const PRODUCTO = {
  id: "producto-principal",
  sku: "RG-001",

  /** PENDIENTE: nombre comercial del producto. */
  nombre: "Nombre del producto",
  /** PENDIENTE: frase corta de una línea, el gancho. */
  gancho: "La frase que resume por qué vale la pena.",
  /** PENDIENTE: párrafo breve, dos o tres líneas como máximo. */
  descripcion:
    "Un párrafo corto que explica qué es el producto y para quién es. Directo, sin exagerar y sin promesas que no se puedan sostener.",

  /** PENDIENTE: precio de una unidad en centavos. 2990 = $29,90. */
  precioCentavos: null as number | null,
  /** Precio tachado de referencia, solo si es real. null = no se muestra nada tachado. */
  precioAntesCentavos: null as number | null,

  /**
   * PAQUETES — las opciones de cantidad del formulario.
   * Se generan solos desde `precioCentavos` si se deja en `null` (1, 2 y 3 unidades).
   * Para precios por volumen propios, se escribe la lista a mano aquí.
   */
  paquetes: null as Paquete[] | null,

  /** PENDIENTE: tres a cinco beneficios concretos. `icono` sale de src/components/Icon.astro. */
  beneficios: [
    { icono: "chispa", titulo: "Primer beneficio", texto: "Qué gana la persona. Una frase, concreta." },
    { icono: "escudo", titulo: "Segundo beneficio", texto: "Lo que lo hace distinto de la alternativa barata." },
    { icono: "reloj", titulo: "Tercer beneficio", texto: "Cuándo se nota el resultado, sin prometer de más." },
  ],

  /** Sección de detalle 1: imagen + texto. La imagen es el hueco `detalle-1`. */
  detalleUno: {
    etiqueta: "El producto",
    titulo: "Un titular para la primera sección de detalle.",
    texto:
      "Dos o tres líneas que amplían el beneficio principal. Aquí es donde se explica el cómo, no solo el qué.",
    puntos: [
      { titulo: "Punto uno", texto: "Un detalle verificable del producto." },
      { titulo: "Punto dos", texto: "Otro detalle verificable." },
      { titulo: "Punto tres", texto: "El tercero, para cerrar la idea." },
    ],
  },

  /** Sección de detalle 2: imagen + texto. La imagen es el hueco `detalle-2`. */
  detalleDos: {
    etiqueta: "Cómo se usa",
    titulo: "Un titular para la segunda sección de detalle.",
    texto: "Explica el uso en lenguaje simple: qué hace la persona, paso a paso, sin tecnicismos.",
    puntos: [
      { titulo: "Paso uno", texto: "La primera acción, en una línea." },
      { titulo: "Paso dos", texto: "La segunda acción." },
    ],
  },

  /**
   * Comparación antes / después. Usa los huecos `antes` y `despues`.
   * `activa: false` oculta la sección entera (no todos los productos la necesitan).
   */
  antesDespues: {
    activa: true,
    etiqueta: "Desliza para comparar",
    titulo: "El antes y el después.",
    texto: "Una línea que explique qué se está comparando exactamente.",
    /** Aviso obligatorio si las imágenes son ilustrativas o de referencia. */
    aviso: "Imágenes de referencia. Los resultados varían según cada persona.",
  },

  /**
   * Qué llega en el paquete. Lista vacía = la sección no se muestra.
   */
  contenido: [
    { cantidad: 1, articulo: "Artículo principal" },
    { cantidad: 1, articulo: "Lo que lo acompaña" },
  ],

  /**
   * Video vertical 9:16 opcional, en public/media/.
   * `activo: false` oculta el bloque. El póster evita que se vea un hueco negro antes de cargar.
   */
  video: {
    activo: false,
    archivo: "/media/producto.mp4",
    poster: "/media/producto-poster.jpg",
    etiqueta: "El producto en video",
  },
} as const;

/** Paquetes definitivos: los escritos a mano, o 1/2/3 unidades calculados desde el precio unitario. */
export function paquetes(): Paquete[] {
  if (PRODUCTO.paquetes) return [...PRODUCTO.paquetes];
  const unidad = PRODUCTO.precioCentavos;
  if (unidad === null) return [];
  return [
    { id: "x1", unidades: 1, nombre: "1 unidad", detalle: "Para probar", precioCentavos: unidad },
    { id: "x2", unidades: 2, nombre: "2 unidades", detalle: "El más pedido", precioCentavos: unidad * 2, destacado: true },
    { id: "x3", unidades: 3, nombre: "3 unidades", detalle: "Para compartir", precioCentavos: unidad * 3 },
  ];
}

/** True cuando el producto tiene precio y ya se puede vender. */
export function tienePrecio(): boolean {
  return PRODUCTO.precioCentavos !== null && paquetes().length > 0;
}

/** Línea del producto para el mensaje de WhatsApp y el registro del pedido. */
export function lineaProducto(): string {
  return `${PRODUCTO.nombre} (${PRODUCTO.sku})`;
}
