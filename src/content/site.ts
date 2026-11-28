/**
 * Site-level constants: identity, navigation, contact.
 * Registration numbers live in credentials.ts and are imported where needed
 * rather than duplicated.
 */

export const site = {
  name: "FirstSources Waste Solutions",
  shortName: "FSWS",
  legalName: "FirstSources Waste Solutions Private Limited",
  /** The one public origin. Vercel serves www.fsws.in and redirects the apex
   *  to it, so canonical tags, og:url, JSON-LD, robots.txt and the sitemap all
   *  name www. Everything that needs an absolute URL builds it from this. */
  url: "https://www.fsws.in",
  /** Used as the default meta description and in the JSON-LD. */
  description:
    "Waste management for industrial and commercial sites in Uttarakhand. A named end use for every stream, with the certificate that evidences it.",
  locality: "Haridwar",
  region: "Uttarakhand",
  country: "IN",
  founded: "2019",
  /** Homepage title and description: what FSWS does, where, in the words a
   *  plant buyer searches with. `description` above stays the house line. */
  homeTitle: "Industrial waste management and scrap buying, SIDCUL Haridwar",
  homeDescription:
    "Boiler ash, non-hazardous ETP sludge, canteen and garden waste collected from factories at SIDCUL Haridwar, and factory scrap bought. UKPCB consented.",
} as const;

export const contact = {
  email: "help@fsws.in",
  phone: "+91 90688 55443",
  phoneHref: "tel:+919068855443",
  altPhone: "+91 74095 16090",
  altPhoneHref: "tel:+917409516090",
  address: "SIDCUL, Haridwar, Uttarakhand",
  /** As printed on the letterhead. Used where the legal entity has to be named in full. */
  registeredOffice: "P3A-221-222, Deep Ganga Apartments, Sector-5, SIDCUL, Haridwar, Uttarakhand 249403",
  /** The same address in parts, for the JSON-LD PostalAddress. */
  registeredOfficeParts: {
    street: "P3A-221-222, Deep Ganga Apartments, Sector-5, SIDCUL",
    locality: "Haridwar",
    region: "Uttarakhand",
    postalCode: "249403",
  },
} as const;

/** The exclusion line from every FSWS service quote. */
export const exclusion = "We do not collect hazardous or biomedical waste.";

export const nav = [
  { label: "Materials", href: "/materials" },
  { label: "Services", href: "/services" },
  { label: "Products", href: "/products" },
  { label: "Credentials", href: "/credentials" },
  { label: "About", href: "/about" },
] as const;

/** Calls to action. `intent` is what a /contact link is for, sent with its
 *  cta_contact event (lib/analytics.ts); each component adds where it sits. */
export const cta = {
  primary: { label: "Talk to us", href: "/contact", intent: "talk" },
  documents: { label: "Request documents", href: "/contact", intent: "documents" },
  testResults: { label: "Request test results", href: "/contact", intent: "test_results" },
  secondary: { label: "View credentials", href: "/credentials" },
} as const;
