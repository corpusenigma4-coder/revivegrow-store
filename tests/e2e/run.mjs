/**
 * Browser tests (Chromium/Playwright) against the production build served by `astro preview`.
 * Covers: price, gallery, viewer, videos (lazy), FAQ, basket, checkout (PayPal live), cookie consent
 * gating the Meta Pixel, legal pages, no horizontal scroll at 360–1440 px, and screenshots.
 */
import { spawn, spawnSync } from "node:child_process";
import { mkdirSync } from "node:fs";
import assert from "node:assert/strict";
import { chromium, devices } from "playwright";

const PORT = 4329;
const BASE = `http://127.0.0.1:${PORT}`;
const OUT = process.env.SCREENSHOTS_DIR ?? "screenshots";
mkdirSync(OUT, { recursive: true });

// Astro keeps preview servers running in the background: stop any previous one so we test this build.
const stop = () => spawnSync("npx", ["astro", "preview", "stop"], { stdio: "ignore" });
stop();
const server = spawn("npx", ["astro", "preview", "--port", String(PORT), "--host", "127.0.0.1"], { stdio: "pipe" });
const ready = async () => {
  for (let i = 0; i < 60; i++) {
    try { if ((await fetch(BASE)).ok) return; } catch {}
    await new Promise((r) => setTimeout(r, 500));
  }
  throw new Error("Preview server did not start");
};

let failures = 0;
const t = async (name, fn) => {
  try { await fn(); console.log(`✔ ${name}`); }
  catch (e) { failures++; console.error(`✖ ${name}\n  ${e.stack?.split("\n").slice(0, 4).join("\n  ")}`); }
};

