import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRightIcon } from "lucide-react";

import { PageHero } from "@/components/layout/page-hero";
import { Container, Label, Section } from "@/components/layout/section";
import { Button } from "@/components/ui/button";
import { Panel } from "@/components/ui/panel";
import { offerBySlug, offers } from "@/content/services";
import { streamBySlug } from "@/content/streams";
import { contact, exclusion } from "@/content/site";
import { ev } from "@/lib/analytics";
import { serviceJsonLd } from "@/lib/jsonld";
import { pageMetadata } from "@/lib/seo";

export function generateStaticParams() {
  return offers.map((o) => ({ slug: o.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/services/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const offer = offerBySlug(slug);
  if (!offer) return {};
  return pageMetadata({
    title: offer.title,
    description: offer.description,
    path: `/services/${offer.slug}`,
  });
}

const eyebrow = "text-[0.7rem] font-bold tracking-[0.16em] text-green-600 uppercase";

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid gap-3 border-t border-ink-200 py-7 sm:grid-cols-[11rem_1fr] sm:gap-8">
      <dt className={`${eyebrow} sm:pt-1`}>{label}</dt>
      <dd className="max-w-[62ch] text-ink-900">{children}</dd>
    </div>
  );
}

function Bullets({ items }: { items: readonly string[] }) {
  return (
    <ul className="space-y-2.5">
      {items.map((item) => (
        <li key={item} className="flex gap-3">
          <span aria-hidden="true" className="mt-2.5 size-1.5 shrink-0 rounded-full bg-green-600" />
          {item}
        </li>
      ))}
    </ul>
  );
}

export default async function OfferPage({ params }: PageProps<"/services/[slug]">) {
  const { slug } = await params;
  const offer = offerBySlug(slug);
  if (!offer) notFound();
  const buying = offer.direction === "purchase";
  const stream = offer.stream ? streamBySlug(offer.stream) : undefined;
  const enquire = `/contact?stream=${offer.enquiry}`;

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceJsonLd(offer)) }}
      />
      <PageHero eyebrow={buying ? "We buy" : "Service"} title={offer.heading} lede={offer.lede}>
        <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-4">
          <Button asChild size="lg">
            <Link href={enquire} {...ev("cta_contact", { at: "service_page", intent: "talk" })}>
              {buying ? "Send your scrap list" : "Ask for a quote"}
              <ArrowRightIcon aria-hidden="true" />
            </Link>
          </Button>
          <p className="text-sm text-ink-600">
            Urgent? Call{" "}
            <a
              href={contact.phoneHref}
              {...ev("call", { at: "service_page", line: "primary" })}
              className="rounded-sm font-mono font-medium text-green-700 underline-offset-4 hover:underline"
            >
              {contact.phone}
            </a>
          </p>
        </div>
      </PageHero>

      <Section ground="tint">
        <Container>
          <div className="grid gap-10 lg:grid-cols-[18rem_1fr] lg:gap-16">
            <aside className="h-fit space-y-4">
              <Panel tone="plain" radius="xl" className="p-6">
                <dl className="space-y-5">
                  <div>
                    <dt className={eyebrow}>Area served</dt>
                    <dd className="mt-1.5 text-sm text-ink-900">{offer.area}</dd>
                  </div>
                  <div>
                    <dt className={eyebrow}>{buying ? "How we pay" : "How it is charged"}</dt>
                    <dd className="mt-1.5 text-sm text-ink-900">{offer.pricing}</dd>
                  </div>
                </dl>
              </Panel>
              <Panel tone="plain" radius="xl" className="p-6">
                <p className={eyebrow}>Not accepted</p>
                <ul className="mt-3 space-y-1.5 text-sm text-ink-900">
                  {offer.notTaken.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </Panel>
            </aside>

            <dl>
              <Row label={buying ? "What we buy" : "What we collect"}>
                <Bullets items={offer.items} />
              </Row>
              <Row label="How it works">
                <ol className="space-y-3">
                  {offer.steps.map((step, i) => (
                    <li key={step} className="flex gap-4">
                      <span aria-hidden="true" className="font-mono text-sm text-green-600">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      {step}
                    </li>
                  ))}
                </ol>
              </Row>
              <Row label="Documents you receive">
                <Bullets items={offer.documents} />
              </Row>
              {stream || offer.product ? (
                <Row label="Where it goes">
                  <ul className="flex flex-wrap gap-x-6 gap-y-2">
                    {stream ? (
                      <li>
                        <Link href={`/materials/${stream.slug}`} className="rounded-sm font-medium text-green-700 underline-offset-4 hover:underline">
                          Stream {stream.index}: {stream.name}
                        </Link>
                      </li>
                    ) : null}
                    {offer.product ? (
                      <li>
                        <Link href="/products" className="rounded-sm font-medium text-green-700 underline-offset-4 hover:underline">
                          {offer.product}
                        </Link>
                      </li>
                    ) : null}
                  </ul>
                </Row>
              ) : null}
            </dl>
          </div>
        </Container>
      </Section>

      <Section ground="light" className="py-12 sm:py-14 lg:py-16">
        <Container>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <Label>Also from FSWS</Label>
            <Button asChild variant="link">
              <Link href="/services">All services</Link>
            </Button>
          </div>
          <ul className="mt-6 flex flex-wrap gap-2">
            {offers
              .filter((o) => o.slug !== offer.slug)
              .map((o) => (
                <li key={o.slug}>
                  <Link
                    href={`/services/${o.slug}`}
                    className="inline-flex items-center rounded-md border border-ink-200 bg-white px-3 py-2 text-sm text-ink-600 transition-colors hover:border-green-300 hover:text-green-700"
                  >
                    {o.name}
                  </Link>
                </li>
              ))}
          </ul>
          <p className="mt-8 text-sm text-ink-600">{exclusion}</p>
        </Container>
      </Section>
    </>
  );
}
