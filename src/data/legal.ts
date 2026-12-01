/**
 * LEGAL PAGES — professional DRAFTS for review before sales open.
 * Structure follows GOV.UK guidance on the Consumer Contracts Regulations 2013 and the
 * Consumer Rights Act 2015, and ICO guidance on UK GDPR and PECR (cookies).
 * Anything not yet confirmed is rendered as a highlighted "To be confirmed" marker — never invented.
 */
import { STORE, formatGBP } from "../config/store";
import { path } from "../lib/path";

const P = (what: string) => `<span class="pending">To be confirmed: ${what}</span>`;
const v = (val: string | null | undefined, what: string) => (val ? val : P(what));
const email = `<a href="mailto:${STORE.email}">${STORE.email}</a>`;
const L = STORE.legal;
const trader = v(L.traderName, "seller's full legal name");
const address = v(L.address, "seller's geographic address");
const deliveryCost =
  STORE.delivery.costPence === null ? P("delivery charge") : STORE.delivery.costPence === 0 ? "free" : formatGBP(STORE.delivery.costPence);
const returnAddress = v(STORE.returns.address, "returns address");
const returnCost =
  STORE.returns.returnCostPaidBy === null
    ? P("who pays the cost of returning goods after a change-of-mind cancellation")
    : STORE.returns.returnCostPaidBy === "customer"
      ? "you will need to pay the cost of returning the goods to us"
      : "we will pay the cost of returning the goods";
const vat =
  L.pricesIncludeVat === null ? P("whether prices include VAT") : L.pricesIncludeVat ? "Prices include VAT." : "We are not VAT-registered, so no VAT is charged.";

export interface LegalPage { slug: string; title: string; intro: string; html: string }

