/**
 * Cookie consent + Meta Pixel.
 *
 * UK PECR / UK GDPR: the Meta Pixel sets non-essential cookies, so it is only loaded
 * after the visitor clicks "Accept". Until then nothing is sent to Meta.
 * Commercial events always use GBP and the value of the quantity involved.
 * `Purchase` is sent only by the payments module after a payment is confirmed (see payments.ts).
 */
import { STORE } from "../config/store.ts";

export type Consent = "granted" | "denied";
const KEY = "rg-consent-v1";

type Fbq = ((...args: unknown[]) => void) & { callMethod?: (...a: unknown[]) => void; queue?: unknown[]; loaded?: boolean; version?: string; push?: unknown };
declare global { interface Window { fbq?: Fbq; _fbq?: Fbq } }

export function getConsent(): Consent | null {
  try {
    const v = localStorage.getItem(KEY);
    return v === "granted" || v === "denied" ? v : null;
  } catch { return null; }
}

function saveConsent(v: Consent) {
  try { localStorage.setItem(KEY, v); } catch { /* storage blocked: the choice lasts for this page only */ }
}

let pending: Array<[string, Record<string, unknown> | undefined]> = [];
let loaded = false;

function loadPixel() {
  if (loaded || !STORE.metaPixelId) return;
  loaded = true;
  /* Official Meta base code, unchanged in behaviour. No advanced matching (no personal data is sent). */
  const w = window;
  if (!w.fbq) {
    const n: Fbq = function (...args: unknown[]) { n.callMethod ? n.callMethod(...args) : n.queue!.push(args); } as Fbq;
    w.fbq = n; if (!w._fbq) w._fbq = n;
    n.push = n; n.loaded = true; n.version = "2.0"; n.queue = [];
    const s = document.createElement("script");
    s.async = true; s.src = "https://connect.facebook.net/en_US/fbevents.js";
    document.head.appendChild(s);
  }
  w.fbq!("init", STORE.metaPixelId);
  w.fbq!("track", "PageView");
  pending.forEach(([e, p]) => w.fbq!("track", e, p));
  pending = [];
}

/** Sends a standard event if consent was given; otherwise holds it until the visitor decides on this page. */
export function track(event: string, params?: Record<string, unknown>) {
  const c = getConsent();
  if (c === "granted" && loaded) window.fbq?.("track", event, params);
  else if (c !== "denied") pending.push([event, params]);
}

function showBar(show: boolean) {
  const bar = document.getElementById("consent");
  if (bar) bar.hidden = !show;
}

export function initConsent() {
  const c = getConsent();
  if (c === "granted") loadPixel();
  else if (c === null) showBar(true);

  document.getElementById("consent-accept")?.addEventListener("click", () => {
    saveConsent("granted"); showBar(false); loadPixel();
  });
  document.getElementById("consent-reject")?.addEventListener("click", () => {
    saveConsent("denied"); showBar(false); pending = [];
  });
  document.querySelectorAll("[data-cookie-settings]").forEach((b) =>
    b.addEventListener("click", () => {
      showBar(true);
      document.getElementById("consent-accept")?.focus();
    }),
  );
}
