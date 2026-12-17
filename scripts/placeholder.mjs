/**
 * Genera src/assets/img/_placeholder.png sin dependencias externas.
 *
 * Es la imagen que la tienda muestra en cualquier hueco todavía sin foto, para que la web
 * siempre compile aunque falten imágenes. No hace falta volver a ejecutarlo: el archivo
 * generado está versionado. Se deja aquí por si hay que regenerarlo.
 *
 * Uso: node scripts/placeholder.mjs
 */
import { deflateSync } from "node:zlib";
import { writeFileSync, mkdirSync } from "node:fs";
import { dirname } from "node:path";

const ANCHO = 1400;
const ALTO = 1400;
/** Crema de la marca, un tono más oscuro que el fondo para que el hueco se note. */
const FONDO = [0xf0, 0xea, 0xe0];
const LINEA = [0xdc, 0xd1, 0xc2];

/** Píxel del damero suave que marca visualmente "aquí va una foto". */
function color(x, y) {
  const casilla = 100;
  const par = (Math.floor(x / casilla) + Math.floor(y / casilla)) % 2 === 0;
  return par ? FONDO : LINEA;
}

function crc32(buf) {
  let c = ~0;
  for (const byte of buf) {
    c ^= byte;
    for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (0xedb88320 & -(c & 1));
  }
  return ~c >>> 0;
}

function chunk(tipo, datos) {
  const largo = Buffer.alloc(4);
  largo.writeUInt32BE(datos.length);
  const cuerpo = Buffer.concat([Buffer.from(tipo, "ascii"), datos]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(cuerpo));
  return Buffer.concat([largo, cuerpo, crc]);
}

const ihdr = Buffer.alloc(13);
ihdr.writeUInt32BE(ANCHO, 0);
ihdr.writeUInt32BE(ALTO, 4);
ihdr[8] = 8; // bits por canal
ihdr[9] = 2; // color RGB
// 10..12 quedan en 0: deflate, filtro adaptativo, sin entrelazado

const filas = Buffer.alloc(ALTO * (1 + ANCHO * 3));
let i = 0;
for (let y = 0; y < ALTO; y++) {
  filas[i++] = 0; // filtro None
  for (let x = 0; x < ANCHO; x++) {
    const [r, g, b] = color(x, y);
    filas[i++] = r;
    filas[i++] = g;
    filas[i++] = b;
  }
}

const png = Buffer.concat([
  Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
  chunk("IHDR", ihdr),
  chunk("IDAT", deflateSync(filas, { level: 9 })),
  chunk("IEND", Buffer.alloc(0)),
]);

const destino = "src/assets/img/_placeholder.png";
mkdirSync(dirname(destino), { recursive: true });
writeFileSync(destino, png);
console.log(`${destino} — ${ANCHO}×${ALTO}, ${(png.length / 1024).toFixed(1)} kB`);
