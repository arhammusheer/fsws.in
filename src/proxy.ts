import { NextResponse, type NextFetchEvent, type NextRequest } from "next/server";

import { aiFetchOf } from "@/lib/ai-fetch";
import { postServerEvent } from "@/lib/server-events";

/**
 * Counts every page, robots.txt and sitemap fetch by an AI crawler,
 * assistant or search engine (lib/ai-fetch.ts) as `ai_fetch` in Umami's FSWS
 * server-events website, after the response, without delaying it.
 *
 * Properties: `bot`, `operator`, `kind` (training, search, user, agent,
 * engine), `path`, `signed` (the request carried a Web Bot Auth signature,
 * so the agent is likely genuine; user agents alone can be faked) and
 * `country` (Vercel's edge). Nothing else is changed: every request passes
 * straight through, and pages stay static.
 */
export function proxy(request: NextRequest, event: NextFetchEvent) {
  const ai = aiFetchOf(request.headers.get("user-agent"));
  if (ai) {
    const path = request.nextUrl.pathname;
    event.waitUntil(
      postServerEvent("ai_fetch", path, {
        ...ai,
        path,
        signed: request.headers.has("signature-agent") ? "yes" : "no",
        country: request.headers.get("x-vercel-ip-country") ?? "unknown",
      }),
    );
  }
  return NextResponse.next();
}

export const config = {
  matcher: [
    "/robots.txt",
    "/sitemap.xml",
    // Pages only: not the API, the analytics relay, Next internals, share images or files with an extension.
    "/((?!api/|t/|_next/|_vercel/|.*opengraph-image|.*twitter-image|.*\\.[a-zA-Z0-9]+$).*)",
  ],
};
