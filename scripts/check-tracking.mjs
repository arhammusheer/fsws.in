#!/usr/bin/env node
/**
 * Tracking guard (group Web Tracking Standard): loads key pages in Chrome and
 * checks what the Umami tracker sends.
 *
 *   1. The script tag is there with the right attributes.
 *   2. Land and leave: each page, opened, scrolled and left without a click,
 *      sends one page view, web vitals at most, and no custom event.
 *   3. A tel: link and a /contact CTA send the right event and properties,
 *      and the CTA still navigates on the client (page transition intact).
 *   4. With --form, an empty enquiry sends enquiry_error {reason: validation}.
 *
 * Beacons to /t/e are answered here with {} and never leave the browser, so
 * it is safe against production. --relay lets them through to the site's
 * relay instead (for a local build pointed at a dummy UMAMI_URL).
 *
 * The tracker only reports on its data-domains, so a local build is checked
 * as www.fsws.in mapped onto the local server:
 *
 *   npm run check:tracking -- http://localhost:3311 --as-host www.fsws.in
 *   npm run check:tracking -- https://www.fsws.in
 *
 * The script tag renders only in a VERCEL_ENV=production build.
 * Uses the installed Google Chrome (CHROME_PATH to override).
 */
import { chromium } from "playwright-core";

const args = process.argv.slice(2);
const flag = (name) => args.includes(name);
const option = (name) => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : undefined;
};
const origin = new URL(args.find((a) => /^https?:\/\//.test(a)) ?? "http://localhost:3000");
const asHost = option("--as-host");
const WAIT_MS = Number(option("--wait") ?? 5000);
const WEBSITE_ID = "0fd66db2-50d0-4daa-ac77-47465329c541";
const PAGES = ["/", "/contact", "/services", "/services/boiler-ash-removal", "/privacy", "/no-such-page"];

const base = new URL(origin);
if (asHost) base.hostname = asHost;

const launchArgs = asHost ? [`--host-resolver-rules=MAP ${asHost} ${origin.hostname}`] : [];
const browser = await chromium.launch({
  headless: true,
  args: launchArgs,
  ...(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: "chrome" }),
});
const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });

/** Every beacon the tracker sends, in order. */
const beacons = [];
await context.route("**/t/e", async (route) => {
  try {
    beacons.push(JSON.parse(route.request().postData() ?? "null"));
  } catch {
    beacons.push({ type: "unreadable" });
  }
  if (flag("--relay")) return route.continue();
  return route.fulfill({ status: 200, contentType: "application/json", body: "{}" });
});

let failed = 0;
const pass = (msg) => console.log(`PASS  ${msg}`);
const fail = (msg) => {
  failed++;
  console.log(`FAIL  ${msg}`);
};
const check = (ok, msg) => (ok ? pass(msg) : fail(msg));

const isPageview = (b) => b?.type === "event" && !b.payload?.name;
const isEvent = (b) => b?.type === "event" && Boolean(b.payload?.name);
const describe = (b) => (isEvent(b) ? `${b.payload.name} ${JSON.stringify(b.payload.data ?? {})}` : b?.type);
const settle = (ms) => new Promise((r) => setTimeout(r, ms));

async function waitFor(fn, ms = 4000) {
  const end = Date.now() + ms;
  while (Date.now() < end) {
    const hit = fn();
    if (hit) return hit;
    await settle(100);
  }
  return fn();
}

const page = await context.newPage();

/** Opens a page and waits for the tracker to be ready (next/script adds it after hydration). */
async function open(p, path) {
  beacons.length = 0;
  await p.goto(new URL(path, base).href, { waitUntil: "load" });
  await p.waitForFunction(() => typeof window.umami === "object", null, { timeout: 10000 }).catch(() => {});
}

