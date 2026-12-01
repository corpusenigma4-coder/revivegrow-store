/**
 * THE PRODUCT — Christmas Wellness Gift Set.
 * Only confirmed information is published. Anything awaiting confirmation is kept
 * here with `confirmed: false` (or `null`) and is not shown on the site.
 */

export const PRODUCT = {
  id: "christmas-wellness-gift-set",
  sku: "RG-XMAS-GIFTSET",
  name: "Christmas Wellness Gift Set",
  tagline: "A little warmth. A little comfort. A little love.",
  description: "Three thoughtfully chosen essentials, beautifully brought together for her.",
  pricePence: 4260,

  /** What is in the box (confirmed by the brand). */
  contents: [
    { qty: 1, item: "Heating & massage belt" },
    { qty: 1, item: "Controller" },
    { qty: 1, item: "Box of 5 heating patches" },
    { qty: 1, item: "Heart-shaped chocolate gift box" },
  ],

  belt: {
    /** Confirmed functions only. */
    features: [
      { title: "Soothing warmth", text: "Gentle heat that settles in and stays cosy." },
      { title: "Massage function", text: "A relaxing massage at the touch of a button." },
      { title: "Adjustable fit", text: "An elastic strap that adjusts to your waist." },
      { title: "Easy-to-use controller", text: "Clear buttons and a simple display." },
    ],
  },

  patches: {
    count: 5,
    singleUse: true,
    extraCoverage: true,
    /** "Up to 8 hours of warmth" — publish only once the manufacturer confirms it. */
    warmthHours: { value: 8, confirmed: false },
  },

  chocolates: {
    /** Full ingredients and allergens. Must be published before sales open (UK food information rules). */
    ingredients: null as string | null,
    allergens: null as string | null,
    netWeight: null as string | null,
    bestBefore: null as string | null,
  },
} as const;
