/**
 * CUSTOMER REVIEWS — genuine reviews only.
 *
 * Add a review here only when it comes from a real customer who bought and received the gift set,
 * with their permission, word for word (no edits that change the meaning). In the UK, fake or
 * invented reviews, ratings and customer numbers are banned by the Digital Markets, Competition and
 * Consumers Act 2024 (CMA can fine directly). Keep the source (order number, email) on file.
 *
 * While this list is empty, the site shows no stars, no rating and no reviews section.
 * As soon as reviews are added, the average rating (e.g. "4.9 ★ · 12 reviews") appears under the
 * product name and links to the reviews section.
 */
export interface Review {
  /** First name + initial, as the customer agreed to show it. */
  name: string;
  rating: 1 | 2 | 3 | 4 | 5;
  /** The customer's words, unedited. */
  text: string;
  /** Short title, if the customer wrote one. */
  title?: string;
  /** ISO date the review was received, e.g. "2026-12-18". */
  date: string;
  /** Internal reference (order number) — not shown on the site. */
  orderRef: string;
}

export const REVIEWS: Review[] = [];

export function ratingSummary(list: Review[] = REVIEWS) {
  if (!list.length) return null;
  const avg = list.reduce((s, r) => s + r.rating, 0) / list.length;
  return { average: Math.round(avg * 10) / 10, count: list.length };
}
