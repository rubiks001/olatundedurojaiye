import type { Metadata } from "next";
import { getBrands } from "@/lib/content";
import { PageHeader } from "@/components/PageHeader";
import { BrandCard } from "@/components/BrandCard";
import { container } from "@/components/ui";
import { breadcrumbs, collection, pageMeta } from "@/lib/seo";
import { JsonLd } from "@/components/JsonLd";

export const metadata: Metadata = pageMeta({
  title: "Brand identity and logo design portfolio · Rubiks",
  description: "Nine brand identities by Rubiks, with logos, colour, type, guidelines and logo animation. Includes Transight, Olopa, Akoka Life, Project Dock and Verifirm.",
  path: "/brand",
});

export default function BrandPage() {
  const brands = getBrands();
  const stats = [
    { value: String(brands.length), label: "identity systems" },
    { value: String(brands.reduce((n, b) => n + b.gallery.length, 0)) + "+", label: "applications shown" },
    { value: "WCAG", label: "contrast-checked palettes" },
  ];
  return (
    <>
      <JsonLd graph={[collection("Brand identities", "/brand", brands.map((b) => ({ name: `${b.name} brand identity`, path: `/brand/${b.slug}` }))), breadcrumbs(["Brand", "/brand"])]} />
      <PageHeader
        eyebrow="Brand"
        title="Brand identities I've designed"
        intro="I design the whole system, not just the logo: the idea, the mark, colour that passes contrast checks, type, voice, and the guidelines and files a team needs to use it. For some of these I built the software too, and their pages say what I did."
      >
        <dl className="mt-8 flex flex-wrap gap-x-10 gap-y-4">
          {stats.map((s) => (
            <div key={s.label}>
              <dt className="sr-only">{s.label}</dt>
              <dd className="text-4xl font-extrabold tracking-tight text-depth">{s.value}</dd>
              <dd className="text-muted">{s.label}</dd>
            </div>
          ))}
        </dl>
      </PageHeader>
      <section className={`${container} py-12 sm:py-16`}>
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {brands.map((b, i) => (
            <li key={b.slug}>
              <BrandCard brand={b} headingLevel={2} priority={i < 3} />
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