try {
  await ready();
  const browser = await chromium.launch();
  const open = async (opts = { ...devices["iPhone 13"] }) => {
    const ctx = await browser.newContext({ ...opts, locale: "en-GB" });
    const fb = [];
    // Never reach Meta or PayPal from tests; record attempts instead.
    await ctx.route(/facebook\.(net|com)|paypal\.com/, (r) => { fb.push(r.request().url()); r.abort(); });
    const page = await ctx.newPage();
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => { if (m.type() === "error" && !/ERR_FAILED|net::/.test(m.text())) errors.push(m.text()); });
    return { ctx, page, errors, fb };
  };
  const scrollAll = async (page) => {
    for (let y = 0; y < 14000; y += 500) { await page.evaluate((v) => window.scrollTo(0, v), y); await page.waitForTimeout(40); }
    await page.waitForTimeout(400);
  };

  await t("home: product, price, English, no payment logos", async () => {
    const { ctx, page, errors } = await open();
    await page.goto(BASE + "/");
    assert.equal(await page.locator("h1").innerText(), "Christmas Wellness Gift Set");
    assert.match(await page.locator(".buy__amount").innerText(), /£42\.60/);
    assert.equal(await page.locator("html").getAttribute("lang"), "en-GB");
    const text = (await page.locator("body").innerText()).toLowerCase();
    for (const w of [" envío", " pedido", " pago ", "cinturón", "testo", "ecuador", "whatsapp", "black friday", "reviews", "★"]) assert.ok(!text.includes(w), `unexpected "${w}"`);
    assert.equal(await page.locator('img[alt*="PayPal" i], img[alt*="visa" i]').count(), 0);
    assert.deepEqual(errors, []);
    await ctx.close();
  });

  await t("gallery: dots move slides, viewer opens and closes", async () => {
    const { ctx, page } = await open();
    await page.goto(BASE + "/");
    await page.locator("[data-dot='2']").click();
    await page.waitForTimeout(700);
    assert.equal(await page.locator("[data-dot='2']").getAttribute("aria-selected"), "true");
    await page.locator("[data-zoom]").click();
    await page.waitForTimeout(300);
    assert.ok(await page.locator("[data-viewer]").evaluate((d) => d.open));
    await page.locator("[data-close]").click();
    assert.ok(!(await page.locator("[data-viewer]").evaluate((d) => d.open)));
    await ctx.close();
  });

  await t("videos: lazy, muted, inline, load on scroll", async () => {
    const { ctx, page } = await open();
    await page.goto(BASE + "/");
    const before = await page.$$eval("video", (vs) => vs.map((v) => v.getAttribute("src")));
    assert.deepEqual(before, [null, null, null], "videos must not load up front");
    const attrs = await page.$$eval("video", (vs) => vs.map((v) => v.muted && v.hasAttribute("playsinline") && v.loop));
    assert.ok(attrs.every(Boolean));
    await page.locator("video").first().scrollIntoViewIfNeeded();
    await page.waitForTimeout(1200);
    assert.ok(await page.locator("video").first().getAttribute("src"));
    const dims = await page.locator("video").first().evaluate((v) => v.videoWidth / v.videoHeight);
    assert.ok(Math.abs(dims - 9 / 16) < 0.01, `9:16 expected, got ${dims}`);
    await ctx.close();
  });

  await t("before/after slider follows the finger", async () => {
    const { ctx, page } = await open();
    await page.goto(BASE + "/");
    const ba = page.locator("[data-ba]");
    await ba.scrollIntoViewIfNeeded();
    await page.waitForTimeout(400);
    const box = await ba.boundingBox();
    await page.mouse.move(box.x + box.width * 0.5, box.y + box.height / 2);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width * 0.2, box.y + box.height / 2, { steps: 5 });
    await page.mouse.up();
    const pos = await ba.evaluate((e) => parseFloat(e.style.getPropertyValue("--pos")));
    assert.ok(pos > 15 && pos < 25, `pos ${pos}`);
    await ba.locator("input").focus();
    await page.keyboard.press("ArrowRight");
    assert.ok(await ba.evaluate((e) => parseFloat(e.style.getPropertyValue("--pos"))) > pos);
    assert.equal(await page.locator(".rating").count(), 0, "no stars without real reviews");
    assert.equal(await page.locator("#reviews").count(), 0);
    await ctx.close();
  });

  await t("FAQ opens", async () => {
    const { ctx, page } = await open();
    await page.goto(BASE + "/");
    const d = page.locator(".faq details").first();
    await d.locator("summary").click();
    assert.ok(await d.evaluate((e) => e.open));
    await ctx.close();
  });

  await t("basket: add, change quantity, subtotal, remove", async () => {
    const { ctx, page } = await open();
    await page.goto(BASE + "/");
    await page.locator("[data-step='1']").first().click();
    await page.locator("[data-add='form']").click();
    await page.waitForURL("**/basket/");
    assert.equal(await page.locator("[data-qty]").innerText(), "2");
    assert.equal(await page.locator("[data-subtotal]").innerText(), "£85.20");
    assert.equal(await page.locator("[data-basket-count]").innerText(), "2");
    await page.locator(".line [data-step='1']").click();
    assert.equal(await page.locator("[data-subtotal]").innerText(), "£127.80");
    await page.screenshot({ path: `${OUT}/basket-390.png`, fullPage: true });
    await page.locator("[data-remove]").click();
    assert.ok(await page.locator("[data-when-empty]").isVisible());
    await ctx.close();
  });

  await t("checkout: payments on, PayPal requested with the live client id, safe fallback when it cannot load", async () => {
    const { ctx, page, fb } = await open();
    await page.goto(BASE + "/");
    await page.locator("[data-add='form']").click();
    await page.waitForURL("**/basket/");
    await page.goto(BASE + "/checkout/");

    // The "not yet available" copy belongs to the switched-off state and must be gone.
    assert.equal(await page.getByText("Checkout is not yet available.", { exact: true }).count(), 0);
    assert.ok(await page.locator(".pay-secure").isVisible(), "the secure-payment line must be shown");

    // Delivery is confirmed as free, so the total is final — no "+ delivery" placeholder.
    assert.equal(await page.locator("[data-total]").innerText(), "£42.60");
    assert.equal(await page.locator(".totals dd[data-free]").innerText(), "Free");

    // On a phone the summary is below the buttons, so the amount must also sit next to them.
    assert.equal(await page.locator("[data-total-inline]").innerText(), "£42.60");

    // Reassurances are visible without scrolling past the buttons, and only claim what is backed up.
    const assure = page.locator(".assure");
    assert.equal(await assure.locator("li").count(), 4);
    const assureText = await assure.innerText();
    assert.match(assureText, /Handled by PayPal/);
    assert.match(assureText, /never see your card number/i);
    assert.match(assureText, /Free delivery/);
    assert.match(assureText, /14 days to change your mind/);
    assert.match(assureText, new RegExp("corpusenigma4@gmail\\.com"));

    // One less thing to fill in: the only country we deliver to is stated, not selected.
    assert.equal(await page.locator("#f-country").count(), 0, "the single-option country select must be gone");
    assert.match(await page.locator(".field-static").innerText(), /United Kingdom/);

    // The SDK request is intercepted and aborted by the harness, so this asserts what the
    // browser asked PayPal for — never a real call.
    const sdk = fb.find((u) => u.includes("/sdk/js"));
    assert.ok(sdk, "the PayPal JS SDK must be requested on the checkout page");
    assert.match(sdk, /client-id=BAAyFEsw/, "the live client id must be the one sent to PayPal");
    assert.match(sdk, /currency=GBP/);
    assert.match(sdk, /intent=capture/);
    assert.ok(!/secret/i.test(sdk), "no secret may ever appear in the SDK URL");

    // With PayPal unreachable the page must say so instead of leaving a dead button.
    await page.locator("[data-pay-unavailable]").waitFor({ state: "visible", timeout: 10_000 });

    await page.fill("#f-postcode", "sw1a1aa");
    await page.locator("#f-postcode").blur();
    assert.equal(await page.inputValue("#f-postcode"), "SW1A 1AA");

    await page.fill("#f-email", "nope");
    await page.locator("#f-email").blur();
    assert.match(await page.locator("#e-email").innerText(), /valid email/);
    // The error must clear while they type the fix, not only after leaving the field again.
    await page.fill("#f-email", "someone@example.com");
    assert.equal(await page.locator("#e-email").innerText(), "");
    assert.equal(await page.locator("#f-email").getAttribute("aria-invalid"), "false");

    await page.screenshot({ path: `${OUT}/checkout-390.png`, fullPage: true });
    await ctx.close();
  });

  await t("basket: shows the grand total the buyer will actually pay", async () => {
    const { ctx, page } = await open();
    await page.goto(BASE + "/");
    await page.locator("[data-add='form']").click();
    await page.waitForURL("**/basket/");
    assert.equal(await page.locator("[data-subtotal]").innerText(), "£42.60");
    assert.equal(await page.locator(".totals dd[data-free]").innerText(), "Free");
    assert.equal(await page.locator("[data-total]").innerText(), "£42.60");
    await page.locator('[data-step="1"]').click();
    assert.equal(await page.locator("[data-total]").innerText(), "£85.20");
    await ctx.close();
  });

  await t("consent: Meta Pixel only after Accept; Purchase never sent", async () => {
    const { ctx, page, fb } = await open();
    await page.goto(BASE + "/");
    await page.waitForTimeout(500);
    assert.ok(await page.locator("#consent").isVisible());
    assert.equal(fb.length, 0, "no Meta request before consent");
    await page.locator("#consent-accept").click();
    await page.waitForTimeout(500);
    assert.ok(fb.some((u) => u.includes("fbevents.js")), "pixel loads after Accept");
    const calls = await page.evaluate(() => (window.fbq?.queue ?? []).map((a) => [a[0], a[1]]));
    assert.ok(calls.some(([m, e]) => m === "track" && e === "ViewContent"));
    assert.ok(!calls.some(([, e]) => e === "Purchase"));
    await page.reload();
    assert.ok(!(await page.locator("#consent").isVisible()), "choice remembered");
    await ctx.close();

    const r = await open();
    await r.page.goto(BASE + "/");
    await r.page.locator("#consent-reject").click();
    await r.page.locator("[data-add='form']").click();
    await r.page.waitForURL("**/basket/");
    assert.equal(r.fb.length, 0, "nothing sent after Reject");
    await r.ctx.close();
  });

  await t("legal pages and contact load", async () => {
    const { ctx, page } = await open();
    for (const p of ["shipping", "returns", "privacy", "terms", "cookies", "contact"]) {
      const res = await page.goto(`${BASE}/${p}/`);
      assert.equal(res.status(), 200, p);
      assert.ok((await page.locator("h1").innerText()).length > 3);
    }
    assert.ok(await page.locator(`a[href="mailto:corpusenigma4@gmail.com"]`).first().isVisible());
    await ctx.close();
  });

  for (const w of [360, 390, 430, 768, 1440]) {
    await t(`no horizontal scroll + screenshot at ${w}px`, async () => {
      const mobile = w < 768;
      const { ctx, page } = await open({ viewport: { width: w, height: mobile ? 844 : 900 }, deviceScaleFactor: 1, isMobile: mobile, hasTouch: mobile });
      await page.goto(BASE + "/");
      await page.locator("#consent-reject").click();
      await scrollAll(page);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      assert.ok(overflow <= 0, `overflow ${overflow}px`);
      const broken = await page.$$eval("img", (imgs) => imgs.filter((i) => i.getAttribute("src") && i.complete && i.naturalWidth === 0).map((i) => i.src));
      assert.deepEqual(broken, []);
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.waitForTimeout(300);
      await page.screenshot({ path: `${OUT}/home-${w}.png`, fullPage: true });
      await ctx.close();
    });
  }

  await browser.close();
} finally {
  server.kill();
  stop();
}
if (failures) { console.error(`\n${failures} test(s) failed`); process.exit(1); }
console.log("\nAll browser tests passed");
