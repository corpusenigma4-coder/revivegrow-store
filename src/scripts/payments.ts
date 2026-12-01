/**
 * PAYMENTS MODULE — PayPal Checkout (PayPal + card buttons). DISABLED BY DEFAULT.
 *
 * Activation checklist (see README):
 *   1. Create a PayPal REST app (Business account) and copy its public Client ID.
 *   2. In src/config/store.ts set payments.paypalClientId and payments.enabled = true,
 *      and confirm delivery.costPence (0 for free delivery).
 *   3. Test end to end with a PayPal *sandbox* Client ID before switching to the live one.
 *
 * Notes
 * - The site is static (GitHub Pages), so the order is created with the PayPal JS SDK in the browser.
 *   Always check the amount and items of each payment in PayPal before dispatching.
 * - No card or bank data ever touches this site: PayPal renders and processes the card form.
 * - `onPaid` is only called after PayPal confirms the capture (status COMPLETED). That is the only
 *   place where the Meta `Purchase` event is sent.
 */
import { STORE } from "../config/store.ts";
import { PRODUCT } from "../config/product.ts";

export interface Customer {
  fullName: string;
  email: string;
  address1: string;
  address2: string;
  town: string;
  postcode: string;
  countryCode: "GB";
}

export interface PaidOrder { orderId: string; qty: number; totalPence: number; email: string }

export interface MountOptions {
  paypalEl: HTMLElement;
  cardEl: HTMLElement;
  /** Returns the current quantity and validated customer details, or null if the form is not valid yet. */
  getOrder: () => { qty: number; customer: Customer } | null;
  onPaid: (order: PaidOrder) => void;
  onError: (message: string) => void;
}

/** Payments can be offered only when switched on, configured and the delivery charge is known. */
export function paymentsReady(): boolean {
  return STORE.payments.enabled && !!STORE.payments.paypalClientId && STORE.delivery.costPence !== null;
}

export function totals(qty: number) {
  const items = qty * PRODUCT.pricePence;
  const delivery = STORE.delivery.costPence ?? 0;
  return { items, delivery, total: items + delivery };
}

const money = (pence: number) => (pence / 100).toFixed(2);

type PayPalNS = {
  FUNDING: { PAYPAL: string; CARD: string };
  Buttons: (o: Record<string, unknown>) => { isEligible: () => boolean; render: (el: HTMLElement) => Promise<void> };
};

function loadSdk(): Promise<PayPalNS> {
  const w = window as unknown as { paypal?: PayPalNS };
  if (w.paypal) return Promise.resolve(w.paypal);
  return new Promise((resolve, reject) => {
    const s = document.createElement("script");
    const q = new URLSearchParams({
      "client-id": STORE.payments.paypalClientId!,
      currency: STORE.currency,
      intent: "capture",
      components: "buttons,funding-eligibility",
      ...(STORE.payments.cards ? { "enable-funding": "card" } : {}),
      locale: "en_GB",
    });
    s.src = `https://www.paypal.com/sdk/js?${q}`;
    s.async = true;
    s.onload = () => (w.paypal ? resolve(w.paypal) : reject(new Error("PayPal did not load")));
    s.onerror = () => reject(new Error("PayPal could not be reached"));
    document.head.appendChild(s);
  });
}

/** Renders the PayPal and card buttons. Returns false when payments are disabled. */
export async function mountPayments(opts: MountOptions): Promise<boolean> {
  if (!paymentsReady()) return false;
  const paypal = await loadSdk();

  const common = {
    style: { shape: "pill", height: 50, label: "pay" },
    onClick: (_: unknown, actions: { reject: () => void; resolve: () => void }) => {
      if (!opts.getOrder()) { opts.onError("Please complete your delivery details first."); return actions.reject(); }
      return actions.resolve();
    },
    createOrder: (_: unknown, actions: { order: { create: (o: unknown) => Promise<string> } }) => {
      const o = opts.getOrder()!;
      const t = totals(o.qty);
      const c = o.customer;
      return actions.order.create({
        intent: "CAPTURE",
        purchase_units: [{
          reference_id: PRODUCT.sku,
          description: PRODUCT.name,
          amount: {
            currency_code: STORE.currency,
            value: money(t.total),
            breakdown: {
              item_total: { currency_code: STORE.currency, value: money(t.items) },
              shipping: { currency_code: STORE.currency, value: money(t.delivery) },
            },
          },
          items: [{ name: PRODUCT.name, sku: PRODUCT.sku, quantity: String(o.qty), category: "PHYSICAL_GOODS",
            unit_amount: { currency_code: STORE.currency, value: money(PRODUCT.pricePence) } }],
          shipping: {
            name: { full_name: c.fullName },
            address: { address_line_1: c.address1, address_line_2: c.address2 || undefined, admin_area_2: c.town, postal_code: c.postcode, country_code: c.countryCode },
          },
        }],
        payer: { email_address: c.email },
        application_context: { shipping_preference: "SET_PROVIDED_ADDRESS", brand_name: STORE.brand, user_action: "PAY_NOW" },
      });
    },
    onApprove: async (data: { orderID: string }, actions: { order: { capture: () => Promise<{ status: string; id: string }> } }) => {
      const o = opts.getOrder();
      const result = await actions.order.capture();
      if (result.status !== "COMPLETED" || !o) { opts.onError("The payment was not completed. You have not been charged."); return; }
      opts.onPaid({ orderId: result.id || data.orderID, qty: o.qty, totalPence: totals(o.qty).total, email: o.customer.email });
    },
    onError: () => opts.onError("Something went wrong with the payment. You have not been charged — please try again."),
  };

  const pp = paypal.Buttons({ ...common, fundingSource: paypal.FUNDING.PAYPAL });
  if (pp.isEligible()) await pp.render(opts.paypalEl);
  if (STORE.payments.cards) {
    const card = paypal.Buttons({ ...common, fundingSource: paypal.FUNDING.CARD });
    if (card.isEligible()) await card.render(opts.cardEl);
  }
  return true;
}