export const LEGAL: LegalPage[] = [
  {
    slug: "shipping",
    title: "Shipping Policy",
    intro: "How and when your Christmas Wellness Gift Set reaches you.",
    html: `
<h2>Where we deliver</h2>
<p>We deliver to addresses in the ${STORE.delivery.area}.</p>
<h2>Delivery time</h2>
<p>Orders are delivered in <strong>${STORE.delivery.time}</strong>. Working days are Monday to Friday, excluding bank holidays.</p>
<p>Carrier: ${v(STORE.delivery.carrier, "delivery carrier")}. Tracking: ${v(STORE.delivery.tracking, "whether tracking is provided and how")}.</p>
<h2>Delivery charge</h2>
<p>Delivery charge: ${deliveryCost}. The total price, including any delivery charge, is always shown clearly before you pay.</p>
<h2>If your order is late or doesn't arrive</h2>
<p>If your order hasn't arrived within the time above, please email ${email}. Under the Consumer Rights Act 2015 the goods remain our responsibility until they are delivered to you, or to someone you've nominated to receive them.</p>
<h2>Damaged or incorrect items</h2>
<p>If anything arrives damaged, faulty or not as described, please contact us at ${email} with your order reference and, if possible, a photo. See our <a href="${path("/returns/")}">Returns &amp; Refunds Policy</a> for your rights.</p>`,
  },
  {
    slug: "returns",
    title: "Returns & Refunds Policy",
    intro: "Your right to change your mind, and what happens if something isn't right.",
    html: `
<h2>Changing your mind — 14-day right to cancel</h2>
<p>Because you buy from us online, you have the right to cancel your order within <strong>14 days</strong> without giving a reason, under the Consumer Contracts (Information, Cancellation and Additional Charges) Regulations 2013. The cancellation period ends 14 days after the day you (or someone you nominate) receive the goods.</p>
<h3>How to cancel</h3>
<p>Tell us clearly that you wish to cancel — for example by email to ${email} — including your name, order reference and delivery address. You may use the <a href="#cancellation-form">model cancellation form</a> below, but you don't have to.</p>
<h3>Sending the goods back</h3>
<p>Please send the goods back without undue delay and no later than 14 days after telling us you're cancelling, to: ${returnAddress}. If you cancel because you've changed your mind, ${returnCost}.</p>
<h3>Your refund</h3>
<p>We will refund the price you paid, including the standard delivery charge, within 14 days of receiving the goods back or of you providing evidence that you've sent them back, whichever is earlier. We'll refund using the same payment method you used.</p>
<p>You may handle the goods as you would in a shop to check them. If they have been handled beyond what's necessary to establish their nature, characteristics and functioning, we may reduce the refund to reflect any loss in value.</p>
<p>${P("whether any statutory exception applies to individual items (for example, sealed items that are unsealed after delivery and cannot be returned for health protection or hygiene reasons). No exception is applied until confirmed, and any that applies will be clearly stated before you buy.")}</p>

<h2>Faulty or not as described</h2>
<p>Under the Consumer Rights Act 2015, goods must be of satisfactory quality, fit for purpose and as described. If they aren't:</p>
<ul>
<li>within 30 days of delivery you can reject the goods and get a full refund;</li>
<li>after 30 days, you can ask for a repair or replacement, and if that doesn't work, a refund or price reduction;</li>
<li>we cover the cost of returning faulty goods.</li>
</ul>
<p>These rights are in addition to, and don't affect, your right to cancel above. To report a problem, email ${email}.</p>

<h2 id="cancellation-form">Model cancellation form</h2>
<p>Complete and return this form only if you wish to cancel. You can copy it into an email to ${email}.</p>
<div class="notice">
To: ${trader}, ${address}, ${STORE.email}<br/>
I/We hereby give notice that I/We cancel my/our contract of sale of the following goods: ______<br/>
Ordered on / received on: ______<br/>
Name of consumer(s): ______<br/>
Address of consumer(s): ______<br/>
Signature of consumer(s) (only if this form is notified on paper): ______<br/>
Date: ______
</div>`,
  },
  {
    slug: "privacy",
    title: "Privacy Policy",
    intro: "What personal information we collect, why, and your rights under UK data protection law.",
    html: `
<h2>Who we are</h2>
<p>The controller of your personal data is ${trader}, ${address}, trading as ${STORE.brand}. Contact: ${email}.</p>
<h2>What we collect and why</h2>
<ul>
<li><strong>Order details</strong> — your name, email address and delivery address, to take payment, deliver your order and send you order updates. Lawful basis: performance of a contract.</li>
<li><strong>Payment</strong> — payments are handled by PayPal. We receive confirmation of payment and the details needed to fulfil your order; we never see or store your card details. PayPal processes your data under its own privacy statement.</li>
<li><strong>Customer service</strong> — what you send us by email, to answer you. Lawful basis: our legitimate interest in helping customers.</li>
<li><strong>Advertising measurement</strong> — only if you accept optional cookies, the Meta Pixel records visits and actions on this site (such as viewing the product or adding it to the basket) to measure and improve our ads on Facebook and Instagram. Lawful basis: your consent, which you can withdraw at any time via “Cookie settings” in the footer.</li>
<li><strong>Your basket</strong> is saved in your own browser so it's still there when you come back. It isn't sent to us.</li>
</ul>
<h2>Who we share it with</h2>
<p>Only with those who help us run the shop: PayPal (payments), our delivery partner ${v(STORE.delivery.carrier, "carrier name")}, our fulfilment partner ${P("fulfilment partner")}, our email provider, and — only with your consent — Meta Platforms. We don't sell your personal data.</p>
<h2>International transfers</h2>
<p>Some providers (such as Meta and PayPal) may process data outside the UK. Where they do, they rely on safeguards recognised under UK data protection law. ${P("list of transfers and safeguards")}</p>
<h2>How long we keep it</h2>
<p>We keep order records for as long as needed for accounting and legal purposes (normally six years), then delete them. Customer-service emails are kept for ${P("retention period for emails")}.</p>
<h2>Your rights</h2>
<p>You have the right to access your personal data, to have it corrected or erased, to restrict or object to its use, to data portability, and to withdraw consent at any time. To use any of these rights, email ${email}. We'll respond within one month.</p>
<h2>Complaints</h2>
<p>If you're unhappy with how we've handled your data, please contact us first so we can put it right. You also have the right to complain to the Information Commissioner's Office (ICO): <a href="https://ico.org.uk/make-a-complaint/" rel="noopener">ico.org.uk/make-a-complaint</a>.</p>`,
  },
  {
    slug: "terms",
    title: "Terms & Conditions",
    intro: "The terms on which we sell the Christmas Wellness Gift Set to consumers in the UK.",
    html: `
<h2>About us</h2>
<p>This website is operated by ${trader}, trading as ${STORE.brand}. Address: ${address}. Email: ${email}.${L.companyNumber ? ` Company number: ${L.companyNumber}.` : ""}${L.vatNumber ? ` VAT number: ${L.vatNumber}.` : ""}</p>
<h2>The product</h2>
<p>The Christmas Wellness Gift Set contains one heating &amp; massage belt, one controller, one box of 5 single-use heating patches and one heart-shaped chocolate gift box. Product images are for illustration; the packaging may vary slightly. Please read the instructions supplied with each item before use.</p>
<h2>Price and payment</h2>
<p>The price is shown in pounds sterling (£). ${vat} Any delivery charge is shown before you pay. Payment is taken through PayPal (including card payments through PayPal where available) when you place your order.</p>
<h2>How the contract is formed</h2>
<p>When you place an order and payment is confirmed, we'll send you an order confirmation by email. The contract between us is formed when we send that confirmation. If we can't accept your order (for example because the item is out of stock), we'll tell you and you won't be charged, or you'll be refunded in full.</p>
<h2>Delivery</h2>
<p>We deliver within the ${STORE.delivery.area} in ${STORE.delivery.time}. See our <a href="${path("/shipping/")}">Shipping Policy</a>.</p>
<h2>Your right to cancel</h2>
<p>You can cancel within 14 days of receiving your goods. See our <a href="${path("/returns/")}">Returns &amp; Refunds Policy</a>, which forms part of these terms.</p>
<h2>Faulty goods</h2>
<p>We're under a legal duty to supply goods that are of satisfactory quality, fit for purpose and as described. Your legal rights under the Consumer Rights Act 2015 are not affected by these terms. For advice about your rights, contact Citizens Advice.</p>
<h2>Our responsibility to you</h2>
<p>If we fail to comply with these terms, we're responsible for loss or damage you suffer that is a foreseeable result of our breach. We don't exclude or limit our liability where it would be unlawful to do so, including for death or personal injury caused by our negligence, or for fraud.</p>
<h2>Complaints</h2>
<p>If you have a problem, please email ${email}. We aim to reply within ${P("response time")}.</p>
<h2>Law</h2>
<p>These terms are governed by the law of England and Wales. If you live in Scotland or Northern Ireland, you can also bring proceedings in your local courts.</p>`,
  },
  {
    slug: "cookies",
    title: "Cookie Policy",
    intro: "Which cookies and similar technologies we use, and how you choose.",
    html: `
<h2>Your choice</h2>
<p>When you first visit, we ask whether you accept optional advertising cookies. They stay switched off unless you choose “Accept”. You can change your mind at any time using “Cookie settings” in the footer.</p>
<h2>Strictly necessary storage (always on)</h2>
<ul>
<li><strong>rg-basket-v1</strong> (your browser's local storage) — remembers what's in your basket. Kept until you empty your basket or clear your browser data.</li>
<li><strong>rg-consent-v1</strong> (local storage) — remembers your cookie choice so we don't ask on every page.</li>
</ul>
<p>These don't track you and aren't shared with anyone.</p>
<h2>Optional advertising cookies (only with your consent)</h2>
<ul>
<li><strong>Meta Pixel</strong> (Meta Platforms Ireland Ltd) — cookies such as <code>_fbp</code> help us measure how our Facebook and Instagram ads perform, for example whether a visit led to someone adding the gift set to their basket. See Meta's privacy policy for how Meta uses this information.</li>
</ul>
<h2>Payments</h2>
<p>When checkout opens, PayPal may set its own cookies inside its payment window, which are needed to process your payment securely and are governed by PayPal's cookie statement.</p>
<h2>More information</h2>
<p>Questions? Email ${email}. See also our <a href="${path("/privacy/")}">Privacy Policy</a>.</p>`,
  },
];
