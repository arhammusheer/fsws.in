import { z } from "zod";
import { clientSchema, faqSchema, offerSchema, serviceSchema, validate } from "./schema";

/** The commercial offer, written for a procurement or EHS reader. */
export const services = validate(
  z.array(serviceSchema).min(1),
  [
    {
      slug: "collection-and-segregation",
      index: "01",
      title: "Collection and segregation",
      summary:
        "Scheduled collection from site, with material sorted to stream on arrival at Haridwar and recorded by weight.",
      points: [
        "Consignments weighed at the collection site and again on arrival",
        "Sorted to stream, with contaminants and moisture recorded by weight",
        "Movement against a delivery document, with an e-way bill where the consignment value requires one",
      ],
    },
    {
      slug: "end-use-documentation",
      index: "02",
      title: "End-use documentation",
      summary:
        "A certificate for every consignment, from the party that performed the recovery, tied back to the weights recorded at your gate.",
      points: [
        "Certificates issued by FSWS where the processing happens at Haridwar under its own consent",
        "Certificates issued by the mill or registered recycler where they perform the work, forwarded unaltered",
        "Each one referenced to the consignment and its weighments",
      ],
    },
    {
      slug: "reporting",
      index: "03",
      title: "Reporting",
      summary:
        "Weights reported by stream and by route, per consignment or on an agreed monthly cycle.",
      points: [
        "Split by route: reused, recycled, recovered, disposed",
        "Loads rejected downstream reported with the reason before invoicing",
        "Any fraction that cannot be recovered reported rather than absorbed into a single diversion figure",
      ],
    },
    {
      slug: "electronic-and-battery",
      index: "04",
      title: "Electronic equipment and batteries",
      summary:
        "A single window for IT hardware, electronics and used batteries, graded for reuse and otherwise transferred to authorised recyclers.",
      points: [
        "Assets tracked from pickup to final disposition",
        "Repair, upgrade and spares harvesting where equipment has life left",
        "Transfer to authorised recyclers, whose certificates are forwarded to you",
      ],
    },
    {
      slug: "audits",
      index: "05",
      title: "Waste audits",
      summary:
        "A survey of what a site actually generates, so segregation and contracts can be set against real composition rather than assumption.",
      points: [
        "Composition by stream and by weight",
        "Where value is being lost to poor segregation at source",
        "What can be routed to a higher recovery option than it is today",
      ],
    },
  ],
  "content/services.ts:services",
);

/**
 * What FSWS is paid to take away, and what it buys: one page each at
 * /services/<slug>. Only streams FSWS invoices or buys today are listed.
 *
 * Sources, all in the Group Wiki (FSWS 00, 03, 06) and the quotes library:
 *   boiler ash      HUL quote 20.01.2025 (per kg, tractor-trolley), Wipro work
 *                   order WEL/CONT/FSWSPL/24-25/01 (end-use certificate every
 *                   six months), EFS monthly POs for ITC boilers
 *   ETP sludge      ITC quote 04.04.2024 (sludge and potato peel, per kg, "We
 *                   do not collect hazardous waste"), HUL quote 20.01.2025
 *   canteen/garden  ITC quotes 31.03.2024 and 11.04.2025 (fixed per month,
 *                   tractor-trolley, cost break-up, scope of work), HUL
 *                   monthly quotes 2024, ITC end-use certificate (composting)
 *   scrap           ITC Filtrona procurement quote 01.04.2026 (per kg, handover
 *                   at premises, 30-day or financial-year validity), BHEL iron
 *                   drums 25.07.2025 (per piece), Techfab scrap rate list
 *                   25.01.2025; payment by cheque, bank transfer or NEFT
 * Gate passes, client weighbridge weights and monthly POs and bills are from
 * the operations record (FSWS 06). No rate, client name or volume is shown.
 */
