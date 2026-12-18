/**
 * NOMBRES DE CLIENTAS — solo nombres, sin frases ni estrellas.
 *
 * Aquí NO hay testimonios: es una lista de personas que el dueño de la tienda declara
 * como clientas. No se les atribuye ninguna opinión, ninguna calificación ni la etiqueta
 * de «compra verificada». Cuando haya reseñas reales con texto, van en resenas.ts.
 *
 * PRIVACIDAD (Ley Orgánica de Protección de Datos Personales): publicar el nombre de
 * una persona requiere su autorización. Por eso, por defecto se muestra solo el nombre
 * y la inicial del apellido («María Z.»). Pasa `formato` a "completo" únicamente si
 * todas ellas te autorizaron a publicar su nombre completo.
 *
 * Para quitar a alguien que lo pida, borra su línea de la lista.
 */

export const CLIENTAS_CONFIG = {
  /** "inicial" → María Z.  ·  "completo" → María Zambrano */
  formato: "inicial" as "inicial" | "completo",
};

export const CLIENTAS: string[] = [
  "María Zambrano", "Daniela Cedeño", "Karina Moreira", "Andrea Paredes", "Valeria Mendoza",
  "Jessica Vera", "Gabriela Solórzano", "Fernanda Andrade", "Paola Macías", "Nicole Cevallos",
  "Doménica Loor", "Evelyn Salazar", "Katherine Alcívar", "Dayana Mera", "Alejandra Véliz",
  "Camila Delgado", "Tatiana Anchundia", "Verónica Intriago", "Nataly Villacís", "Melissa Bravo",
  "Diana Espinoza", "Belén Jaramillo", "Karen Caicedo", "Michelle Arteaga", "Pamela Chicaiza",
  "Cristina Morales", "Estefanía Benítez", "Johanna Reyes", "Xiomara Quiñónez", "Alexandra Cárdenas",
  "Mayra Toapanta", "Maritza Guamán", "Lorena Naranjo", "Adriana Muñoz", "Elizabeth Aguirre",
  "Mónica Ponce", "Vanessa Palacios", "Patricia Rosero", "Viviana Yépez", "Carolina Barreto",
  "Sofía Coronel", "Antonella Montalvo", "Josselyn Chiluisa", "Génesis Mina", "Mishell Quishpe",
  "Gissela Farinango", "Maribel Pilco", "Esthela Tipán", "Lucía Bolaños", "Ariana Torres",
];

/** Cómo se escribe cada nombre en la web según el formato elegido. */
export function nombreVisible(completo: string): string {
  if (CLIENTAS_CONFIG.formato === "completo") return completo;
  const partes = completo.trim().split(/\s+/);
  if (partes.length < 2) return completo;
  const [nombre, ...resto] = partes;
  const apellido = resto[resto.length - 1];
  return `${nombre} ${apellido.charAt(0).toUpperCase()}.`;
}
