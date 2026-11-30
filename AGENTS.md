<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Analytics

Umami, cookie-free, after the group Web Tracking Standard (Group Wiki, `00 Group/11 Web Tracking Standard.md`). No consent prompt: none is required in India before the DPDP Act's duties start on 13 May 2027. No session recorder or Google tag is installed today; Google's tag and ad tags may be added when needed, named in the privacy notice (`src/app/privacy/page.tsx`).

Two rules:

1. **No double entry.** Never send what Umami records itself: page views and route changes, referrer, UTM, device, country, language, visit duration, entry and exit pages, the 404 page (a page view titled "Page not found"), web vitals. No event carries a page or path property.
2. **Land and leave = one page view, zero events.** Every event comes from a click, tap, keypress or submit. No scroll, timer, impression, hover or on-mount events.

How it fits together:

- `src/components/analytics/analytics.tsx` renders the script (`/t/s.js`, `data-host-url="/t"`) and the click listener, on Vercel production only (`VERCEL_ENV`, read at build time).
- `src/app/t/s.js` and `src/app/t/e` relay to Umami from this origin (`src/lib/umami-relay.ts`), stamping FSWS's website id on every payload.
- `src/lib/analytics.ts` holds the typed event list. Label a link with `{...ev("call", { at: "footer", line: "primary" })}`; send from code with `track()`. Never use `data-umami-event` (the stock handler calls `preventDefault` and breaks the page transition).
- `src/lib/server-events.ts` posts server events to the FSWS (server events) website; `src/proxy.ts` sends `ai_fetch`.

| Env var | Default | Notes |
|---|---|---|
| `NEXT_PUBLIC_UMAMI_WEBSITE_ID` | `0fd66db2-50d0-4daa-ac77-47465329c541` | Browser website |
| `UMAMI_SERVER_WEBSITE_ID` | `c7fe2b12-6174-40fd-96de-2b8e8ad0ef18` | Server-events website |
| `UMAMI_URL` | `https://t.fsws.in` | FSWS's host on the group Umami (vayasya-infra `apps/umami`) |
| `FSWS_SERVER_EVENTS_DEBUG` | unset | `1` logs server events instead of sending them |

| Event | Sent from | Properties |
|---|---|---|
| `enquiry_sent` | enquiry form, accepted | `has_org`, `has_phone` (booleans); `stream`, `urgency` (the select value from `src/content/enquiry.ts`, or `unset`) |
| `enquiry_error` | enquiry form, refused | `reason`: validation, rate_limit, server, network |
| `call` | tel: links | `at`: footer, contact, service_page, credentials; `line`: primary, alt |
| `email` | mailto: links | `at`: footer, contact, form, brand |
| `file_download` | company profile PDF, brand logos, `/brand/tokens.json` | `file`, `at`: footer, brand |
| `cta_contact` | links to /contact | `at`: header, mobile_nav, hero, home, products, services, service_page, credentials; `intent`: talk, documents, test_results |
| `enquiry_received` | server, after Resend accepts an enquiry | `has_org`, `has_phone`, `stream`, `urgency` |
| `ai_fetch` | server, `src/proxy.ts`, crawler user agents | `bot`, `operator`, `kind`, `path`, `signed`, `country` |

An unlabelled tel:, mailto: or file link still sends `call`, `email` or `file_download`, without `at`. Update `src/app/privacy/page.tsx` when the list changes.

Guard: `npm run check:tracking -- <origin>` loads key pages in Chrome and fails on any event without a click. Beacons are answered in the browser, so it is safe against production. For a local check, build and start with `VERCEL_ENV=production UMAMI_URL=<dummy> FSWS_SERVER_EVENTS_DEBUG=1` and pass `--as-host www.fsws.in` (the tracker only reports on its `data-domains`).
