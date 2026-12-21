/**
 * Pruebas de la lógica del pedido: dinero, celular ecuatoriano, envío, validación y mensaje.
 * Se ejecutan con: npm run test:unit
 */
import test from "node:test";
import assert from "node:assert/strict";
import {
  formatoUSD, normalizarCelular, celularVisible, limpiarTexto,
  costoEnvio, totalPedido, textoEnvio, textoTotal,
  numeroPedido, validarPedido, mensajePedido, enlaceWhatsapp,
  rangoEntrega, textoRangoEntrega, ahorroPaquete, cargaRespaldo, type Paquete,
} from "../../src/lib/pedido.ts";
import { PROVINCIAS } from "../../src/lib/provincias.ts";

const PAQUETES: Paquete[] = [
  { id: "x1", unidades: 1, nombre: "1 unidad", detalle: "Para probar", precioCentavos: 2990 },
  { id: "x2", unidades: 2, nombre: "2 unidades", detalle: "El más pedido", precioCentavos: 4990, destacado: true },
];

const VALIDO = {
  nombre: "Juan Pérez",
  celular: "0991234567",
  provincia: "Pichincha",
  ciudad: "Quito",
  direccion: "Av. Amazonas N34-120 y Juan Pablo Sanz",
  referencia: "Edificio blanco, junto a la farmacia",
  paquete: "x1",
  acepta: true,
};

/* ------------------------------------------------------------- dinero */

test("formatoUSD usa coma decimal y punto de miles, como en Ecuador", () => {
  assert.equal(formatoUSD(2990), "$29,90");
  assert.equal(formatoUSD(0), "$0,00");
  assert.equal(formatoUSD(5), "$0,05");
  assert.equal(formatoUSD(123456), "$1.234,56");
  assert.equal(formatoUSD(100000), "$1.000,00");
});

test("ahorroPaquete calcula el ahorro real frente a comprar suelto", () => {
  const a = ahorroPaquete(PAQUETES[1], PAQUETES);
  assert.ok(a);
  assert.equal(a.porSeparadoCentavos, 5980);
  assert.equal(a.ahorroCentavos, 990);
  assert.equal(a.porcentaje, 17);
});

test("ahorroPaquete no inventa un ahorro cuando no lo hay", () => {
  assert.equal(ahorroPaquete(PAQUETES[0], PAQUETES), null);
  const sinDescuento: Paquete[] = [
    PAQUETES[0],
    { id: "x2", unidades: 2, nombre: "2 unidades", detalle: "", precioCentavos: 5980 },
  ];
  assert.equal(ahorroPaquete(sinDescuento[1], sinDescuento), null);
});

/* ------------------------------------------------------------ celular */

test("normalizarCelular acepta los formatos que escribe la gente", () => {
  for (const entrada of ["0991234567", "099 123 4567", "+593 99 123 4567", "593991234567", "991234567", "00593991234567"]) {
    assert.equal(normalizarCelular(entrada), "0991234567", `falló con "${entrada}"`);
  }
});

test("normalizarCelular rechaza lo que no es un celular ecuatoriano", () => {
  for (const malo of ["022345678", "09912345", "12345", "", null, undefined, "abcdefghij", "0891234567"]) {
    assert.equal(normalizarCelular(malo), null, `debió rechazar "${malo}"`);
  }
});

test("celularVisible agrupa los dígitos para leerlos de corrido", () => {
  assert.equal(celularVisible("0991234567"), "099 123 4567");
});

/* -------------------------------------------------------------- texto */

test("limpiarTexto quita caracteres de control y espacios repetidos", () => {
  assert.equal(limpiarTexto("  Juan   Pérez \n"), "Juan Pérez");
  assert.equal(limpiarTexto("a\u200bb"), "a b");
  assert.equal(limpiarTexto("x".repeat(300), 10), "x".repeat(10));
});

/* -------------------------------------------------------------- envío */

const ENVIO_GRATIS = { costoCentavos: 0, porProvincia: {}, sinCobertura: ["Galápagos"], dias: { min: 1, max: 3 }, plazo: "1 a 3 días hábiles" };

test("costoEnvio marca sin cobertura donde no hay contra entrega", () => {
  assert.deepEqual(costoEnvio("Galápagos", ENVIO_GRATIS), { estado: "sin-cobertura" });
  assert.deepEqual(costoEnvio("Pichincha", ENVIO_GRATIS), { estado: "definido", centavos: 0 });
});

