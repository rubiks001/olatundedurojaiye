import type { Metadata } from "next";
import { getBrands } from "@/lib/content";
import { PageHeader } from "@/components/PageHeader";
import { BrandCard } from "@/components/BrandCard";
import { container } from "@/components/ui";

export const metadata: Metadata = {
  title: "Brand identities · Rubiks",
  description: "Brand identity systems by Rubiks: logos, colour, type, voice, guidelines and applications for Rubiks, SevenNode Labs, Akoka Life, Project Dock, Verifirm, SUCCESS MUSICLAB and Kanverse.",
  alternates: { canonical: "/brand" },
};

export default function BrandPage() {
  const brands = getBrands();
  const stats = [
    { value: String(brands.length), label: "identity systems" },
    { value: String(brands.reduce((n, b) => n + b.gallery.length, 0)) + "+", label: "applications shown" },
    { value: "WCAG", label: "contrast-checked palettes" },
  ];
  return (
    <>
      <PageHeader
        eyebrow="Brand"
        title="Brand identities I've designed"
        intro="I design the whole system, not just the logo: the idea, the mark, colour that passes contrast checks, type, voice, and the guidelines and files a team needs to use it."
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
