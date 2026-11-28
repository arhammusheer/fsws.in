import type { ServerEventName, ServerEvents } from "@/lib/analytics";
import { FSWS_SERVER_WEBSITE_ID, isLive, umamiUrlOf } from "@/lib/umami-relay";

/**
 * Server-side counts in Umami, after nevaehfirstsource.com: `ai_fetch` from
 * src/proxy.ts and `enquiry_received` from the enquiry route. They go to a
 * separate website, "FirstSources Waste Solutions (server events)", so these
 * requests never count as visitors on www.fsws.in. Fixed labels only; no
 * personal data; no IP is sent.
 *
 * Sent only from Vercel production. FSWS_SERVER_EVENTS_DEBUG=1 prints what
 * would be sent and sends nothing.
 */

// Browser-style, so Umami's bot filter (isbot) keeps it: isbot drops agents that say "server" or "bot".
const USER_AGENT =
  "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36 FirstSourcesWasteSolutions";

/** Posts one event. Never rejects; callers keep the request alive with waitUntil or after(). */
export async function postServerEvent<N extends ServerEventName>(name: N, url: string, data: ServerEvents[N]) {
  if (process.env.FSWS_SERVER_EVENTS_DEBUG === "1") {
    console.log("[server-event]", name, url, JSON.stringify(data));
    return;
  }
  if (!isLive()) return;
  const base = umamiUrlOf();
  const website = process.env.UMAMI_SERVER_WEBSITE_ID?.trim() || FSWS_SERVER_WEBSITE_ID;
  if (!base) return;
  try {
    await fetch(`${base}/e`, {
      method: "POST",
      headers: { "content-type": "application/json", "user-agent": USER_AGENT },
      body: JSON.stringify({
        type: "event",
        payload: {
          website,
          hostname: "www.fsws.in",
          url,
          name,
          data,
          language: "en-IN",
          screen: "0x0",
          browser: "server",
          os: "server",
          device: "server",
        },
      }),
      signal: AbortSignal.timeout(3000),
    });
  } catch {
    // Analytics must never affect a response.
  }
}
