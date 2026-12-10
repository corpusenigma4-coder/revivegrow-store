# REVIVE GROW UK — Christmas Wellness Gift Set

Single-product shop for the UK, in British English and GBP, published at **https://revivegrow.store** (GitHub Pages).

> **Status: taking payments.** Basket and checkout work; **PayPal is live** (PayPal button plus a card
> button for buyers without a PayPal account), and **UK delivery is free**. Run `npm run pending` to see
> the data still missing — most of it is legal copy that must be filled in for the shop to be compliant.
>
> The site is static, so PayPal orders are created in the browser: **check the amount of every payment in
> PayPal before dispatching.**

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

## Payments (live)
Live PayPal app **REVIVE GROW UK**. Its Client ID sits in `src/config/store.ts`; that value is public by
design, because the PayPal JS SDK runs in the visitor's browser. The **client secret is not in this repo and
must never be added** — a static site has nowhere to keep it, and this repository is public.

To switch the app or roll the credential: replace `payments.paypalClientId` with the new Client ID from the
developer dashboard (**Apps & Credentials**, with the toggle on **Live**). Setting `payments.enabled: false`
takes the checkout offline again without removing anything.

Because the order is created client-side, **verify the amount and items of every payment in PayPal before
dispatching.**

## Publishing
Every push to `main` builds and deploys to GitHub Pages (`.github/workflows/pages.yml`); the custom domain
`revivegrow.store` and HTTPS are set in the repository's Pages settings.