test("costoEnvio respeta la excepción por provincia", () => {
  const conExcepcion = { ...ENVIO_GRATIS, porProvincia: { "Morona Santiago": 350 } };
  assert.deepEqual(costoEnvio("Morona Santiago", conExcepcion), { estado: "definido", centavos: 350 });
});

test("costoEnvio no inventa un valor cuando todavía no está confirmado", () => {
  const sinConfirmar = { ...ENVIO_GRATIS, costoCentavos: null };
  assert.deepEqual(costoEnvio("Guayas", sinConfirmar), { estado: "por-confirmar" });
  assert.equal(textoEnvio({ estado: "por-confirmar" }), "Por confirmar");
});

test("totalPedido suma el envío y deja el total en null si el envío no está definido", () => {
  const conEnvio = totalPedido(PAQUETES[0], "Pichincha", { ...ENVIO_GRATIS, costoCentavos: 300 });
  assert.equal(conEnvio.totalCentavos, 3290);
  assert.equal(textoTotal(conEnvio), "$32,90");

  const sinEnvio = totalPedido(PAQUETES[0], "Guayas", { ...ENVIO_GRATIS, costoCentavos: null });
  assert.equal(sinEnvio.totalCentavos, null);
  assert.equal(textoTotal(sinEnvio), "$29,90 + envío por confirmar");
});

test("textoEnvio dice Gratis solo cuando está confirmado en 0", () => {
  assert.equal(textoEnvio({ estado: "definido", centavos: 0 }), "Gratis");
  assert.equal(textoEnvio({ estado: "definido", centavos: 250 }), "$2,50");
});

/* --------------------------------------------------------- validación */

test("validarPedido acepta un pedido completo", () => {
  const r = validarPedido(VALIDO, PAQUETES);
  assert.equal(r.ok, true);
  assert.deepEqual(r.errores, {});
  assert.equal(r.paquete?.id, "x1");
  assert.equal(r.datos.celular, "0991234567");
});

test("validarPedido exige nombre y apellido", () => {
  assert.match(validarPedido({ ...VALIDO, nombre: "Juan" }, PAQUETES).errores.nombre ?? "", /apellido/i);
  assert.match(validarPedido({ ...VALIDO, nombre: "" }, PAQUETES).errores.nombre ?? "", /nombre/i);
});

test("validarPedido exige una provincia de la lista oficial", () => {
  assert.ok(validarPedido({ ...VALIDO, provincia: "Lima" }, PAQUETES).errores.provincia);
  assert.ok(validarPedido({ ...VALIDO, provincia: "" }, PAQUETES).errores.provincia);
  for (const p of PROVINCIAS) {
    if (p === "Galápagos") continue; // sin cobertura, se prueba aparte
    assert.equal(validarPedido({ ...VALIDO, provincia: p }, PAQUETES).errores.provincia, undefined, `falló ${p}`);
  }
});

test("validarPedido rechaza una provincia sin cobertura de contra entrega", () => {
  const r = validarPedido({ ...VALIDO, provincia: "Galápagos" }, PAQUETES);
  assert.equal(r.ok, false);
  assert.match(r.errores.provincia ?? "", /contra entrega/i);
});

test("validarPedido exige dirección y referencia utilizables", () => {
  assert.ok(validarPedido({ ...VALIDO, direccion: "Av. 1" }, PAQUETES).errores.direccion);
  assert.ok(validarPedido({ ...VALIDO, referencia: "aa" }, PAQUETES).errores.referencia);
  assert.ok(validarPedido({ ...VALIDO, ciudad: "Q" }, PAQUETES).errores.ciudad);
});

test("validarPedido exige aceptar los términos", () => {
  assert.ok(validarPedido({ ...VALIDO, acepta: false }, PAQUETES).errores.acepta);
  assert.equal(validarPedido({ ...VALIDO, acepta: "on" }, PAQUETES).errores.acepta, undefined);
});

test("validarPedido exige un paquete que exista", () => {
  assert.ok(validarPedido({ ...VALIDO, paquete: "x99" }, PAQUETES).errores.paquete);
});

/* ---------------------------------------------------- número de pedido */

