# REVIVE GROW UK — Christmas Wellness Gift Set

Single-product shop for the UK, in British English and GBP, published at **https://revivegrow.store** (GitHub Pages).

> **Status: product showcase.** Basket works; **payments are switched off** (checkout shows
> "Checkout is not yet available."). Run `npm run pending` to see the data still needed before sales open.

The previous Ecuador landings (TESTO-GH, thermal belt) were replaced. They remain in the git history:
restore them with `git checkout 0c9f47b` (last commit before the UK store).

## Run it
```bash
npm ci
npm run dev        # http://localhost:4321
npm test           # unit tests + production build + browser tests (Playwright)
npm run pending    # what's missing before sales open
```

## Where to edit
| What | File |
|---|---|
| Price, email, delivery, legal identity, **payments switch**, Meta Pixel | `src/config/store.ts` |
| Product name, copy, contents, belt features, patches, chocolate ingredients/allergens | `src/config/product.ts` |
| FAQ | `src/data/faq.ts` |
| Shipping, Returns, Privacy, Terms, Cookies (drafts) | `src/data/legal.ts` |
| Payment integration (PayPal + cards) | `src/scripts/payments.ts` |

Unconfirmed values are `null`: the site never invents them — legal pages show a highlighted “To be confirmed”.

## Pages
`/` product · `/basket/` · `/checkout/` · `/order-confirmed/` · `/shipping/` · `/returns/` · `/privacy/` · `/terms/` · `/cookies/` · `/contact/`

## Media
- Originals: `assets-sources/uk-gift-set/` (kept untouched). Files marked `NOT-USED` are not published (see below).
- Site images (WebP/AVIF generated at build): `src/assets/img/`
- Compressed 9:16 videos (H.264, no audio) and posters: `public/media/`

Not published, and why:
- `03-controller-feature-callouts` — claims (3 massage intensities, auto shutdown, USB-C charging) not yet confirmed.
- `06-patches-in-heart-box` — shows the patches in the chocolate box packaging (contradicts the real patch box).
- `07-patches-on-skin` — shows a patch applied directly on skin; usage must follow the pack instructions.
- Hero image `01` is published cropped, without its bottom icon bar (“24h Long-Lasting Relief” contradicts “up to 8 hours”; “Trusted Quality” is an unverified badge).

## Tracking (Meta Pixel 963086536619387)
Loaded **only after the visitor clicks Accept** on the cookie bar (UK PECR). Events: `PageView`, `ViewContent`,
`AddToCart`, `InitiateCheckout` (GBP, value of the quantity). `Purchase` is sent only from `payments.ts` after
PayPal confirms a captured payment.

## Turning payments on
1. PayPal Business account → developer dashboard → REST app → copy the **Client ID** (public).
2. `src/config/store.ts`: set `payments.paypalClientId`, `delivery.costPence` and `payments.enabled: true`.
3. Test with a **sandbox** Client ID first, then switch to the live one.
4. The site is static, so the PayPal order is created in the browser: check each payment's amount in PayPal before dispatching.

## Publishing
Every push to `main` builds and deploys to GitHub Pages (`.github/workflows/pages.yml`); the custom domain
`revivegrow.store` and HTTPS are set in the repository's Pages settings.
