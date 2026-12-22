import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { hideFills } from "./fills";

const ROOT = path.join(process.cwd(), "content");

export type Tag = "hardware" | "software" | "ai" | "research" | "brand";
export { TAGS } from "./content-tags";

export type Glance = { label: string; value: string };

export type Project = {
  slug: string;
  title: string;
  /** Short line used on Work cards */
  summary: string;
  /** Line used on the home page "Things I've built" cards */
  homeSummary?: string;
  /** Opening paragraph of the case study */
  lede: string;
  /** Filter tags */
  tags: Tag[];
  /** Display labels above the title, e.g. ["Hardware", "Research"] */
  labels: string[];
  badge?: string;
  /** true = full case study page is live; false = card only ("Write-up in January") */
  published: boolean;
  pendingNote?: string;
  featured?: number;
  order: number;
  icon: "hardware" | "software" | "ai" | "research";
  glance: Glance[];
  image?: string;
  imageAlt?: string;
  seoTitle?: string;
  seoDescription?: string;
  /** Date the page last changed, YYYY-MM-DD, for the sitemap */
  updated?: string;
  body: string;
};

export type Product = {
  slug: string;
  name: string;
  category: string;
  promise: string;
  status: "Idea" | "In development" | "Working prototype" | "Award-winning prototype" | "Available";
  icon: "lock" | "radar" | "seat" | "eye";
  /** Where people can get it, once it is out */
  url?: string;
  /** Slug of its page under /brand */
  brand?: string;
  caseStudy?: string;
  order: number;
  specs: Glance[];
  image?: string;
  imageAlt?: string;
  seoTitle?: string;
  seoDescription?: string;
  updated?: string;
  body: string;
};

function readDir<T>(dir: string): T[] {
  const full = path.join(ROOT, dir);
  if (!fs.existsSync(full)) return [];
  return fs
    .readdirSync(full)
    .filter((f) => f.endsWith(".mdx"))
    .map((file) => {
      const raw = fs.readFileSync(path.join(full, file), "utf8");
      const { data, content } = matter(raw);
      return { ...data, slug: file.replace(/\.mdx$/, ""), body: content } as T;
    });
}

export function getProjects(): Project[] {
  return readDir<Project>("work").sort((a, b) => a.order - b.order);
}

export function getPublishedProjects(): Project[] {
  return getProjects().filter((p) => p.published);
}

export function getProject(slug: string): Project | undefined {
  return getProjects().find((p) => p.slug === slug);
}

export function getFeatured(): Project[] {
  return getProjects()
    .filter((p) => p.featured)
    .sort((a, b) => (a.featured ?? 0) - (b.featured ?? 0));
}

export function getProducts(): Product[] {
  return readDir<Product>("products").sort((a, b) => a.order - b.order);
}

export function getProduct(slug: string): Product | undefined {
  return getProducts().find((p) => p.slug === slug);
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[’'"]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

/** `## Heading` lines in an MDX body, for the sticky side menu */
export function headings(body: string): { id: string; text: string }[] {
  const lines = body.split("\n");
  return lines
    .filter((l, i) => {
      if (!/^##\s+/.test(l)) return false;
      if (!hideFills) return true;
      const next = lines.slice(i + 1).find((x) => x.trim());
      return !next?.trim().startsWith("<FillBlock>");
    })
    .map((l) => {
      const text = l.replace(/^##\s+/, "").trim();
      return { id: slugify(text), text };
    });
}

export type Brand = {
  slug: string;
  name: string;
  idea: string;
  sector: string;
  summary: string;
  context: string;
  role: string;
  year: string;
  order: number;
  featured?: boolean;
  cover: string;
  accent: string;
  dark?: boolean;
  palette: { name: string; hex: string; role: string }[];
  type: { family: string; use: string }[];
  deliverables: string[];
  gallery: { src: string; alt: string; caption: string; wide?: boolean }[];
  exploration?: string;
  explorationCaption?: string;
  video?: string;
  videoCaption?: string;
  /** The guidelines as a file to download, and its length and size. */
  pdf?: string;
  pdfNote?: string;
  /** Looping animated SVGs of the logo */
  motion?: { src: string; alt: string; caption: string; wide?: boolean }[];
  /** Show the animations straight after the title instead of further down. */
  motionFirst?: boolean;
  updated?: string;
  body: string;
};

export function getBrands(): Brand[] {
  return readDir<Brand>("brand").sort((a, b) => a.order - b.order);
}

export function getBrand(slug: string): Brand | undefined {
  return getBrands().find((b) => b.slug === slug);
}