// 1. Script tag ---------------------------------------------------------------
await open(page, "/");
const tag = await page.evaluate(() => {
  const s = document.querySelector("script#fsws-umami");
  return s && Object.fromEntries(Array.from(s.attributes).map((a) => [a.name, a.value]));
});
if (!tag) {
  fail("script#fsws-umami is not on the page (built without VERCEL_ENV=production?)");
} else {
  check(tag.src === "/t/s.js", `script src ${tag.src}`);
  check(tag["data-host-url"] === "/t", `data-host-url ${tag["data-host-url"]}`);
  check(tag["data-website-id"] === WEBSITE_ID, `data-website-id ${tag["data-website-id"]}`);
  check(tag["data-domains"] === "www.fsws.in,fsws.in", `data-domains ${tag["data-domains"]}`);
  check(tag["data-performance"] === "true" && tag["data-exclude-hash"] === "true", "data-performance and data-exclude-hash");
  check(!/data-umami-event/.test(await page.content()), "no data-umami-event attributes in the page");
}
// From Node, which does not see the browser's host mapping: the real origin.
const script = await page.request.get(new URL("/t/s.js", origin).href);
check(script.ok() && (await script.text()).length > 0, `/t/s.js answers ${script.status()} with a script`);
await page.goto("about:blank");
await settle(500);
beacons.length = 0;

// 2. Land and leave -------------------------------------------------------------
for (const path of PAGES) {
  await open(page, path);
  await page.mouse.move(640, 300);
  await page.mouse.wheel(0, 1500);
  await settle(WAIT_MS / 2);
  await page.mouse.wheel(0, 20000);
  await settle(WAIT_MS / 2);
  await page.goto("about:blank"); // leaving flushes anything sent on pagehide
  await settle(500);
  const views = beacons.filter(isPageview).length;
  const events = beacons.filter(isEvent);
  const other = beacons.filter((b) => !isPageview(b) && !isEvent(b) && b?.type !== "performance");
  check(
    views === 1 && events.length === 0 && other.length === 0,
    `land and leave ${path}: ${views} page view, ${events.length} events${events.length ? ` (${events.map(describe).join("; ")})` : ""}, ${beacons.filter((b) => b?.type === "performance").length} performance`,
  );
}

// 3. Clicks ---------------------------------------------------------------------
async function expectEvent(name, data, label) {
  const hit = await waitFor(() => beacons.find((b) => isEvent(b) && b.payload.name === name));
  if (!hit) return fail(`${label}: no ${name} event (saw ${beacons.map(describe).join("; ") || "nothing"})`);
  const got = hit.payload.data ?? {};
  const same = Object.keys(data).length === Object.keys(got).length && Object.entries(data).every(([k, v]) => got[k] === v);
  check(same, `${label}: ${name} ${JSON.stringify(got)}`);
  const extra = beacons.filter((b) => isEvent(b) && b !== hit);
  check(extra.length === 0, `${label}: no other event${extra.length ? ` (${extra.map(describe).join("; ")})` : ""}`);
}

/** A fresh page for each click, so one test's navigation cannot leak into the next. */
async function clickTest(path, run) {
  const p = await context.newPage();
  await open(p, path);
  await waitFor(() => beacons.some(isPageview));
  beacons.length = 0;
  await run(p);
  await p.close();
}

await clickTest("/contact", async (p) => {
  await p.locator('main a[href^="tel:"]').first().click();
  await expectEvent("call", { at: "contact", line: "primary" }, "tel link on /contact");
});

await clickTest("/", async (p) => {
  await p.evaluate(() => {
    window.__trackingGuard = true;
  });
  await p.locator('a[data-track="cta_contact"][data-track-at="hero"]').click();
  await p.waitForURL((u) => u.pathname === "/contact", { timeout: 8000 }).catch(() => {});
  await expectEvent("cta_contact", { at: "hero", intent: "talk" }, "hero CTA");
  check(new URL(p.url()).pathname === "/contact", `hero CTA lands on ${new URL(p.url()).pathname}`);
  check(await p.evaluate(() => window.__trackingGuard === true), "hero CTA navigates on the client (no full reload)");
  const routeView = await waitFor(() => beacons.find((b) => isPageview(b) && new URL(b.payload.url, base).pathname === "/contact"));
  check(Boolean(routeView), "route change to /contact counted as a page view by Umami");
});

// 4. Form -----------------------------------------------------------------------
if (flag("--form")) {
  await clickTest("/contact", async (p) => {
    await p.locator('form button[type="submit"]').click();
    await expectEvent("enquiry_error", { reason: "validation" }, "empty enquiry");
  });
}

await browser.close();
console.log(failed ? `\n${failed} check(s) failed` : "\nall tracking checks passed");
process.exit(failed ? 1 : 0);