export const offers = validate(
  z.array(offerSchema).min(1),
  [
    {
      slug: "boiler-ash-removal",
      name: "Boiler ash removal",
      title: "Boiler ash removal for factories in SIDCUL Haridwar",
      description:
        "Boiler and fly ash lifted from factories at SIDCUL Haridwar by tractor-trolley, weighed at your gate and taken to our works for EcoBricks. Billed per kg.",
      heading: "Boiler ash removal for factories in SIDCUL Haridwar",
      lede: "Ash lifted from your boiler house by tractor-trolley, weighed at your gate and taken to our works at Haridwar, where ash is pressed into EcoBricks.",
      direction: "service",
      enquiry: "boiler_ash",
      summary: "Boiler and fly ash lifted by tractor-trolley, weighed at your gate and pressed into EcoBricks at Haridwar.",
      items: [
        "Boiler ash and fly ash from factory boilers, including biomass boilers",
        "Lifted from one dedicated point in your premises, on a schedule or as needed",
      ],
      area: "Factories at SIDCUL Haridwar, where our works are. For a site elsewhere in Uttarakhand, tell us the location and we will confirm.",
      steps: [
        "Ash is loaded into our tractor-trolley at the collection point agreed with your team.",
        "Each load leaves your gate against a gate pass and is weighed on your weighbridge.",
        "It is taken to our works at Haridwar and weighed again on arrival.",
        "At the works, ash is blended with an FSWS binder and cold pressed into EcoBricks.",
      ],
      documents: [
        "Gate pass and weighment for every load",
        "A monthly bill against your purchase order, with the weights for the month",
        "An end-use certificate from FSWS, at the interval your contract sets",
        "A copy of our UKPCB consent, on request",
      ],
      pricing: "Charged per kilogram lifted, on the weights recorded at your gate. GST extra.",
      notTaken: ["Hazardous waste", "Biomedical waste"],
      stream: "industrial-ash",
      product: "EcoBricks",
    },
    {
      slug: "etp-sludge-removal",
      name: "ETP sludge removal",
      title: "Non-hazardous ETP sludge removal, SIDCUL Haridwar",
      description:
        "Non-hazardous ETP sludge and process waste such as potato peel lifted from factories at SIDCUL Haridwar by tractor-trolley. Weighed at your gate, billed per kg.",
      heading: "Non-hazardous ETP sludge removal for factories in Haridwar",
      lede: "Sludge from your effluent treatment plant, lifted by tractor-trolley, weighed at your gate and taken to our works at Haridwar. We take it only where it is non-hazardous.",
      direction: "service",
      enquiry: "etp_sludge",
      summary: "Non-hazardous ETP sludge and process waste such as potato peel, lifted and weighed at your gate.",
      items: [
        "Non-hazardous sludge from effluent treatment plants",
        "Organic process waste such as potato peel, lifted with the sludge",
      ],
      area: "Factories at SIDCUL Haridwar, where our works are. For a site elsewhere in Uttarakhand, tell us the location and we will confirm.",
      steps: [
        "Sludge is loaded into our tractor-trolley at the collection point agreed with your team.",
        "Each load leaves your gate against a gate pass and is weighed on your weighbridge.",
        "It is taken to our works at Haridwar and weighed again on arrival.",
      ],
      documents: [
        "Gate pass and weighment for every load",
        "A monthly bill against your purchase order, with the weights for the month",
        "An end-use certificate from FSWS, at the interval your contract sets",
        "A copy of our UKPCB consent, on request",
      ],
      pricing: "Charged per kilogram lifted, on the weights recorded at your gate. GST extra.",
      notTaken: [
        "ETP sludge classified as hazardous waste in your consent or authorisation",
        "Biomedical waste",
      ],
    },
    {
      slug: "canteen-and-garden-waste",
      name: "Canteen and garden waste",
      title: "Canteen and garden waste composting for factories in Haridwar",
      description:
        "Canteen food, garden and housekeeping waste lifted from factories at SIDCUL Haridwar by a dedicated tractor-trolley. Food and green waste composted at our works.",
      heading: "Canteen, garden and housekeeping waste collection for factories",
      lede: "A tractor-trolley assigned to your site lifts canteen food, horticulture and housekeeping waste. Food and green waste are composted at our works at Haridwar into TerraVita.",
      direction: "service",
      enquiry: "canteen_garden",
      summary: "Food, garden and housekeeping waste lifted by a dedicated tractor-trolley. Food and green waste are composted into TerraVita.",
      items: [
        "Canteen and kitchen food waste",
        "Horticulture and garden waste, including dry leaves",
        "Housekeeping waste, from one dedicated point in your premises",
      ],
      area: "Factories at SIDCUL Haridwar, where our works are. For a site elsewhere in Uttarakhand, tell us the location and we will confirm.",
      steps: [
        "A tractor and trolleys, with a driver, are assigned to your site.",
        "Waste is lifted from the agreed point every working day, or as needed.",
        "Each trolley leaves your gate against a gate pass.",
        "At our works, food and green waste are windrow composted with a proprietary culture. Composting is one of the processes named on our UKPCB consent.",
      ],
      documents: [
        "Gate pass for every trolley, with rounds or weights recorded",
        "A monthly bill against your purchase order",
        "An end-use certificate from FSWS stating that the waste is composted",
        "A copy of our UKPCB consent, on request",
      ],
      pricing: "A fixed monthly charge covering the tractor and trolleys, driver, diesel, unloading and composting. GST extra.",
      notTaken: ["Hazardous waste", "Biomedical waste"],
      stream: "horticulture-and-green-waste",
      product: "TerraVita",
    },
    {
      slug: "scrap-buying",
      name: "Factory scrap buying",
      title: "Factory scrap buying in Haridwar: cardboard, iron, drums, plastics",
      description:
        "We buy factory scrap: corrugated cardboard, iron and MS scrap, empty drums, plastics, wood and aluminium. Rate per kg or per piece, paid by bank transfer or cheque.",
      heading: "We buy factory scrap",
      lede: "Cardboard, iron, drums, plastics, wood and aluminium from industrial sites, bought at a quoted rate per kilogram or per piece and collected from your premises.",
      direction: "purchase",
      enquiry: "scrap",
      summary: "Cardboard, iron, drums, plastics, wood and aluminium, bought per kilogram or per piece.",
      items: [
        "Corrugated cardboard and cartons, trays, lids and duplex board",
        "Iron and MS scrap, including cut sheet and rod",
        "Empty drums, MS and plastic, including damaged drums",
        "Plastics, including empty plastic and gunny bags",
        "Wooden scrap and aluminium scrap",
        "Production rejects, such as cellulose acetate filter rods",
      ],
      area: "Factories at SIDCUL Haridwar and across Haridwar, and regular lots from factories in other states.",
      steps: [
        "Send us the list of items with approximate quantities, or photographs.",
        "We quote a rate per kilogram, or per piece for drums, valid for 30 days or for the financial year on a recurring contract.",
        "The material is handed over at your premises and weighed.",
        "You invoice us. We pay by bank transfer, NEFT or cheque, as agreed in the purchase terms.",
      ],
      documents: [
        "A written quotation stating the rate basis, taxes, handover and validity",
        "Our GST, Udyam, CIN and UKPCB consent for your vendor file",
      ],
      pricing: "FSWS pays you. Rates are quoted per kilogram, or per piece for drums, and move with the market. GST is charged on your invoice as applicable.",
      notTaken: [
        "Drums and containers that are not empty",
        "Hazardous waste",
        "Biomedical waste",
      ],
      stream: "cardboard-and-paper",
    },
  ],
  "content/services.ts:offers",
);

