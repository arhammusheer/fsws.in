import { relayCollect, relayConfig } from "@/lib/umami-relay";

/**
 * Where the tracker sends page views, events and web vitals
 * (`data-host-url="/t"` makes it post to /t/e), relayed to Umami with the
 * FSWS website id stamped on.
 */
export const dynamic = "force-dynamic";

export function POST(request: Request) {
  return relayCollect(relayConfig(), request);
}
