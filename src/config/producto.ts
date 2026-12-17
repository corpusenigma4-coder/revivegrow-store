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

  /** Nombre comercial. Cámbialo si prefieres otro, es solo esta línea. */
  nombre: "Kit Alivio Menstrual REVIVEGROW",
  /** Frase corta, el gancho. */
  gancho: "Calor donde duele, y todo lo que necesitas en un solo estuche.",
  /** Párrafo breve: qué es y para quién. Sin promesas médicas. */
  descripcion:
    "Un cinturón térmico con batería portátil para esos días de cólico, más el estuche con parches, toallas y bolsas para desechos. Se usa donde estés, sin buscar un enchufe.",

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

  /**
   * Los beneficios. `icono` sale de src/components/Icon.astro.
   * Solo afirman lo que se ve en el producto: nada de temperaturas, horas ni grados,
   * porque esos datos todavía no están confirmados por el proveedor.
   */
  beneficios: [
    { icono: "calor", titulo: "Calor donde duele", texto: "El cinturón se ajusta a la cintura y aplica el calor justo sobre el cólico." },
    { icono: "bateria", titulo: "Sin cables ni enchufes", texto: "Funciona con su batería portátil: en el bus, en clase o en la cama." },
    { icono: "bolso", titulo: "Todo en un estuche", texto: "Parches, toallas y bolsas para desechos, listos en la cartera." },
  ],

  /** Sección de detalle 1: el cinturón. Imagen del hueco `detalle-1`. */
  detalleUno: {
    etiqueta: "El cinturón térmico",
    titulo: "Se pone, se enciende y listo.",
    texto:
      "Felpa suave por dentro, cierre de velcro que se ajusta a tu cintura y un solo botón. Nada de instrucciones complicadas cuando lo único que quieres es que pase el dolor.",
    puntos: [
      { titulo: "Se ajusta a tu talla", texto: "Velcro en toda la tira: lo aprietas tanto como te sirva." },
      { titulo: "Un solo botón", texto: "Se enciende y se apaga sin menús ni pantallas." },
      { titulo: "Se usa sobre la ropa o la piel", texto: "La cara interior es de felpa, no de plástico." },
    ],
  },

  /** Sección de detalle 2: el estuche. Imagen del hueco `detalle-2`. */
  detalleDos: {
    etiqueta: "El estuche",
    titulo: "Preparada, sin cargar media farmacia.",
    texto:
      "Un estuche con cierre, del tamaño de una cartera, donde entra todo lo del día: los parches, las toallas y las bolsas para botarlas sin que se note.",
    puntos: [
      { titulo: "Parches térmicos", texto: "Para cuando no puedes andar con el cinturón puesto." },
      { titulo: "Bolsas para desechos", texto: "Opacas, para baños sin basurero o sin privacidad." },
    ],
  },

  /**
   * Comparación antes / después. Usa los huecos `antes` y `despues`.
   * `activa: false` oculta la sección entera (no todos los productos la necesitan).
   */
  antesDespues: {
    activa: true,
    etiqueta: "Desliza para comparar",
    titulo: "De aguantar el cólico a poder seguir tu día.",
    texto: "El mismo día, con el cinturón puesto debajo de la ropa.",
    /** Aviso obligatorio: las imágenes son ilustrativas y el calor no es un tratamiento médico. */
    aviso:
      "Imágenes de referencia. El calor local alivia la molestia, no es un tratamiento médico y la experiencia varía en cada persona. Si tus cólicos son muy fuertes, consulta con tu médico.",
  },

  /**
   * Qué llega en el paquete. Lista vacía = la sección no se muestra.
   * PENDIENTE: confirmar con el proveedor cuántos parches y cuántas toallas trae
   * realmente el kit. Las cantidades de abajo son las que se ven en la foto, no un dato
   * del proveedor: si no coinciden con lo que despachas, es publicidad engañosa.
   */
  contenido: [
    { cantidad: 1, articulo: "Cinturón térmico de felpa, con velcro ajustable" },
    { cantidad: 1, articulo: "Batería portátil y cable" },
    { cantidad: 1, articulo: "Estuche con cierre REVIVEGROW" },
    { cantidad: 2, articulo: "Parches térmicos menstruales" },
    { cantidad: 3, articulo: "Toallas sanitarias" },
    { cantidad: 1, articulo: "Paquete de bolsas para desechos" },
  ],

  /**
   * VIDEOS verticales 9:16, en public/media/.
   *
   * Cada uno se muestra en la sección «Míralo funcionando». Pon `activo: true` solo
   * cuando el archivo exista de verdad: si está en true y falta el archivo, el visitante
   * ve un recuadro vacío. Los que están en false simplemente no se dibujan, y si los
   * tres están en false la sección entera desaparece.
   */
  videos: [
    {
      activo: false,
      archivo: "/media/video-1.mp4",
      poster: "/media/video-1-poster.jpg",
      etiqueta: "Cómo se pone el cinturón",
      pie: "Se ajusta con el velcro, sobre la ropa o sobre la piel.",
    },
    {
      activo: false,
      archivo: "/media/video-2.mp4",
      poster: "/media/video-2-poster.jpg",
      etiqueta: "Cómo se conecta la batería",
      pie: "Funciona con la batería incluida: calienta sin estar enchufada a la pared.",
    },
    {
      activo: false,
      archivo: "/media/video-3.mp4",
      poster: "/media/video-3-poster.jpg",
      etiqueta: "Qué trae el estuche",
      pie: "Parches, toallas y bolsas para desechos, listos en el bolso.",
    },
  ] as { activo: boolean; archivo: string; poster: string; etiqueta: string; pie: string }[],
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