export type Offer = (typeof offers)[number];

export const offerBySlug = (slug: string): Offer | undefined =>
  offers.find((o) => o.slug === slug);

/** The offer a stream page links to, if there is one. */
export const offerForStream = (streamSlug: string): Offer | undefined =>
  offers.find((o) => o.stream === streamSlug);

export const clients = validate(
  z.array(clientSchema).min(1),
  [
    { name: "ITC", logo: "/assets/clients/ITC-light.png" },
    { name: "Unilever", logo: "/assets/clients/Unilever-light.png" },
    { name: "Wipro", logo: "/assets/clients/Wipro-light.png" },
    { name: "BHEL", logo: "/assets/clients/BHEL-light.png" },
    { name: "EFS", logo: "/assets/clients/EFS-light.png" },
    // Solid geometric wordmark, no ascenders, no descriptor line: at the wall's
    // measured height it reads about half as large again as its neighbours.
    { name: "SKF India", logo: "/assets/clients/SKF-light.png", scale: 0.62 },
    { name: "Themis Medicare", logo: "/assets/clients/Themis-light.png" },
  ],
  "content/services.ts:clients",
);

export type Client = (typeof clients)[number];

/**
 * Cut from twelve generic entries to the questions a corporate buyer actually
 * asks during due diligence.
 */
export const faqs = validate(
  z.array(faqSchema).min(1),
  [
    {
      question: "Who issues the end-use certificate?",
      answer:
        "Whichever party performs the recovery. Where the processing happens at Haridwar under the FSWS consent, FSWS issues it. Where a paper mill or a registered recycler does the work, they issue it and FSWS forwards it unaltered with the consignment reference attached.",
    },
    {
      question: "Does FSWS hold a plastic waste recycling registration?",
      answer:
        "No. Plastic recycling is performed by a registered recycler, who holds the registration and issues the certificate. FSWS collects, sorts to polymer, cleans and bales. The consent held by FSWS covers compacting and grinding of plastic waste at 100 MT per month.",
    },
    {
      question: "What consent does FSWS operate under?",
      answer:
        "A Consolidated Consent to Operate and Authorisation from the Uttarakhand Pollution Control Board, granted under the Water Act, the Air Act and the Hazardous Waste Rules. CAF ID 23387, application 2652160, valid to 31 March 2030. A copy is provided on request.",
    },
    {
      question: "Can we audit the facility and the records?",
      answer:
        "Yes. The Haridwar facility and the consignment records are open to inspection, and visits to the receiving mill or recycler can be arranged. Records are retained per consignment.",
    },
    {
      question: "How is material tracked between our gate and its end use?",
      answer:
        "Each consignment is weighed and signed off at the collection site, moved against a delivery document, re-weighed on arrival at Haridwar, sorted to stream with contaminants recorded, then dispatched to the named processor against invoice and weighment. Receipt is acknowledged by the processor.",
    },
    {
      question: "What happens to material that cannot be recovered?",
      answer:
        "It is reported by weight with the reason, and the route is agreed rather than chosen for you. Wax and grease coated board, multi-layer laminates and metallised film are the usual cases.",
    },
    {
      question: "Do you report a single diversion figure?",
      answer:
        "No. Weights are reported against four routes separately: reused, recycled, recovered and disposed. A blended figure hides the difference between reuse and disposal and does not hold up under scrutiny.",
    },
    {
      question: "How do we start?",
      answer:
        "Tell us the site, the streams and the approximate volumes. We will come back with a collection schedule, the routes each stream would take and the certificate you would receive for each.",
    },
  ],
  "content/services.ts:faqs",
);

export type Faq = (typeof faqs)[number];
