import { after, NextResponse } from "next/server";
import { z } from "zod";

import { contact } from "@/content/site";
import {
  enquiryLocations, enquiryStreams, enquiryUrgencies, enquiryVolumes, labelOf, valuesOf,
} from "@/content/enquiry";
import { postServerEvent } from "@/lib/server-events";

/**
 * Enquiry handler.
 *
 * Delivery goes through Resend, to help@fsws.in; the site keeps no copy.
 * Without RESEND_API_KEY the route refuses with a 503 that gives the phone and
 * email, so a visitor is never told an enquiry reached us when nobody will
 * read it. The log names the env problem, never the enquiry's contents.
 */

/** Every refusal that is not the visitor's mistake ends with another way in. */
const reachUs = `Please call ${contact.phone} or email ${contact.email}.`;

/** An optional select: one of the listed values, or left blank. */
const choice = <T extends readonly { value: string }[]>(list: T) =>
  z.enum(valuesOf(list)).optional().or(z.literal(""));

const enquirySchema = z
  .object({
    name: z.string().trim().min(1, "Tell us your name").max(120),
    organisation: z.string().max(160).optional().or(z.literal("")),
    email: z.email("That email address does not look right").max(180).optional().or(z.literal("")),
    phone: z.string().trim().max(40).optional().or(z.literal("")),
    stream: choice(enquiryStreams),
    location: choice(enquiryLocations),
    volume: choice(enquiryVolumes),
    urgency: choice(enquiryUrgencies),
    message: z.string().max(4000).optional().or(z.literal("")),
    /** Honeypot. Accepts anything on purpose: rejecting it in the schema returns
     *  a validation error that tells a bot the field is a trap. It is inspected
     *  after parsing instead, and a filled one is delivered flagged, since a
     *  password manager can fill it for a real person. */
    website: z.string().max(200).optional(),
  })
  // Something to reply to: an email or a phone number, either will do.
  .refine((d) => Boolean(d.email) || Boolean(d.phone), {
    message: "Give an email or a phone number",
    path: ["email"],
  });

/** Crude in-memory rate limit. Enough to stop a script hammering the form;
 *  it resets on deploy, which is acceptable for this volume. */
const hits = new Map<string, { count: number; reset: number }>();
const WINDOW_MS = 10 * 60 * 1000;
/** Counts every attempt, valid or not, so the form cannot be used to probe.
 *  Set high enough that a genuine sender who mistypes twice is not locked out. */
const MAX_PER_WINDOW = 8;

function rateLimited(ip: string) {
  const now = Date.now();
  const entry = hits.get(ip);
  if (!entry || now > entry.reset) {
    hits.set(ip, { count: 1, reset: now + WINDOW_MS });
    return false;
  }
  entry.count += 1;
  return entry.count > MAX_PER_WINDOW;
}

export async function POST(request: Request) {
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";

  if (rateLimited(ip)) {
    return NextResponse.json(
      { ok: false, error: `Too many enquiries. ${reachUs}` },
      { status: 429 },
    );
  }

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: "Could not read that request." },
      { status: 400 },
    );
  }

  const parsed = enquirySchema.safeParse(payload);
  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        error: parsed.error.issues[0]?.message ?? "Please check the form.",
      },
      { status: 400 },
    );
  }

  const data = parsed.data;

  // Honeypot filled: most likely a bot, but a password manager can fill it for
  // a real person, so it is delivered with a flag rather than dropped. The
  // response is the same either way, so a bot learns nothing.
  const flagged = Boolean(data.website?.trim());
  if (flagged) console.warn("[enquiry] honeypot field filled: delivering flagged as possible spam");

  const stream = labelOf(enquiryStreams, data.stream);
  const body = [
    `Name: ${data.name}`,
    data.organisation ? `Organisation: ${data.organisation}` : null,
    data.email ? `Email: ${data.email}` : null,
    data.phone ? `Phone: ${data.phone}` : null,
    `Waste stream: ${stream ?? "not given"}`,
    `Site location: ${labelOf(enquiryLocations, data.location) ?? "not given"}`,
    `Approximate volume: ${labelOf(enquiryVolumes, data.volume) ?? "not given"}`,
    `Urgency: ${labelOf(enquiryUrgencies, data.urgency) ?? "not given"}`,
    "",
    data.message?.trim() || "(no message)",
  ]
    .filter((line) => line !== null)
    .join("\n");

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    // Say WHICH failure it is. "Not set" covers three different mistakes and
    // they have different fixes: the variable was never added to the
    // environment this deployment runs in, it was added but this deployment
    // predates it and still carries the old snapshot, or it was saved empty.
    // VERCEL_ENV names the environment actually executing, which is what
    // catches a key scoped to Preview while Production is the one being read.
    // Nothing from the enquiry is logged: the visitor is told to call or
    // email instead, so it is not lost, and the log holds no personal data.
    const declared = "RESEND_API_KEY" in process.env;
    console.error(
      `[enquiry] NOT DELIVERED: RESEND_API_KEY ${declared ? "declared but empty" : "not present"}` +
        ` in env=${process.env.VERCEL_ENV ?? "local"}` +
        ` deployment=${process.env.VERCEL_DEPLOYMENT_ID ?? "n/a"}` +
        `. The visitor was refused with a 503 and told to call or email.`,
    );
    return NextResponse.json(
      { ok: false, error: `Could not send just now. ${reachUs}` },
      { status: 503 },
    );
  }

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: process.env.ENQUIRY_FROM ?? "site@fsws.in",
        to: [contact.email],
        ...(data.email ? { reply_to: data.email } : {}),
        subject: `${flagged ? "[possible spam] " : ""}Enquiry from ${data.name}${data.organisation ? `, ${data.organisation}` : ""}${stream ? `: ${stream}` : ""}`,
        text: body,
      }),
    });

    if (!response.ok) {
      console.error("[enquiry] resend rejected", await response.text());
      return NextResponse.json(
        {
          ok: false,
          error: `Could not send just now. ${reachUs}`,
        },
        { status: 502 },
      );
    }
  } catch (error) {
    console.error("[enquiry] send failed", error);
    return NextResponse.json(
      {
        ok: false,
        error: `Could not send just now. ${reachUs}`,
      },
      { status: 502 },
    );
  }

  // Counted only once Resend has accepted it: never for a flagged honeypot,
  // the rate limit, a validation failure or a missing key. Flags and the
  // fixed select values, never anything typed.
  if (!flagged) {
    after(() =>
      postServerEvent("enquiry_received", "/contact", {
        has_org: Boolean(data.organisation),
        has_phone: Boolean(data.phone),
        stream: data.stream || "unset",
        urgency: data.urgency || "unset",
      }),
    );
  }

  return NextResponse.json({ ok: true });
}
