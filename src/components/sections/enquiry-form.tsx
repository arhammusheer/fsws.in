"use client";

import { useEffect, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { NativeSelect } from "@/components/ui/native-select";
import { Panel } from "@/components/ui/panel";
import { contact } from "@/content/site";
import {
  enquiryLocations, enquiryStreams, enquiryUrgencies, enquiryVolumes,
  type EnquiryStream, type EnquiryUrgency,
} from "@/content/enquiry";
import { ev, track } from "@/lib/analytics";

type Status = "idle" | "sending" | "sent" | "error";

/** A select value from the fixed list, or "unset": never anything else goes to analytics. */
function fixed<V extends string>(list: readonly { value: V }[], value: unknown): V | "unset" {
  return list.find((o) => o.value === value)?.value ?? "unset";
}

function Choice({
  id,
  label,
  options,
  selectRef,
}: {
  id: string;
  label: string;
  options: readonly { value: string; label: string }[];
  selectRef?: React.Ref<HTMLSelectElement>;
}) {
  return (
    <div>
      <Label htmlFor={id}>{label}</Label>
      <NativeSelect id={id} name={id} defaultValue="" className="mt-2" ref={selectRef}>
        <option value="">Choose</option>
        {options.map((o) => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </NativeSelect>
    </div>
  );
}

/* Flat, like every other non-button surface. */

export function EnquiryForm() {
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState<string | null>(null);
  const streamRef = useRef<HTMLSelectElement>(null);

  // A service page links here as /contact?stream=boiler_ash, so the stream
  // arrives chosen. Set on the element, not in state: nothing re-renders and
  // nothing is sent.
  useEffect(() => {
    const wanted = new URLSearchParams(window.location.search).get("stream");
    const select = streamRef.current;
    if (select && fixed(enquiryStreams, wanted) !== "unset") select.value = wanted as EnquiryStream;
  }, []);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("sending");
    setError(null);
    const payload = Object.fromEntries(new FormData(event.currentTarget).entries());
    const filled = (name: string) => typeof payload[name] === "string" && payload[name].trim() !== "";
    // A filled honeypot is delivered flagged, but is most likely not a person.
    const human = !filled("website");
    // The server's rules, checked here first: a name, and an email or a phone.
    const missing = !filled("name")
      ? "Tell us your name"
      : !filled("email") && !filled("phone")
        ? "Give an email or a phone number"
        : null;
    if (missing) {
      if (human) track("enquiry_error", { reason: "validation" });
      setError(missing);
      setStatus("error");
      return;
    }
    let response: Response;
    try {
      response = await fetch("/api/enquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
    } catch {
      if (human) track("enquiry_error", { reason: "network" });
      setError(`Could not send. Please call ${contact.phone} or email ${contact.email}.`);
      setStatus("error");
      return;
    }
    const result = (await response.json().catch(() => ({}))) as { ok?: boolean; error?: string };
    if (!response.ok || !result.ok) {
      if (human) {
        track("enquiry_error", {
          reason: response.status === 400 ? "validation" : response.status === 429 ? "rate_limit" : "server",
        });
      }
      setError(result.error ?? `Could not send. Please call ${contact.phone} or email ${contact.email}.`);
      setStatus("error");
      return;
    }
    if (human) {
      track("enquiry_sent", {
        has_org: filled("organisation"),
        has_phone: filled("phone"),
        stream: fixed(enquiryStreams, payload.stream),
        urgency: fixed<EnquiryUrgency>(enquiryUrgencies, payload.urgency),
      });
    }
    setStatus("sent");
  }

  if (status === "sent") {
    return (
      <Panel tone="tint" radius="xl" className="p-8" role="status">
        <p className="font-bold text-green-900">Thank you, that has reached us.</p>
        <p className="mt-2 text-sm text-ink-600">
          We will come back with the routes each stream would take and the
          certificate you would receive for each. If it is urgent, call{" "}
          <a href={contact.phoneHref} {...ev("call", { at: "contact", line: "primary" })} className="rounded-sm font-medium text-green-600 underline">
            {contact.phone}
          </a>
          .
        </p>
      </Panel>
    );
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-6" noValidate>
      {/* honeypot, positioned off-screen rather than display:none, which some
          bots skip */}
      <div className="absolute left-[-9999px]" aria-hidden="true">
        {/* Deliberately plain elements, not Input and Label. This field exists
            to be filled in by something that is not a person, and dressing it
            like the real ones only helps it be recognised. */}
        <label htmlFor="website">Website</label>
        <input id="website" name="website" tabIndex={-1} autoComplete="off" />
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        <div>
          <Label htmlFor="name">Name</Label>
          <Input id="name" name="name" required className="mt-2" />
        </div>
        <div>
          <Label htmlFor="organisation">Organisation</Label>
          <Input id="organisation" name="organisation" className="mt-2" />
        </div>
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        <div>
          <Label htmlFor="email">Email</Label>
          <Input id="email" name="email" type="email" autoComplete="email" className="mt-2" />
        </div>
        <div>
          <Label htmlFor="phone">Phone</Label>
          <Input id="phone" name="phone" type="tel" autoComplete="tel" className="mt-2" />
        </div>
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        <Choice id="stream" label="Waste stream" options={enquiryStreams} selectRef={streamRef} />
        <Choice id="location" label="Site location" options={enquiryLocations} />
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        <Choice id="volume" label="Approximate volume" options={enquiryVolumes} />
        <Choice id="urgency" label="When you need to start" options={enquiryUrgencies} />
      </div>

      <div>
        <Label htmlFor="message">Site and details</Label>
        <Textarea
          id="message"
          name="message"
          rows={5}
          placeholder="Site address, what the material is, how it is stored"
          className="mt-2 resize-y"
        />
      </div>

      {error ? (
        <p role="alert" className="text-sm text-destructive">{error}</p>
      ) : null}

      <div className="flex flex-wrap items-center gap-6">
        <Button type="submit" size="lg" disabled={status === "sending"}>
          {status === "sending" ? "Sending" : "Send enquiry"}
        </Button>
        <p className="text-sm text-ink-600">
          Or email{" "}
          <a href={`mailto:${contact.email}`} {...ev("email", { at: "form" })} className="rounded-sm font-medium text-green-600 underline">
            {contact.email}
          </a>
        </p>
      </div>
    </form>
  );
}
