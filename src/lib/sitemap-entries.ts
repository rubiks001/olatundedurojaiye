import type { MetadataRoute } from "next";
import { getBrands, getProducts, getPublishedProjects } from "./content";
import { abs } from "./seo";

/**
 * When each page last really changed. Search engines ignore these dates if they are wrong,
 * so update a date only when its page changes. Case studies, brands and products use
 * `updated:` in their own content file.
 */
const pages: [path: string, updated: string][] = [
  ["/", "2026-12-22"],
  ["/work", "2026-12-22"],
  ["/brand", "2026-12-22"],
  ["/products", "2026-12-22"],
  ["/games", "2026-12-21"],
  ["/research", "2026-12-11"],
  ["/achievements", "2026-12-12"],
  ["/the-solve", "2026-12-12"],
  ["/about", "2026-12-21"],
  ["/contact", "2026-12-11"],
  ["/privacy", "2026-12-12"],
];

export function sitemapEntries(): MetadataRoute.Sitemap {
  return [
    ...pages.map(([path, updated]) => ({ url: abs(path), lastModified: updated })),
    ...getPublishedProjects().map((p) => ({ url: abs(`/work/${p.slug}`), lastModified: p.updated })),
    ...getBrands().map((b) => ({ url: abs(`/brand/${b.slug}`), lastModified: b.updated })),
    ...getProducts().map((p) => ({ url: abs(`/products/${p.slug}`), lastModified: p.updated })),
  ];
}
