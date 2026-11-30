import type { Metadata } from "next";
import type { ReactNode } from "react";

import { pageMetadata } from "@/lib/seo";

import { PageHero } from "@/components/layout/page-hero";
import { Container, Rule, Section } from "@/components/layout/section";
import { contact, site } from "@/content/site";

export const metadata: Metadata = pageMetadata({
  title: "Privacy policy",
  description:
    "What this site collects: the enquiry you send, and a cookie-free count of how the site is used.",
  path: "/privacy",
});

/**
 * Plain statements of what the code does: the enquiry route
 * (src/app/api/enquiry/route.ts) and the measurement in lib/analytics.ts.
 * Change this page when either changes.
 */

const UPDATED = "30 November 2026";

function Block({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <div id={id} className="grid scroll-mt-28 gap-4 lg:grid-cols-[18rem_1fr] lg:gap-16">
      <h2 className="text-xl font-extrabold tracking-[-0.015em] text-green-900">{title}</h2>
      <div className="max-w-[62ch] space-y-4 text-ink-600">{children}</div>
    </div>
  );
}

function List({ items }: { items: string[] }) {
  return (
    <ul className="space-y-2">
      {items.map((item) => (
        <li key={item} className="border-t border-ink-200 pt-2 text-sm text-ink-900">
          {item}
        </li>
      ))}
    </ul>
  );
}

export default function PrivacyPage() {
  return (
    <>
      <PageHero
        eyebrow="Privacy"
        title="What this site collects"
        lede="The enquiry you choose to send us, and a count of how the site is used. No cookies."
      />

      <Section ground="light">
        <Container className="space-y-12 lg:space-y-16">
          <Block id="who" title="Who we are">
            <p>
              This site is run by {site.legalName}, {contact.registeredOffice}.
            </p>
          </Block>

          <Rule />

          <Block id="enquiries" title="Enquiries">
            <p>The enquiry form asks for:</p>
            <List
              items={[
                "Your name",
                "Your email address or phone number, or both",
                "Your organisation, if you give it",
                "The waste stream, site location, approximate volume and when you need to start, if you choose them",
                "Your message, if you write one",
              ]}
            />
            <p>
              It reaches us as an email to {contact.email}, sent through Resend, an email
              delivery service. This site keeps no copy. We use it to reply to you, quote,
              follow up and keep business records.
            </p>
            <p>
              To stop the form being sent repeatedly, this site holds your IP address briefly
              in memory and does not store it. Our hosting providers keep their own request
              logs.
            </p>
          </Block>

          <Rule />

          <Block id="security" title="Security">
            <p>
              We follow reasonable security practices and procedures for what you send, as
              the Information Technology (Reasonable Security Practices and Procedures and
              Sensitive Personal Data or Information) Rules, 2011 require. The site and the
              form are served only over HTTPS, the enquiry goes to Resend over HTTPS, and this
              site stores nothing from it.
            </p>
          </Block>

          <Rule />

          <Block id="analytics" title="Measurement">
            <p>
              We count how the site is used with Umami, open-source analytics run on servers
              operated for us, not by an analytics company. It reaches Umami through this
              site’s own address. It sets no cookies and does not store your IP address, which
              it uses only to work out the country and city and to tell one day’s visitors
              apart.
            </p>
            <p>
              Umami records the pages opened, the site or campaign link that brought you, your
              type of device, browser, screen size and language, and how fast pages load. We
              also count these actions:
            </p>
            <List
              items={[
                "Sending the enquiry form: whether it included an organisation and a phone number, and the waste stream and start time you chose from the lists. Never what you typed.",
                "The form failing to send, and why: a missing field, too many attempts, or a fault.",
                "Tapping a phone number or email address.",
                "Downloading the company profile or a brand file.",
                "Which button took you to the contact page.",
              ]}
            />
            <p>
              Separately, the server counts each enquiry it delivers, with the same answers,
              and each page fetched by a search engine or AI crawler.
            </p>
          </Block>

          <Rule />

          <Block id="contact" title="Questions">
            <p>
              Write to{" "}
              <a
                href={`mailto:${contact.email}`}
                className="rounded-sm font-medium text-green-600 underline-offset-4 hover:underline"
              >
                {contact.email}
              </a>
              .
            </p>
            <p className="text-sm">Updated {UPDATED}.</p>
          </Block>
        </Container>
      </Section>
    </>
  );
}
