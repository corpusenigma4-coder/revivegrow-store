import { test } from "node:test";
import assert from "node:assert/strict";
import { STORE, formatGBP } from "../../src/config/store.ts";
import { PRODUCT } from "../../src/config/product.ts";
import { clampQty, eventParams, subtotalPence } from "../../src/scripts/cart.ts";
import { paymentsReady, totals, captureOutcome, capturedPence } from "../../src/scripts/payments.ts";

test("price is £42.60 in GBP", () => {
  assert.equal(PRODUCT.pricePence, 4260);
  assert.equal(formatGBP(PRODUCT.pricePence), "£42.60");
  assert.equal(STORE.currency, "GBP");
});

test("basket quantities are clamped and totals use the unit price", () => {
  assert.equal(clampQty(-3), 0);
  assert.equal(clampQty("2"), 2);
  assert.equal(clampQty(99), STORE.maxQuantity);
  assert.equal(subtotalPence(3), 12780);
  assert.equal(formatGBP(subtotalPence(3)), "£127.80");
});

test("Meta events carry GBP and the value of the quantity", () => {
  const p = eventParams(2);
  assert.equal(p.currency, "GBP");
  assert.equal(p.value, 85.2);
  assert.equal(p.num_items, 2);
});

test("payments are live: switched on, client id present, delivery charge known", () => {
  assert.equal(STORE.payments.enabled, true);
  assert.equal(typeof STORE.payments.paypalClientId, "string");
  assert.ok(STORE.payments.paypalClientId.length > 40, "a real PayPal client id is a long string");
  assert.notEqual(STORE.delivery.costPence, null, "paymentsReady() requires a known delivery charge");
  assert.equal(paymentsReady(), true);
});

test("the client secret is never part of the shipped config", () => {
  const serialised = JSON.stringify(STORE).toLowerCase();
  assert.ok(!serialised.includes("secret"), "no secret may be committed: the site is static and public");
});

test("free delivery means the customer pays only for the goods", () => {
  assert.deepEqual(totals(1), { items: 4260, delivery: 0, total: 4260 });
  assert.deepEqual(totals(3), { items: 12780, delivery: 0, total: 12780 });
});

test("a completed capture is treated as paid", () => {
  assert.deepEqual(captureOutcome("COMPLETED"), { kind: "paid" });
});

test("we never tell a buyer they were not charged unless PayPal says the payment failed", () => {
  // Statuses where money may have moved: the buyer must be warned off paying twice.
  for (const status of ["PENDING", "APPROVED", "SAVED"]) {
    const out = captureOutcome(status);
    assert.equal(out.kind, "unresolved", `${status} must not be reported as a clean failure`);
    assert.ok(!/have not been charged/i.test(out.message), `${status} must not claim the buyer was not charged`);
    assert.match(out.message, /do not pay twice/i);
  }
  // Statuses where PayPal is clear that nothing was taken.
  for (const status of ["DECLINED", "VOIDED", undefined, null, ""]) {
    const out = captureOutcome(status);
    assert.equal(out.kind, "failed");
    assert.match(out.message, /have not been charged/i);
  }
});

test("the amount recorded is the amount PayPal actually captured", () => {
  const paypalSays = (value: string) => ({ purchase_units: [{ payments: { captures: [{ amount: { value } }] } }] });
  assert.equal(capturedPence(paypalSays("42.60")), 4260);
  assert.equal(capturedPence(paypalSays("127.80")), 12780);
  // Anything unusable falls back to our own total rather than recording a wrong figure.
  assert.equal(capturedPence(paypalSays("nonsense")), null);
  assert.equal(capturedPence(paypalSays("0")), null);
  assert.equal(capturedPence({}), null);
  assert.equal(capturedPence(null), null);
});

import { REVIEWS, ratingSummary } from "../../src/data/reviews.ts";
test("rating is computed from real reviews only (none = no stars)", () => {
  assert.equal(ratingSummary([]), null);
  assert.equal(ratingSummary(REVIEWS) === null, REVIEWS.length === 0);
  const r = ratingSummary([
    { name: "A", rating: 5, text: "x", date: "2026-12-10", orderRef: "1" },
    { name: "B", rating: 4, text: "y", date: "2026-12-11", orderRef: "2" },
  ]);
  assert.deepEqual(r, { average: 4.5, count: 2 });
});
