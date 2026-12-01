/**
 * Basket for a single product. Kept in the visitor's browser (localStorage); nothing is sent anywhere.
 * If storage is blocked (private mode), the basket still works for the current page.
 */
import { STORE } from "../config/store.ts";
import { PRODUCT } from "../config/product.ts";

const KEY = "rg-basket-v1";
let memory = 0;

export function clampQty(n: unknown): number {
  const v = Math.floor(Number(n));
  if (!Number.isFinite(v) || v < 0) return 0;
  return Math.min(v, STORE.maxQuantity);
}

export function getQty(): number {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return clampQty(JSON.parse(raw)?.[PRODUCT.id]);
  } catch { /* fall back to memory */ }
  return memory;
}

export function setQty(n: number) {
  const q = clampQty(n);
  memory = q;
  try {
    if (q > 0) localStorage.setItem(KEY, JSON.stringify({ [PRODUCT.id]: q }));
    else localStorage.removeItem(KEY);
  } catch { /* memory only */ }
  renderCount();
  document.dispatchEvent(new CustomEvent("basket:change", { detail: { qty: q } }));
}

export function addQty(n: number) { setQty(getQty() + n); }

export function subtotalPence(qty = getQty()): number { return qty * PRODUCT.pricePence; }

/** Event parameters for Meta: GBP and the value of the quantity involved. */
export function eventParams(qty: number) {
  return {
    content_ids: [PRODUCT.sku],
    content_name: PRODUCT.name,
    content_type: "product",
    contents: [{ id: PRODUCT.sku, quantity: qty }],
    num_items: qty,
    value: Number(((qty * PRODUCT.pricePence) / 100).toFixed(2)),
    currency: "GBP",
  };
}

export function renderCount() {
  const q = getQty();
  document.querySelectorAll<HTMLElement>("[data-basket-count]").forEach((el) => {
    el.textContent = String(q);
    el.toggleAttribute("data-empty", q === 0);
  });
  document.querySelectorAll<HTMLElement>("[data-basket-label]").forEach((el) => {
    el.setAttribute("aria-label", `Basket, ${q} ${q === 1 ? "item" : "items"}`);
  });
}
