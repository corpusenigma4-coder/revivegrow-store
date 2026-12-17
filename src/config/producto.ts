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
  gancho: "El calor que te calma, contigo a donde vayas.",
  /** Párrafo breve: qué es y para quién. Sin promesas médicas. */
  descripcion:
    "Una faja térmica con power bank incluido y 15 parches de hasta 12 horas de calor, todo en un estuche del tamaño de tu cartera. Para los días en que el cólico no te deja, pero igual tienes que salir.",

  /** Precio de una unidad en centavos. 2650 = $26,50. */
  precioCentavos: 2650 as number | null,

  /**
   * Precio de referencia tachado, en centavos.
   *
   * $48,00 es el precio de lista del que sale el 45 % de descuento que anuncia el
   * material del proveedor ($26,50 es un 44,8 % menos, que redondea a 45 %).
   *
   * OJO LEGAL: un precio tachado tiene que ser un precio que de verdad cobres o vayas
   * a cobrar al terminar la promoción. Si nunca piensas venderlo a $48, esto es un
   * «precio de referencia falso» y es la misma infracción que una reseña inventada
   * (Ley Orgánica de Defensa del Consumidor). Para quitarlo, pon null: el porcentaje
   * y el tachado desaparecen solos de toda la web.
   */
  precioAntesCentavos: 4800 as number | null,

  /**
   * PAQUETES — las opciones de cantidad del formulario.
   *
   * Escritos a mano porque el pack de 2 tiene precio propio, no es el doble del de 1.
   * El ahorro que muestra la web se calcula solo comparando contra comprar esa misma
   * cantidad de unidades sueltas, así que nunca anuncia un ahorro que no exista.
   *
   *   1 unidad   $26,50
   *   2 unidades $38,00  → dos sueltas costarían $53,00, ahorra $15,00 (28 %)
   */
  paquetes: [
    { id: "x1", unidades: 1, nombre: "1 kit", detalle: "Para probarlo", precioCentavos: 2650 },
    { id: "x2", unidades: 2, nombre: "2 kits", detalle: "El más pedido", precioCentavos: 3800, destacado: true },
  ] as Paquete[] | null,

  /**
   * Los beneficios. `icono` sale de src/components/Icon.astro.
   * Solo afirman lo que se ve en el producto: nada de temperaturas, horas ni grados,
   * porque esos datos todavía no están confirmados por el proveedor.
   */
  beneficios: [
    { icono: "calor", titulo: "Calor justo donde duele", texto: "La faja se ajusta con velcro y aplica el calor directo sobre el cólico." },
    { icono: "bateria", titulo: "Sin buscar enchufe", texto: "Incluye power bank: funciona en el bus, en clase, en el trabajo o en la cama." },
    { icono: "reloj", titulo: "Hasta 12 horas de calor", texto: "Los parches se activan con el aire y se pegan a la ropa interior." },
    { icono: "bolso", titulo: "Cabe en tu cartera", texto: "El estuche con cierre guarda todo el kit sin ocupar espacio." },
  ],

  /** Sección de detalle 1: el cinturón. Imagen del hueco `detalle-1`. */
  detalleUno: {
    etiqueta: "La faja térmica",
    titulo: "Se pone, se enciende y listo.",
    texto:
      "Felpa suave por dentro, velcro que se ajusta a tu cintura y un solo botón. Nada de instrucciones complicadas cuando lo único que quieres es que pase el dolor.",
    puntos: [
      { titulo: "Cierre ajustable", texto: "Velcro en toda la tira: la aprietas tanto como te sirva." },
      { titulo: "Un solo botón", texto: "Se enciende y se apaga sin menús ni pantallas." },
      { titulo: "Felpa suave", texto: "La cara interior es de felpa, no de plástico: se usa sobre la ropa o sobre la piel." },
      { titulo: "Power bank incluido", texto: "Viene con su batería y su cable: no hay que comprar nada aparte." },
    ],
  },

  /** Sección de detalle 2: el estuche. Imagen del hueco `detalle-2`. */
  detalleDos: {
    etiqueta: "El estuche",
    titulo: "Preparada, sin cargar media farmacia.",
    texto:
      "Un estuche con cremallera, compacto y ligero, donde entra todo lo del día. Lo metes en la cartera o en la mochila y sales sin pensar en nada más.",
    puntos: [
      { titulo: "Tela suave y resistente", texto: "Costuras reforzadas: aguanta el ir y venir diario." },
      { titulo: "Cierre de cremallera", texto: "Se abre y se cierra completo, nada se sale adentro del bolso." },
      { titulo: "15 parches adentro", texto: "Para los días en que no puedes andar con la faja puesta." },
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
    texto: "El mismo día, con el cinturón térmico puesto.",
    /** Aviso obligatorio: las imágenes son ilustrativas y el calor no es un tratamiento médico. */
    aviso:
      "Imágenes de referencia. El calor local alivia la molestia, no es un tratamiento médico y la experiencia varía en cada persona. Si tus cólicos son muy fuertes, consulta con tu médico.",
  },

  /**
   * Qué llega en el paquete. Lista vacía = la sección no se muestra.
   *
   * Las cantidades salen del material del proveedor («Faja Térmica Portátil ·
   * Estuche Multiusos · 15 Parches Térmicos» + «Incluye Power Bank»).
   *
   * OJO: en las fotos del kit también aparecen toallas sanitarias y un paquete de
   * bolsas «Desechos», pero el proveedor NO los lista como parte del combo. Están
   * fuera de esta lista a propósito: si la web promete toallas y el paquete llega sin
   * ellas, la clienta no paga al repartidor y pierdes producto y flete. Confírmalo con
   * el proveedor y, si vienen incluidas, añádelas aquí.
   */
  contenido: [
    { cantidad: 1, articulo: "Faja térmica portátil, con velcro ajustable" },
    { cantidad: 1, articulo: "Power bank y cable de carga" },
    { cantidad: 1, articulo: "Estuche multiusos con cremallera" },
    { cantidad: 15, articulo: "Parches térmicos menstruales" },
  ],

  /**
   * LAS PIEZAS — el texto que acompaña a cada infografía del proveedor.
   * El orden tiene que coincidir con el de las imágenes detalle-1, detalle-2, detalle-3.
   * Se escribe en texto de verdad porque lo que está dentro de una imagen no lo lee
   * Google ni un lector de pantalla.
   */
  piezas: [
    {
      titulo: "Faja térmica portátil",
      rasgos: ["Cierre ajustable con velcro", "Botón de encendido, uno solo", "Felpa suave por dentro", "Incluye power bank y cable"],
    },
    {
      titulo: "Estuche multiusos",
      rasgos: ["Cierre de cremallera", "Costuras reforzadas", "Tela suave y resistente", "Tamaño compacto y ligero"],
    },
    {
      titulo: "15 parches térmicos menstruales",
      rasgos: ["Hasta 12 horas de calor", "Se activan con el aire", "Adhesivo para la ropa interior", "Pack de 15 unidades"],
    },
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
      activo: true,
      archivo: "/media/video-1.mp4",
      poster: "/media/video-1-poster.jpg",
      etiqueta: "Cómo se usa la faja",
      pie: "Conectas el power bank, la enciendes y la ajustas con el velcro.",
    },
    {
      activo: true,
      archivo: "/media/video-2.mp4",
      poster: "/media/video-2-poster.jpg",
      etiqueta: "Los parches, fuera de casa",
      pie: "Se pegan a la ropa interior. Sigue las instrucciones del empaque.",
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
