/**
 * Pruebas de la urgencia real: corte de despacho en hora de Ecuador y vigencia del stock.
 */
import test from "node:test";
import assert from "node:assert/strict";
import { estadoDespacho, formatoRestante, stockVigente } from "../../src/lib/urgencia.ts";

const DESPACHO = { horaCorte: 15, diasDespacho: [1, 2, 3, 4, 5, 6] as readonly number[] };
const STOCK = { disponible: 9 as number | null, actualizadoEl: "2026-12-17", diasValidez: 5, umbral: 30 };

test("antes del corte se despacha hoy y cuenta los segundos que faltan", () => {
  // Viernes 18/12/2026 14:00 en Ecuador = 19:00 UTC → falta 1 hora.
  assert.deepEqual(estadoDespacho(new Date("2026-12-18T19:00:00Z"), DESPACHO), { tipo: "hoy", segundos: 3600 });
});

test("pasado el corte, el despacho es mañana", () => {
  // Viernes 16:00 Ecuador → el sábado todavía se despacha.
  assert.deepEqual(estadoDespacho(new Date("2026-12-18T21:00:00Z"), DESPACHO), { tipo: "proximo", cuando: "mañana" });
});

test("el sábado tras el corte el siguiente despacho es el lunes", () => {
  assert.deepEqual(estadoDespacho(new Date("2026-12-19T21:00:00Z"), DESPACHO), { tipo: "proximo", cuando: "el lunes" });
});

test("el domingo no se despacha: sale el lunes, que es mañana", () => {
  assert.deepEqual(estadoDespacho(new Date("2026-12-20T15:00:00Z"), DESPACHO), { tipo: "proximo", cuando: "mañana" });
});

test("usa la fecha de Ecuador y no la de UTC", () => {
  // 03:00 UTC del sábado 19 = jueves... no: 22:00 del viernes 18 en Ecuador, ya pasó el corte.
  assert.deepEqual(estadoDespacho(new Date("2026-12-19T03:00:00Z"), DESPACHO), { tipo: "proximo", cuando: "mañana" });
});

test("sin días de despacho configurados no inventa uno", () => {
  assert.equal(estadoDespacho(new Date("2026-12-18T19:00:00Z"), { horaCorte: 15, diasDespacho: [] }), null);
});

test("formatoRestante", () => {
  assert.equal(formatoRestante(8040), "2 h 14 min");
  assert.equal(formatoRestante(3600), "1 h 00 min");
  assert.equal(formatoRestante(125), "2 min 5 s");
  assert.equal(formatoRestante(40), "40 s");
  assert.equal(formatoRestante(-5), "0 s");
});

test("el stock reciente se muestra", () => {
  const r = stockVigente(STOCK, new Date("2026-12-18T12:00:00Z"));
  assert.equal(r.mostrar, true);
  assert.equal(r.disponible, 9);
});

test("un stock viejo se oculta solo para no convertirse en una mentira", () => {
  assert.equal(stockVigente(STOCK, new Date("2026-12-25T12:00:00Z")).mostrar, false);
});

test("no se muestra stock sin dato, agotado ni por encima del umbral", () => {
  const ahora = new Date("2026-12-18T12:00:00Z");
  assert.equal(stockVigente({ ...STOCK, disponible: null }, ahora).mostrar, false);
  assert.equal(stockVigente({ ...STOCK, disponible: 0 }, ahora).mostrar, false);
  assert.equal(stockVigente({ ...STOCK, disponible: 31 }, ahora).mostrar, false);
});

test("una fecha mal escrita oculta el stock en vez de mostrarlo", () => {
  assert.equal(stockVigente({ ...STOCK, actualizadoEl: "ayer" }, new Date("2026-12-18T12:00:00Z")).mostrar, false);
});
