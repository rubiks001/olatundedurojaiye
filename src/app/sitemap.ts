import type { MetadataRoute } from "next";
import { getBrands, getProducts, getPublishedProjects } from "@/lib/content";
import { site } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ["", "/work", "/brand", "/products", "/research", "/achievements", "/the-solve", "/about", "/contact", "/privacy"];
  return [
    ...pages.map((p) => ({ url: `${site.url}${p}`, changeFrequency: "monthly" as const, priority: p === "" ? 1 : 0.7 })),
    ...getPublishedProjects().map((p) => ({ url: `${site.url}/work/${p.slug}`, priority: 0.8 })),
    ...getBrands().map((b) => ({ url: `${site.url}/brand/${b.slug}`, priority: 0.8 })),
    ...getProducts().map((p) => ({ url: `${site.url}/products/${p.slug}`, priority: 0.6 })),
  ];
}
