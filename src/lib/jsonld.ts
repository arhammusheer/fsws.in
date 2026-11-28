import { contact, site } from "@/content/site";
import { registrations } from "@/content/credentials";
import { offers, type Offer } from "@/content/services";

/**
 * Structured data, built in one place from the content modules.
 *
 * The entity is a LocalBusiness with the registered office exactly as printed
 * on the letterhead, the phone numbers and the enquiry email in plain text, so
 * a crawler or an assistant that runs no JavaScript still reads them. Each
 * service page adds a Service that points back to it by @id.
 *
 * Nothing here that is not on a document: no geo coordinates, opening hours
 * or profiles elsewhere until they exist.
 */

const ORG_ID = `${site.url}/#organization`;

const absolute = (path: string) => new URL(path, site.url).toString();

export function organizationJsonLd() {
  const value = (label: string) => registrations.find((r) => r.label === label)?.value;
  const office = contact.registeredOfficeParts;
  return {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    "@id": ORG_ID,
    name: site.name,
    legalName: site.legalName,
    alternateName: site.shortName,
    url: site.url,
    logo: absolute("/brand/fsws-green.svg"),
    description: site.description,
    foundingDate: site.founded,
    identifier: { "@type": "PropertyValue", propertyID: "CIN", value: value("CIN") },
    taxID: value("GSTIN"),
    email: contact.email,
    telephone: contact.phone,
    contactPoint: [
      { "@type": "ContactPoint", contactType: "sales", telephone: contact.phone, email: contact.email },
      { "@type": "ContactPoint", contactType: "sales", telephone: contact.altPhone },
    ],
    address: {
      "@type": "PostalAddress",
      streetAddress: office.street,
      addressLocality: office.locality,
      addressRegion: office.region,
      postalCode: office.postalCode,
      addressCountry: site.country,
    },
    areaServed: { "@type": "State", name: site.region },
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "Waste collection and scrap buying",
      itemListElement: offers.map((o) => ({
        "@type": "Offer",
        itemOffered: { "@type": "Service", name: o.name, url: absolute(`/services/${o.slug}`) },
      })),
    },
  };
}

export function serviceJsonLd(offer: Offer) {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    "@id": `${absolute(`/services/${offer.slug}`)}#service`,
    name: offer.name,
    serviceType: offer.name,
    description: offer.description,
    url: absolute(`/services/${offer.slug}`),
    provider: { "@id": ORG_ID },
    areaServed: { "@type": "City", name: site.locality },
  };
}
