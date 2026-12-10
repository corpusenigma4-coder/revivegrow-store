/**
 * STORE CONFIGURATION — the single place to edit commercial data.
 *
 * Price, contact email, delivery promise, payment switch and tracking live here.
 * Values set to `null` are not confirmed yet: the site hides or flags them, and
 * `npm run pending` lists everything that is still missing before sales open.
 */

export const STORE = {
  brand: "REVIVE GROW",
  url: "https://revivegrow.store",
  locale: "en-GB",
  currency: "GBP",
  email: "corpusenigma4@gmail.com",

  /** Legal identity of the seller (required by UK distance-selling rules before taking orders). */
  legal: {
    /** Full legal name of the person or company that sells the goods. */
    traderName: null as string | null,
    /** Geographic address for consumer correspondence and returns. */
    address: null as string | null,
    /** Company number, if trading as a limited company. */
    companyNumber: null as string | null,
    /** VAT number, if VAT-registered. */
    vatNumber: null as string | null,
    /** Whether the advertised price includes VAT (null = not confirmed). */
    pricesIncludeVat: null as boolean | null,
  },

  delivery: {
    /** Confirmed delivery promise. */
    time: "3–5 working days",
    area: "United Kingdom",
    /** Delivery charge in pence (0 = free). null = not confirmed yet. */
    costPence: 0 as number | null,
    carrier: null as string | null,
    tracking: null as string | null,
  },

  returns: {
    /** Address customers send cancelled orders back to. */
    address: null as string | null,
    /** Who pays the cost of returning goods after a change-of-mind cancellation. */
    returnCostPaidBy: null as "customer" | "us" | null,
  },

  /**
   * PAYMENTS — disabled by default.
   * To go live: create the PayPal app, paste its public Client ID below, set `enabled: true`,
   * test in PayPal sandbox first (see src/scripts/payments.ts).
   */
  payments: {
    enabled: true,
    provider: "paypal" as const,
    /**
     * Public PayPal REST Client ID of the live "REVIVE GROW UK" app (not a secret).
     * The JS SDK runs in the browser, so this value is served to every visitor by design.
     * The client secret is NOT here and must never be added: a static site has nowhere to hide it.
     */
    paypalClientId: "BAAyFEswVJGKKBob0jmCA-EY0Npz6V5bcygq3nYMD_pWVSyF6pjLEiWJFqAkUuUZFi4d3Fwk-DLxRRRThs" as string | null,
    /** Show the card button rendered by PayPal (Visa etc.), when the PayPal account allows it. */
    cards: true,
  },

  /** Meta Pixel (dataset) reused from the existing REVIVE GROW ad account. Loads only after cookie consent. */
  metaPixelId: "963086536619387" as string | null,

  /** Maximum quantity per order in the basket. */
  maxQuantity: 10,
} as const;

/** Formats pence as GBP, e.g. 4260 → "£42.60". */
export function formatGBP(pence: number): string {
  return new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" }).format(pence / 100);
}

/** True when delivery is confirmed as free of charge. */
export function deliveryIsFree(): boolean {
  return STORE.delivery.costPence === 0;
}

/** Delivery charge for order summaries: "Free", "£3.99", or "To be confirmed". */
export function deliveryCostLabel(): string {
  const pence = STORE.delivery.costPence;
  if (pence === null) return "To be confirmed";
  return pence === 0 ? "Free" : formatGBP(pence);
}

/**
 * One-line delivery promise for banners and the buy box.
 * Says "Free" only when the charge is confirmed as 0 — never when it is still unknown.
 */
export function deliveryPromise(): string {
  return `${deliveryIsFree() ? "Free " : ""}UK delivery in ${STORE.delivery.time}`;
}
