import type { MetadataRoute } from "next";
import { site } from "@/lib/site";

/** Crawlers that copy sites to train AI or resell data. Search engines and AI search are not on this list. */
const copiers = ["GPTBot", "CCBot", "ClaudeBot", "anthropic-ai", "Google-Extended", "Applebot-Extended", "Bytespider", "Amazonbot", "meta-externalagent", "FacebookBot", "Diffbot", "Omgilibot", "cohere-ai", "ImagesiftBot", "PetalBot", "DataForSeoBot", "SemrushBot", "AhrefsBot", "MJ12bot", "DotBot"];

export default function robots(): MetadataRoute.Robots {
  return { rules: [{ userAgent: "*", allow: "/", disallow: ["/api/", "/the-solve/confirmed"] }, { userAgent: copiers, disallow: "/" }], sitemap: [`${site.url}/sitemap.xml`, `${site.url}/sitemap.txt`] };
}
