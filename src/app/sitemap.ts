import type { MetadataRoute } from "next";
import { site } from "@/content/site";
import { streams } from "@/content/streams";
import { offers } from "@/content/services";

/**
 * Every indexable URL, on the one canonical origin (site.url).
 *
 * No lastModified: the only date available here is the build time, which
 * stamps every URL as changed on every deploy and so tells a crawler nothing.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  // /brand is deliberately absent. It is noindex, and listing a noindex URL in
  // a sitemap asks a crawler to fetch a page and then tells it to forget what
  // it found, which is how a site accumulates coverage warnings.
  const routes = [
    { path: "", priority: 1 },
    { path: "/services", priority: 0.9 },
    { path: "/materials", priority: 0.9 },
    { path: "/credentials", priority: 0.9 },
    { path: "/products", priority: 0.7 },
    { path: "/about", priority: 0.6 },
    { path: "/contact", priority: 0.6 },
    { path: "/privacy", priority: 0.2 },
  ];

  return [
    ...routes.map((r) => ({ url: `${site.url}${r.path}`, priority: r.priority })),
    ...offers.map((o) => ({ url: `${site.url}/services/${o.slug}`, priority: 0.8 })),
    ...streams.map((s) => ({ url: `${site.url}/materials/${s.slug}`, priority: 0.5 })),
  ];
}
