import type { Metadata } from "next";
import { site } from "./site";

export const abs = (path: string) => (path === "/" ? `${site.url}/` : `${site.url}${path}`);

/** Pages with their own share picture in public/og (1200 × 630). Any other page gets the general one. */
const pictured = new Set([
  "home", "work", "brand", "products", "games", "research", "achievements", "the-solve", "about", "contact", "privacy",
  "work-digital-twin-radar", "work-seatwise", "work-unischedule", "products-sentry", "products-radar", "products-seatwise", "products-transight",
  "brand-rubiks", "brand-sevennode-labs", "brand-akoka-life", "brand-project-dock", "brand-verifirm", "brand-olopa", "brand-transight", "brand-success-musiclab", "brand-kanverse",
]);
function shareImage(path: string, title: string) {
  const key = path.slice(1).replaceAll("/", "-") || "home";
  return pictured.has(key)
    ? { url: `/og/${key}.jpg`, width: 1200, height: 630, alt: title }
    : { url: "/opengraph-image.png", width: 1200, height: 630, alt: `Rubiks · ${site.person}` };
}

/** Cuts on a word, so search results never show half a word. */
export function clip(text: string, max = 155): string {
  if (text.length <= max) return text;
  const cut = text.slice(0, max - 1);
  return `${cut.slice(0, cut.lastIndexOf(" ")).replace(/[\s,.;:]+$/, "")}…`;
}

/** Title, description, canonical and share tags for one page. */
export function pageMeta(p: { title: string; description: string; path: string; type?: "website" | "article" | "profile" }): Metadata {
  const description = clip(p.description, 160);
  const images = [shareImage(p.path, p.title)];
  return {
    title: p.title,
    description,
    alternates: { canonical: p.path },
    openGraph: { title: p.title, description, url: p.path, type: p.type ?? "website", siteName: site.name, locale: "en_NG", images },
    twitter: { card: "summary_large_image", title: p.title, description, images },
  };
}

const personId = `${site.url}/#person`;
const websiteId = `${site.url}/#website`;
export const personRef = { "@type": "Person", "@id": personId, name: site.person, alternateName: site.name, url: abs("/") };
export const websiteRef = { "@id": websiteId };

export const person = {
  ...personRef,
  jobTitle: "R&D Engineer",
  description: "Electrical and Electronics Engineering student at the University of Lagos building across hardware, software and AI.",
  image: abs("/images/olatunde-portrait.jpg"),
  email: `mailto:${site.email}`,
  sameAs: [site.github, site.linkedin].filter(Boolean),
  address: { "@type": "PostalAddress", addressLocality: "Lagos", addressCountry: "NG" },
  affiliation: { "@type": "CollegeOrUniversity", name: "University of Lagos", alternateName: "UNILAG" },
  worksFor: { "@type": "Organization", name: "Centre for Information Technology and Systems (CITS), University of Lagos" },
  knowsAbout: ["Hardware", "Embedded systems", "Software engineering", "Computer vision", "AI", "Brand identity design"],
};

export const website = {
  "@type": "WebSite",
  "@id": websiteId,
  url: abs("/"),
  name: site.name,
  alternateName: [`Rubiks · ${site.person}`, "rubiks.website"],
  inLanguage: "en",
  publisher: { "@id": personId },
};

export function breadcrumbs(...trail: [name: string, path: string][]) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: [["Home", "/"] as [string, string], ...trail].map(([name, path], i) => ({ "@type": "ListItem", position: i + 1, name, item: abs(path) })),
  };
}

export function collection(name: string, path: string, items: { name: string; path: string }[]) {
  return {
    "@type": "CollectionPage",
    name,
    url: abs(path),
    isPartOf: websiteRef,
    mainEntity: {
      "@type": "ItemList",
      itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, url: abs(it.path) })),
    },
  };
}
