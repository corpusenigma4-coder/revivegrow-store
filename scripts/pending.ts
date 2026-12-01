/**
 * Lists the commercial and legal data still missing before sales can open.
 * For the owner only — never shown on the website. Run: npm run pending
 */
import { STORE } from "../src/config/store.ts";
import { PRODUCT } from "../src/config/product.ts";

const items: [boolean, string][] = [
  [!!STORE.legal.traderName, "Seller's full legal name (STORE.legal.traderName)"],
  [!!STORE.legal.address, "Seller's geographic address (STORE.legal.address)"],
  [STORE.legal.pricesIncludeVat !== null, "Whether £42.60 includes VAT / VAT registration (STORE.legal.pricesIncludeVat, vatNumber)"],
  [STORE.delivery.costPence !== null, "Delivery charge — 0 if free (STORE.delivery.costPence)"],
  [!!STORE.delivery.carrier, "Delivery carrier (STORE.delivery.carrier)"],
  [!!STORE.delivery.tracking, "Tracking details (STORE.delivery.tracking)"],
  [!!STORE.returns.address, "Returns address (STORE.returns.address)"],
  [STORE.returns.returnCostPaidBy !== null, "Who pays return postage on change-of-mind cancellations (STORE.returns.returnCostPaidBy)"],
  [!!PRODUCT.chocolates.ingredients && !!PRODUCT.chocolates.allergens, "Chocolate ingredients and allergens (PRODUCT.chocolates) — legally required before selling food online"],
  [PRODUCT.patches.warmthHours.confirmed, "Manufacturer confirmation of 'up to 8 hours of warmth' (PRODUCT.patches.warmthHours.confirmed)"],
  [!!STORE.payments.paypalClientId, "PayPal REST Client ID (STORE.payments.paypalClientId)"],
  [STORE.payments.enabled, "Payments switched on after sandbox test (STORE.payments.enabled)"],
];
const missing = items.filter(([ok]) => !ok);
console.log(missing.length ? `Pending before sales open (${missing.length}):` : "Nothing pending.");
for (const [, label] of missing) console.log(`  • ${label}`);
