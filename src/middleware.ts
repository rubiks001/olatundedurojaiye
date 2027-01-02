import { NextResponse, type NextRequest } from "next/server";

/**
 * Turns away scraping tools and AI training crawlers. Search engines, link previews and AI search stay welcome.
 * It can't stop a scraper that pretends to be a browser: Cloudflare's own bot settings do that part.
 */
const SCRAPERS =
  /^$|curl|wget|python|scrapy|aiohttp|httpx|httrack|libwww|go-http-client|node-fetch|axios|okhttp|java\/|colly|phantomjs|headlesschrome|sitesucker|webcopier|gptbot|ccbot|claudebot|anthropic-ai|bytespider|amazonbot|meta-externalagent|facebookbot|diffbot|omgili|cohere-|imagesiftbot|petalbot|dataforseobot|semrushbot|ahrefsbot|mj12bot|dotbot/i;

export function middleware(req: NextRequest) {
  if (SCRAPERS.test(req.headers.get("user-agent") ?? "")) return new NextResponse("Open this page in a browser.", { status: 403 });
  // Forms are only sent from this site.
  if (req.method === "POST" && req.headers.get("origin") !== req.nextUrl.origin && process.env.NODE_ENV === "production") {
    const host = req.headers.get("host");
    if (!host || req.headers.get("origin")?.replace(/^https?:\/\//, "") !== host) return NextResponse.json({ status: "bad" }, { status: 403 });
  }
  return NextResponse.next();
}

// robots.txt and the sitemaps stay open, so every crawler can read the rules. So does the logo in my mails: some mail apps look like scrapers.
export const config = { matcher: ["/((?!_next/|robots.txt|sitemap|brand/rubiks-app-icon-512.png).*)"] };
