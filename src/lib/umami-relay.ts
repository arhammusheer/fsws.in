/**
 * The browser's Umami traffic, through this site's own origin (src/app/t).
 * After nevaehfirstsource.com's relay, which talks to the same group Umami.
 *
 * First party: the browser only ever talks to www.fsws.in, so the tracker
 * survives blockers that list analytics hosts. Umami is reached at UMAMI_URL,
 * by default https://t.fsws.in, FSWS's own host on the group instance
 * (vayasya-infra apps/umami), so even the server-side hop stays on fsws.in.
 * The tracker there is renamed s.js and collects at /e.
 *
 * Only Vercel production relays anything. Previews and local runs get an
 * empty script and every POST is swallowed, so they report to no one.
 *
 * The visitor's address goes to Umami in `x-vspl-client-ip`, the header the
 * group deployment reads, so locations are the visitor's and not this
 * server's. Umami stores no IP; it uses it for the country and the daily
 * visitor hash.
 *
 * Every payload is stamped with FSWS's website id, whatever the page said,
 * and refused unless it is shaped like a tracker payload, so the relay can
 * never write into another website on the shared Umami.
 */

const TIMEOUT_MS = 3_000;
const MAX_BODY_BYTES = 64_000;
const CLIENT_IP_HEADER = "x-vspl-client-ip";
/** Vercel's geolocation of the visitor, which Umami reads for country, region and city. */
const GEO_HEADERS = ["x-vercel-ip-country", "x-vercel-ip-country-region", "x-vercel-ip-city"] as const;

/** FSWS's own ids on the group Umami. Public: the browser id is in every page. */
export const FSWS_WEBSITE_ID = "0fd66db2-50d0-4daa-ac77-47465329c541";
export const FSWS_SERVER_WEBSITE_ID = "c7fe2b12-6174-40fd-96de-2b8e8ad0ef18";
export const DEFAULT_UMAMI_URL = "https://t.fsws.in";

type Env = Record<string, string | undefined>;

/** True only on Vercel production. Everything that reports anywhere checks this. */
export const isLive = (env: Env = process.env) => env.VERCEL_ENV === "production";

/** The browser website id: NEXT_PUBLIC_UMAMI_WEBSITE_ID, else FSWS's. */
export const websiteIdOf = (env: Env = process.env) =>
  env.NEXT_PUBLIC_UMAMI_WEBSITE_ID?.trim() || FSWS_WEBSITE_ID;

/** UMAMI_URL without a trailing slash, or null when it is not an http(s) URL. */
export function umamiUrlOf(env: Env = process.env): string | null {
  const raw = (env.UMAMI_URL?.trim() || DEFAULT_UMAMI_URL).replace(/\/+$/, "");
  try {
    const url = new URL(raw);
    return url.protocol === "http:" || url.protocol === "https:" ? raw : null;
  } catch {
    return null;
  }
}

export type RelayConfig = { readonly url: string; readonly websiteId: string };

export function relayConfig(env: Env = process.env): RelayConfig | null {
  if (!isLive(env)) return null;
  const url = umamiUrlOf(env);
  const websiteId = websiteIdOf(env);
  if (!url || !/^[0-9a-f-]{36}$/i.test(websiteId)) return null;
  return { url, websiteId };
}

type Forward = { clientIp: string | null; userAgent: string | null; cache: string | null; geo: Record<string, string> };

/**
 * The visitor's address. On Vercel, x-real-ip and X-Forwarded-For are set by
 * Vercel's edge, never passed through from the browser. Elsewhere the
 * rightmost X-Forwarded-For entry is the one our own edge wrote.
 */
function clientIp(headers: Headers) {
  const real = headers.get("x-real-ip")?.trim();
  if (real) return real;
  const chain = headers.get("x-forwarded-for")?.split(",").map((s) => s.trim()).filter(Boolean);
  return chain?.at(-1) ?? null;
}