test("numeroPedido usa la fecha de Ecuador y un alfabeto sin letras confusas", () => {
  const bytes = (n: number) => new Uint8Array(n).fill(0);
  // 03:00 UTC del 18 = 22:00 del 17 en Ecuador: el número debe decir 17.
  const n = numeroPedido(new Date("2026-12-18T03:00:00Z"), bytes);
  assert.equal(n, "RG-261217-AAAAA");
  assert.doesNotMatch(n.slice(10), /[01OI]/);
});

test("numeroPedido cambia con el azar", () => {
  const a = numeroPedido(new Date("2026-12-17T15:00:00Z"), (n) => new Uint8Array(n).fill(1));
  const b = numeroPedido(new Date("2026-12-17T15:00:00Z"), (n) => new Uint8Array(n).fill(2));
  assert.notEqual(a, b);
});

/* ------------------------------------------------------------ entrega */

test("rangoEntrega salta los fines de semana", () => {
  // Viernes 18 de diciembre de 2026 + 1 y 3 días hábiles → lunes 21 y miércoles 23.
  const r = rangoEntrega(new Date("2026-12-18T15:00:00Z"), { min: 1, max: 3 });
  assert.equal(r.desde.getUTCDay(), 1);
  assert.equal(r.desde.getUTCDate(), 21);
  assert.equal(r.hasta.getUTCDate(), 23);
  assert.match(textoRangoEntrega(r), /entre el lunes 21 y el miércoles 23 de diciembre/);
});

test("textoRangoEntrega cruza bien el cambio de mes", () => {
  const r = rangoEntrega(new Date("2026-12-30T15:00:00Z"), { min: 1, max: 2 });
  assert.match(textoRangoEntrega(r), /diciembre.*enero/);
});

/* ------------------------------------------------------------ mensaje */

test("mensajePedido incluye todo lo que hace falta para despachar", () => {
  const r = validarPedido(VALIDO, PAQUETES);
  assert.ok(r.paquete);
  const texto = mensajePedido({
    numero: "RG-261217-ABCDE",
    fecha: new Date("2026-12-17T15:00:00Z"),
    datos: r.datos,
    paquete: r.paquete,
  });
  for (const esperado of ["RG-261217-ABCDE", "Juan Pérez", "099 123 4567", "Pichincha", "Quito", "Av. Amazonas", "contra entrega"]) {
    assert.ok(texto.includes(esperado), `falta "${esperado}" en el mensaje`);
  }
});

test("enlaceWhatsapp codifica el mensaje y devuelve null sin número configurado", () => {
  assert.equal(enlaceWhatsapp("hola mundo", null), null);
  const url = enlaceWhatsapp("hola mundo", "593991234567");
  assert.equal(url, "https://wa.me/593991234567?text=hola%20mundo");
});

test("enlaceWhatsapp no se rompe con tildes ni saltos de línea", () => {
  const url = enlaceWhatsapp("Pedido\nDirección: Av. Amazonas", "593991234567");
  assert.ok(url?.includes("%0A"));
  assert.ok(url?.includes("Direcci%C3%B3n"));
});

/* ------------------------------------------------------- respaldo por correo */

test("cargaRespaldo trae todo lo necesario para despachar y un enlace para escribirle", () => {
  const r = validarPedido(VALIDO, PAQUETES);
  assert.ok(r.paquete);
  const carga = cargaRespaldo({ numero: "RG-261217-ABCDE", fecha: new Date("2026-12-17T15:00:00Z"), datos: r.datos, paquete: r.paquete });
  assert.equal(carga["Pedido"], "RG-261217-ABCDE");
  assert.equal(carga["Nombre"], "Juan Pérez");
  assert.equal(carga["Celular"], "099 123 4567");
  assert.equal(carga["Escribirle por WhatsApp"], "https://wa.me/593991234567");
  assert.equal(carga["Provincia"], "Pichincha");
  assert.ok(carga["Direccion"].includes("Amazonas"));
  assert.ok(carga["Mensaje"].includes("RG-261217-ABCDE"));
  for (const [clave, valor] of Object.entries(carga)) {
    assert.equal(typeof valor, "string", `${clave} no es texto`);
    assert.ok(valor.length > 0, `${clave} viene vacío`);
  }
});
