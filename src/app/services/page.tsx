import type { Metadata } from "next";

import { pageMetadata } from "@/lib/seo";
import { ev } from "@/lib/analytics";
import Link from "next/link";

import { PageHero } from "@/components/layout/page-hero";
import { Container, Section, SectionHeader } from "@/components/layout/section";
import { Button } from "@/components/ui/button";
import { Panel } from "@/components/ui/panel";
import { FaqSection, faqJsonLd } from "@/components/sections/faq";
import { OfferCards } from "@/components/sections/offer-cards";
import { faqs, services } from "@/content/services";
import { cta, exclusion } from "@/content/site";

export const metadata: Metadata = pageMetadata({
  title: "Waste management services for factories in SIDCUL Haridwar",
  description:
    "Boiler ash, non-hazardous ETP sludge, canteen and garden waste collected from factories at SIDCUL Haridwar, and factory scrap bought. Weighed, certified, reported.",
  path: "/services",
});

export default function ServicesPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd(faqs)) }}
      />
      <PageHero
        eyebrow="Services"
        title="What we take on, and what you get back"
        lede="The collection is the easy part. The value is in what arrives afterwards: weights you can publish and certificates that name the party who did the work."
      />

      <Section ground="tint">
        <Container>
          <OfferCards />
          <p className="mt-6 text-sm text-ink-600">{exclusion}</p>
        </Container>
      </Section>

      <Section ground="light">
        <Container>
          <SectionHeader
            eyebrow="Scope"
            title="Collection, certificates, reporting and audits"
          />
          <ul className="mt-12 grid gap-5 md:grid-cols-2 lg:mt-16">
            {services.map((service) => (
              <li key={service.slug}>
                <Panel tone="tint" radius="xl" className="h-full p-6 lg:p-7">
                  <span aria-hidden="true" className="font-mono text-xs text-green-600">
                    {service.index}
                  </span>
                  <h3 className="mt-2 text-xl font-extrabold tracking-[-0.015em] text-green-900">
                    {service.title}
                  </h3>
                  <p className="mt-3 max-w-[52ch] text-ink-600">{service.summary}</p>
                  <ul className="mt-5 space-y-2.5">
                    {service.points.map((point) => (
                      <li key={point} className="flex gap-3 text-sm text-ink-900">
                        <span aria-hidden="true" className="mt-2 size-1.5 shrink-0 rounded-full bg-green-600" />
                        {point}
                      </li>
                    ))}
                  </ul>
                </Panel>
              </li>
            ))}
          </ul>
        </Container>
      </Section>

      <FaqSection
        items={faqs}
        ground="tint"
        lede="The full set. Every answer here is one we can produce a document for."
      />

      <Section ground="deep" className="py-14 sm:py-16 lg:py-20">
        <Container>
          <div className="flex flex-wrap items-center justify-between gap-8">
            <h2 className="max-w-[30ch] text-3xl font-extrabold tracking-[-0.025em] text-balance text-white sm:text-4xl">
              Tell us the site, the streams and the volumes
            </h2>
            <Button asChild size="lg" variant="light">
              <Link href={cta.primary.href} {...ev("cta_contact", { at: "services", intent: cta.primary.intent })}>
                {cta.primary.label}
              </Link>
            </Button>
          </div>
        </Container>
      </Section>
    </>
  );
}
