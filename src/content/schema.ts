import { z } from "zod";

/**
 * Content schemas. Every content module is parsed through one of these at
 * module load, so a missing field or a typo fails `next build` rather than
 * reaching production.
 *
 * Copy rules checked by `prose` below, carried from the print work:
 *   - no em dashes, and none of the claims brand.fsws.in prohibits: these fail
 *     the build (BANNED)
 *   - unevidenced superlatives, and a title or meta description too long for
 *     a results page: these print a warning and the build goes on (WARN)
 * Numbers that appear in copy must be traceable to a document. The authorised
 * capacities in credentials.ts come from the UKPCB consent; nothing else on the
 * site may state a tonnage.
 */

/** Fail the build. Greenwashing claims are a real risk for a waste company. */
const BANNED = [
  { pattern: /—/, why: "em dash: use a comma, colon or full stop" },
  { pattern: /\bzero waste\b/i, why: "prohibited claim (brand.fsws.in)" },
  { pattern: /\b100\s*%\s*eco/i, why: "prohibited claim (brand.fsws.in)" },
  { pattern: /\beco-friendly\b/i, why: "unevidenced claim" },
] as const;

/** Print a warning; the build goes on. */
const WARN = [
  { pattern: /\bleading provider\b/i, why: "unevidenced superlative" },
  { pattern: /\bworld[- ]class\b/i, why: "unevidenced superlative" },
  { pattern: /\bbest[- ]in[- ]class\b/i, why: "unevidenced superlative" },
] as const;

const warned = new Set<string>();

/**
 * Prints a content warning once per process, on the server only: in `next
 * dev` and during `next build`, not in the browser (some content reaches
 * client components) and not at request time in production.
 */
function warn(message: string) {
  if (typeof window !== "undefined") return;
  if (process.env.NODE_ENV === "production" && process.env.NEXT_PHASE !== "phase-production-build") return;
  if (warned.has(message)) return;
  warned.add(message);
  console.warn(`[content] warning: ${message}`);
}

const quote = (value: string) => JSON.stringify(value.slice(0, 60));

/** A string of user-facing copy, checked against the brand's banned language. */
export const prose = z.string().superRefine((value, ctx) => {
  for (const { pattern, why } of BANNED) {
    if (pattern.test(value)) {
      ctx.addIssue({
        code: "custom",
        message: `Banned copy in ${quote(value)}: ${why}`,
      });
    }
  }
  for (const { pattern, why } of WARN) {
    if (pattern.test(value)) warn(`${quote(value)}: ${why}`);
  }
});

/** Copy that should stay under `max` characters to show whole in search results. Over it warns, never fails. */
const fits = (max: number, what: string) => (value: string) => {
  if (value.length > max) warn(`${what} over ${max} characters (${value.length}): ${quote(value)}`);
};

export const detailSchema = z.object({
  label: z.string(),
  body: prose,
});

export const streamSchema = z.object({
  slug: z.string().regex(/^[a-z0-9-]+$/),
  /** Two-digit index. The cohesion device: it appears on the routing map, in
   *  the summary table and as the oversized marker on the stream page. */
  index: z.string().regex(/^\d{2}$/),
  name: z.string(),
  qualifier: z.string().optional(),
  summary: prose,
  processing: prose,
  endUse: prose,
  /** Who physically performs the recovery. Drives the filled vs hollow node on
   *  the routing map, and therefore who issues the certificate. */
  processedBy: z.enum(["fsws", "external"]),
  certifier: z.string(),
  /** False where material re-enters service without being reprocessed, which
   *  the map draws as a dotted tail. Currently only rigid plastic reuse. */
  reprocessed: z.boolean(),
  detail: z.array(detailSchema).min(1),
});

export const capacitySchema = z.object({
  process: z.string(),
  quantity: z.string(),
  period: z.string(),
});

export const credentialSchema = z.object({
  label: z.string(),
  value: z.string(),
  note: z.string().optional(),
});

export const serviceSchema = z.object({
  slug: z.string().regex(/^[a-z0-9-]+$/),
  index: z.string().regex(/^\d{2}$/),
  title: z.string(),
  summary: prose,
  points: z.array(prose).min(1),
});

/**
 * A page for one thing FSWS is paid to take away, or buys. Every line is
 * transcribed from a quote, purchase order, certificate or the operations
 * record; prices are described by basis only, never as figures.
 */
export const offerSchema = z.object({
  slug: z.string().regex(/^[a-z0-9-]+$/),
  /** Short name for links and navigation. */
  name: z.string(),
  /** The page's <title>, in the words a buyer searches with: service, place. */
  title: z.string().superRefine(fits(80, "title")),
  description: prose.superRefine(fits(170, "meta description")),
  heading: prose,
  lede: prose,
  /** One line for the cards on the homepage and /services. */
  summary: prose,
  /** "service": the client pays FSWS. "purchase": FSWS pays the client. */
  direction: z.enum(["service", "purchase"]),
  /** Preselects the enquiry form's stream (content/enquiry.ts). */
  enquiry: z.string(),
  items: z.array(prose).min(1),
  area: prose,
  steps: z.array(prose).min(1),
  documents: z.array(prose).min(1),
  pricing: prose,
  notTaken: z.array(prose).min(1),
  /** Related stream and product pages, for internal links. */
  stream: z.string().optional(),
  product: z.string().optional(),
});

export const productSchema = z.object({
  slug: z.string().regex(/^[a-z0-9-]+$/),
  name: z.string(),
  /** Which line it comes off. Drives the grouping on /products. */
  category: z.enum(["ash", "green"]),
  madeFrom: z.string(),
  summary: prose,
  specs: z.array(z.object({ label: z.string(), value: z.string() })),
  images: z.array(z.string().startsWith("/")),
});

export const clientSchema = z.object({
  name: z.string(),
  logo: z.string().startsWith("/"),
  /**
   * Optical correction, applied on top of the wall's uniform mark height.
   *
   * Setting every mark to the same measured height does not make them look the
   * same size. A wide, heavy wordmark with no ascenders and no descriptor line
   * fills its box completely and reads far larger than a square mark or one
   * carrying a tagline underneath. Only set this where a mark is visibly out of
   * step with its neighbours, and say which way in a comment.
   */
  scale: z.number().min(0.4).max(1.4).optional(),
});

export const faqSchema = z.object({
  question: z.string(),
  answer: prose,
});

/**
 * Parse and surface a readable error. Zod's default message is a JSON blob,
 * which is unhelpful when the failure happens during a build.
 */
export function validate<T extends z.ZodType>(
  schema: T,
  data: unknown,
  source: string,
): z.infer<T> {
  const result = schema.safeParse(data);
  if (!result.success) {
    const issues = result.error.issues
      .map((i) => `  ${i.path.join(".") || "(root)"}: ${i.message}`)
      .join("\n");
    throw new Error(`Invalid content in ${source}:\n${issues}`);
  }
  return result.data;
}
