import Script from "next/script";

import { isLive, websiteIdOf } from "@/lib/umami-relay";

import { ClickTracker } from "./click-tracker";

/**
 * Umami, cookie-free, from this site's own origin (lib/umami-relay.ts):
 * page views, route changes and page speed come from Umami itself; the click
 * listener adds the few events in lib/analytics.ts. No consent prompt, no
 * recorder, no Google Analytics.
 *
 * Rendered on Vercel production only (VERCEL_ENV, read at build time), so
 * previews and local runs load nothing and report to no one.
 */
const DOMAINS = "www.fsws.in,fsws.in";

export function Analytics() {
  if (!isLive()) return null;
  return (
    <>
      <ClickTracker />
      <Script
        // Never id="umami": an element id becomes a global on window, and the
        // tracker only defines window.umami when nothing holds that name.
        id="fsws-umami"
        src="/t/s.js"
        strategy="afterInteractive"
        data-website-id={websiteIdOf()}
        data-host-url="/t"
        data-domains={DOMAINS}
        data-exclude-hash="true"
        data-performance="true"
      />
    </>
  );
}
