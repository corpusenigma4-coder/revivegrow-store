/** FAQ — answers use confirmed information only. HTML allowed (rendered with set:html). */
import { STORE } from "../config/store";
import { PRODUCT } from "../config/product";
import { path } from "../lib/path";

const email = `<a href="mailto:${STORE.email}">${STORE.email}</a>`;

export const FAQ: { q: string; a: string }[] = [
  {
    q: "What's included in the gift set?",
    a: `One heating &amp; massage belt, its controller, a box of ${PRODUCT.patches.count} single-use heating patches and a heart-shaped box of chocolates — all presented together as one gift.`,
  },
  {
    q: "How do I use the heating belt?",
    a: "Fasten the adjustable strap comfortably around your waist, then use the controller to switch it on and choose warmth and massage. Please read and follow the instructions included in the box before first use.",
  },
  {
    q: "How do I use the heating patches?",
    a: "Each patch is single use. Open one pouch when you're ready to use it and follow the instructions printed on the pack.",
  },
  {
    q: "How long does delivery take?",
    a: `We deliver across the ${STORE.delivery.area} in ${STORE.delivery.time}. See our <a href="${path("/shipping/")}">Shipping Policy</a> for details.`,
  },
  {
    q: "What payment methods will be available?",
    a: STORE.payments.enabled
      ? "You can pay securely with PayPal, or by card (such as Visa) through PayPal's checkout. You don't need a PayPal account to pay by card where PayPal offers this option."
      : "We're preparing a secure checkout with PayPal, including card payments (such as Visa) through PayPal where available. Online checkout isn't open just yet.",
  },
  {
    q: "How can I contact customer support?",
    a: `Email us at ${email} and we'll get back to you as soon as we can.`,
  },
  {
    q: "What is your returns policy?",
    a: `If you change your mind, you can cancel your order within 14 days of receiving it, as set out in the Consumer Contracts Regulations. If anything arrives faulty, you also have rights under the Consumer Rights Act 2015. Read our <a href="${path("/returns/")}">Returns &amp; Refunds Policy</a>.`,
  },
];
