import { sitemapEntries } from "@/lib/sitemap-entries";

export const dynamic = "force-static";

/** The same pages as sitemap.xml in Google's plain-text format: a second address to submit if the XML one gets stuck. */
export function GET() {
  return new Response(sitemapEntries().map((e) => e.url).join("\n") + "\n", { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
