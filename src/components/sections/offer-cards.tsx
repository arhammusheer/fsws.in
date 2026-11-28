import Link from "next/link";
import { ArrowRightIcon } from "lucide-react";

import { Panel } from "@/components/ui/panel";
import { offers } from "@/content/services";

/**
 * The four service pages as cards: what is collected or bought, and where it
 * goes. Used on the homepage and on /services, so each page is linked from
 * both and says in its card what the page answers.
 */
export function OfferCards({ tone = "plain" }: { tone?: "plain" | "tint" }) {
  return (
    <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
      {offers.map((offer) => (
        <li key={offer.slug}>
          <Panel tone={tone} radius="xl" className="flex h-full flex-col p-6">
            <p className="text-[0.7rem] font-bold tracking-[0.16em] text-green-600 uppercase">
              {offer.direction === "purchase" ? "We buy" : "We collect"}
            </p>
            <h3 className="mt-2 text-xl font-extrabold tracking-[-0.015em] text-green-900">
              <Link href={`/services/${offer.slug}`} className="rounded-sm hover:text-green-700">
                {offer.name}
              </Link>
            </h3>
            <p className="mt-3 text-sm text-ink-600">{offer.summary}</p>
            <Link
              href={`/services/${offer.slug}`}
              className="mt-auto inline-flex items-center gap-1.5 pt-5 text-sm font-medium text-green-700 underline-offset-4 hover:underline"
              aria-label={`${offer.name}: how it works`}
            >
              How it works
              <ArrowRightIcon aria-hidden="true" className="size-4" />
            </Link>
          </Panel>
        </li>
      ))}
    </ul>
  );
}
