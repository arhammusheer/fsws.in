import { relayConfig, relayScript } from "@/lib/umami-relay";

/**
 * Umami's tracker, from this site's own origin (lib/umami-relay.ts). Per
 * request: UMAMI_URL is a runtime setting, so a copy prerendered at build
 * time would be empty. The response carries an hour's cache header itself.
 */
export const dynamic = "force-dynamic";

export function GET() {
  return relayScript(relayConfig());
}