export function forwardOf(request: Request): Forward {
  return {
    clientIp: clientIp(request.headers),
    userAgent: request.headers.get("user-agent"),
    cache: request.headers.get("x-umami-cache"),
    geo: Object.fromEntries(
      GEO_HEADERS.flatMap((h) => {
        const v = request.headers.get(h);
        return v ? [[h, v]] : [];
      }),
    ),
  };
}

function forwardHeaders(forward: Forward): Record<string, string> {
  return {
    "content-type": "application/json",
    ...(forward.userAgent ? { "user-agent": forward.userAgent.slice(0, 500) } : {}),
    ...(forward.clientIp ? { [CLIENT_IP_HEADER]: forward.clientIp } : {}),
    ...(forward.cache ? { "x-umami-cache": forward.cache.slice(0, 2000) } : {}),
    ...forward.geo,
  };
}

/** Fields only a trusted server may set. A browser's come from its request. */
const SERVER_ONLY_FIELDS = ["ip", "userAgent", "browser", "os", "device", "timestamp", "link", "pixel"] as const;
const COLLECT_TYPES = new Set(["event", "identify", "performance"]);

/** A tracker payload (page view, event, identify or web vitals) with FSWS's id stamped on; null if it is not one. */
export function stampCollect(body: unknown, websiteId: string): Record<string, unknown> | null {
  if (typeof body !== "object" || body === null || Array.isArray(body)) return null;
  const { type, payload } = body as { type?: unknown; payload?: unknown };
  if (typeof type !== "string" || !COLLECT_TYPES.has(type)) return null;
  if (typeof payload !== "object" || payload === null || Array.isArray(payload)) return null;
  const clean: Record<string, unknown> = { ...(payload as Record<string, unknown>) };
  for (const field of SERVER_ONLY_FIELDS) delete clean[field];
  return { type, payload: { ...clean, website: websiteId } };
}

/** A JSON body no larger than MAX_BODY_BYTES; null when too large or not JSON. */
export async function readJson(request: Request): Promise<unknown> {
  if (Number(request.headers.get("content-length") ?? 0) > MAX_BODY_BYTES) return null;
  try {
    const text = await request.text();
    if (text.length > MAX_BODY_BYTES) return null;
    return JSON.parse(text) as unknown;
  } catch {
    return null;
  }
}

const emptyScript = () =>
  new Response("", { headers: { "content-type": "application/javascript; charset=utf-8", "cache-control": "no-store" } });

/** Umami's tracker, or an empty script when not live or Umami is not answering. */
export async function relayScript(config: RelayConfig | null): Promise<Response> {
  if (config === null) return emptyScript();
  try {
    const upstream = await fetch(`${config.url}/s.js`, { signal: AbortSignal.timeout(TIMEOUT_MS), cache: "no-store" });
    if (!upstream.ok) return emptyScript();
    return new Response(await upstream.text(), {
      headers: {
        "content-type": "application/javascript; charset=utf-8",
        "cache-control": "public, max-age=3600, must-revalidate",
      },
    });
  } catch {
    return emptyScript();
  }
}

/** POSTs a stamped body to Umami's /e and hands its answer back as it came. */
export async function relayCollect(config: RelayConfig | null, request: Request): Promise<Response> {
  if (config === null) return new Response(null, { status: 204 });
  const stamped = stampCollect(await readJson(request), config.websiteId);
  if (stamped === null) return new Response(null, { status: 400 });
  try {
    const upstream = await fetch(`${config.url}/e`, {
      method: "POST",
      headers: forwardHeaders(forwardOf(request)),
      body: JSON.stringify(stamped),
      signal: AbortSignal.timeout(TIMEOUT_MS),
      cache: "no-store",
    });
    return new Response(await upstream.text(), {
      status: upstream.status,
      headers: { "content-type": upstream.headers.get("content-type") ?? "application/json", "cache-control": "no-store" },
    });
  } catch {
    // Umami being down is never the visitor's problem: the tracker ignores failures.
    return new Response(null, { status: 204 });
  }
}
