/**
 * Event tracking through Umami (components/analytics/analytics.tsx), after
 * the group standard (Group Wiki, 11 Web Tracking Standard).
 *
 * Two rules:
 *   1. Nothing Umami records itself is sent again: page views and route
 *      changes, referrer, UTM, device, country, language, visit duration,
 *      entry and exit pages, the 404 page (a page view titled "Page not
 *      found"), web vitals. So no event carries a page or path property.
 *   2. A visitor who lands and leaves without touching anything produces one
 *      page view and no events. Every event comes from a click, tap, keypress
 *      or form submit; never from loading, scrolling, timers or hovering.
 *
 * Components only label things:
 *
 *   <a {...ev("call", { at: "footer", line: "primary" })}>   the click listener
 *                                                           (click-tracker.tsx) sends it
 *   track("enquiry_sent", { has_org, has_phone, stream, urgency })   from a submit handler
 *
 * Properties are fixed labels, never anything a visitor typed.
 */

import type { EnquiryStream, EnquiryUrgency } from "@/content/enquiry";

export type CtaAt = "header" | "mobile_nav" | "hero" | "home" | "products" | "services" | "service_page" | "credentials";
export type CtaIntent = "talk" | "documents" | "test_results";

/** The form's stream and urgency choice: one of a fixed list, or "unset". */
export type EnquiryChoice = {
  stream: EnquiryStream | "unset";
  urgency: EnquiryUrgency | "unset";
};

/** Browser events and their properties. A typo in a name or a value fails the type check. */
export type BrowserEvents = {
  /** The enquiry form was accepted by the server. */
  enquiry_sent: { has_org: boolean; has_phone: boolean } & EnquiryChoice;
  /** The enquiry form was refused or could not be sent. */
  enquiry_error: { reason: "validation" | "rate_limit" | "server" | "network" };
  /** A tel: link. */
  call: { at: "footer" | "contact" | "service_page" | "credentials"; line: "primary" | "alt" };
  /** A mailto: link. */
  email: { at: "footer" | "contact" | "form" | "brand" };
  /** The company profile PDF or a brand file. `file`: its name. */
  file_download: { file: string; at: "footer" | "brand" };
  /** A button or link that opens /contact. */
  cta_contact: { at: CtaAt; intent: CtaIntent };
};

/** Server events, sent to the FSWS (server events) website (lib/server-events.ts). */
export type ServerEvents = {
  /** An enquiry was delivered to help@fsws.in. */
  enquiry_received: { has_org: boolean; has_phone: boolean } & EnquiryChoice;
  /** An AI crawler, assistant or search engine fetched a page (src/proxy.ts). */
  ai_fetch: { bot: string; operator: string; kind: string; path: string; signed: "yes" | "no"; country: string };
};

export type EventName = keyof BrowserEvents;
export type ServerEventName = keyof ServerEvents;

type Value = string | number | boolean;
type Clean = Record<string, Value>;

declare global {
  interface Window {
    umami?: { track: (event: string, data?: Clean) => void };
  }
}

/** Drops empty values and keeps each under Umami's 500-character limit. */
function clean(props?: Record<string, Value | undefined>): Clean | undefined {
  if (!props) return undefined;
  const out: Clean = {};
  for (const [k, v] of Object.entries(props)) {
    if (v === undefined || v === "") continue;
    out[k] = typeof v === "string" ? v.slice(0, 500) : v;
  }
  return Object.keys(out).length ? out : undefined;
}

/** Calls made before Umami's script has loaded wait here, then go in order. */
const queue: Array<() => void> = [];
let waiting = false;
function whenReady(fn: () => void) {
  if (window.umami) return fn();
  if (queue.length < 20) queue.push(fn);
  if (waiting) return;
  waiting = true;
  let tries = 0;
  const tick = () => {
    if (window.umami) {
      while (queue.length) queue.shift()?.();
      waiting = false;
    } else if (++tries < 40) setTimeout(tick, 250);
    else {
      queue.length = 0; // Blocked or not loaded: drop, never retry forever.
      waiting = false;
    }
  };
  setTimeout(tick, 250);
}

/** Sends an event by name. For the click listener, whose names and values come from data-track attributes. */
export function send(event: string, props?: Record<string, Value | undefined>) {
  if (typeof window === "undefined") return;
  const data = clean(props);
  whenReady(() => {
    try {
      window.umami?.track(event, data);
    } catch {
      // Analytics must never break the page.
    }
  });
}

/** Sends an event from client code, such as a submit handler. */
export function track<N extends EventName>(event: N, props: BrowserEvents[N]) {
  send(event, props);
}

/** Data attributes that label a link or button: a click on it goes out as `event`, with these properties. */
export function ev<N extends EventName>(event: N, props: BrowserEvents[N]) {
  const attrs: Record<string, string> = { "data-track": event };
  for (const [k, v] of Object.entries(clean(props) ?? {})) attrs[`data-track-${k}`] = String(v);
  return attrs;
}
