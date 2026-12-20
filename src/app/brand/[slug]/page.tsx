import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getBrand, getBrands } from "@/lib/content";
import { site } from "@/lib/site";
import { Mdx } from "@/components/Mdx";
import { Gallery } from "@/components/Gallery";
import { Swatch } from "@/components/Swatch";
import { Value } from "@/components/Fill";
import { ArrowLeft, ArrowRight } from "@/components/Icons";
import { btnPrimary, btnSecondary, container } from "@/components/ui";

export const dynamicParams = false;
export function generateStaticParams() {
  return getBrands().map((b) => ({ slug: b.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const b = getBrand((await params).slug);
  if (!b) return {};
  const title = `${b.name} brand identity · Rubiks`;
  return {
    title,
    description: b.summary.slice(0, 155),
    alternates: { canonical: `/brand/${b.slug}` },
    openGraph: { title, description: b.summary.slice(0, 155), images: [{ url: b.cover, width: 1600 }] },
  };
}

export default async function BrandCase({ params }: { params: Promise<{ slug: string }> }) {
  const brand = getBrand((await params).slug);
  if (!brand) notFound();
  const all = getBrands();
  const i = all.findIndex((b) => b.slug === brand.slug);
  const next = all[(i + 1) % all.length];
  const prev = all[(i - 1 + all.length) % all.length];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name: `${brand.name} brand identity`,
    description: brand.summary,
    url: `${site.url}/brand/${brand.slug}`,
    image: `${site.url}${brand.cover}`,
    creator: { "@type": "Person", name: site.person, alternateName: "Rubiks" },
  };

  return (
    <article>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <header className={`${container} grid gap-10 pb-10 pt-10 sm:pt-14 lg:grid-cols-[1.6fr_1fr]`}>
        <div>
          <Link href="/brand" className="label inline-flex items-center gap-2 text-muted hover:text-heading">
            <ArrowLeft className="h-4 w-4" /> All brand work
          </Link>
          <p className="label mt-6 flex items-center gap-2 text-accent-text">
            <span className="h-3 w-3 rounded-[3px] ring-1 ring-line" style={{ background: brand.accent }} aria-hidden="true" />
            Brand identity · {brand.sector}
          </p>
          <h1 className="mt-4 text-5xl sm:text-7xl">{brand.name}</h1>
          <p className="mt-4 text-2xl font-extrabold tracking-tight text-accent-text sm:text-3xl">“{brand.idea}”</p>
          <p className="mt-5 max-w-2xl text-lg text-muted sm:text-xl">{brand.summary}</p>
        </div>
        <aside aria-label="At a glance" className="self-end rounded-2xl bg-panel p-6">
          <p className="label text-accent-text">At a glance</p>
          <dl className="mt-4 space-y-4">
            {[
              ["Context", brand.context],
              ["My role", brand.role],
              ["When", brand.year],
            ].map(([k, v]) => (
              <div key={k}>
                <dt className="label text-muted">{k}</dt>
                <dd className="mt-1 font-medium text-heading"><Value text={v} /></dd>
              </div>
            ))}
          </dl>
        </aside>
      </header>

      <div className={container}>
        <div className="overflow-hidden rounded-3xl border border-line bg-panel">
          <Image src={brand.cover} alt={`Cover of the ${brand.name} brand guidelines`} width={1600} height={1131} priority sizes="(min-width: 1152px) 1100px, 100vw" className="h-auto w-full" />
        </div>
      </div>

      <div className={`${container} grid gap-12 py-14 lg:grid-cols-[1.5fr_1fr] lg:gap-16`}>
        <Mdx source={brand.body} />
        <aside className="space-y-8 self-start">
          <div className="rounded-2xl border border-line p-6">
            <p className="label text-accent-text">Type</p>
            <ul className="mt-4 space-y-4">
              {brand.type.map((t) => (
                <li key={t.family}>
                  <p className="text-lg font-bold text-heading">{t.family}</p>
                  <p className="text-sm text-muted">{t.use}</p>
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-2xl border border-line p-6">
            <p className="label text-accent-text">What I delivered</p>
            <ul className="mt-4 flex flex-wrap gap-2">
              {brand.deliverables.map((d) => (
                <li key={d} className="rounded-lg bg-panel px-3 py-1.5 text-sm text-heading">{d}</li>
              ))}
            </ul>
          </div>
        </aside>
      </div>

      <section aria-labelledby="colour" className={`${container} pb-14`}>
        <h2 id="colour" className="label text-accent-text">Colour</h2>
        <ul className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {brand.palette.map((c) => (
            <Swatch key={c.hex + c.name} {...c} />
          ))}
        </ul>
      </section>

      {brand.exploration && (
        <section aria-labelledby="exploration" className={`${container} pb-14`}>
          <h2 id="exploration" className="label text-accent-text">Process: logo exploration</h2>
          <figure className="mt-5">
            <a href={brand.exploration} target="_blank" rel="noopener noreferrer" className="block overflow-hidden rounded-2xl border border-line">
              <Image src={brand.exploration} alt={`Grid of logo directions explored for ${brand.name}`} width={1600} height={1044} sizes="(min-width: 1152px) 1100px, 100vw" className="h-auto w-full" />
            </a>
            <figcaption className="mt-3 text-sm text-muted">{brand.explorationCaption}</figcaption>
          </figure>
        </section>
      )}

      {brand.video && (
        <section aria-labelledby="motion" className={`${container} pb-14`}>
          <h2 id="motion" className="label text-accent-text">Motion</h2>
          <figure className="mt-5">
            <video src={brand.video} controls muted playsInline preload="none" poster="/brand-work/rubiks/p01.jpg" className="w-full rounded-2xl border border-line bg-white">
              {brand.videoCaption}
            </video>
            <figcaption className="mt-3 text-sm text-muted">{brand.videoCaption}</figcaption>
          </figure>
        </section>
      )}

      {brand.motion && (
        <section aria-labelledby="motion-loop" className={`${container} pb-14`}>
          <h2 id="motion-loop" className="label text-accent-text">Motion</h2>
          <figure className="mt-5">
            <Image src={brand.motion.src} alt={brand.motion.alt} width={1600} height={853} className="h-auto w-full rounded-2xl border border-line" />
            <figcaption className="mt-3 text-sm text-muted">{brand.motion.caption}</figcaption>
          </figure>
          {brand.motion.url && (
            <a href={brand.motion.url} target="_blank" rel="noopener noreferrer" className={`${btnSecondary} mt-6`}>
              See every logo animation
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          )}
        </section>
      )}

      <section aria-labelledby="applications" className={`${container} pb-16`}>
        <h2 id="applications" className="label text-accent-text">The system in use</h2>
        <div className="mt-5">
          <Gallery items={brand.gallery} />
        </div>
        <div className="mt-12 flex flex-col gap-3 sm:flex-row">
          <Link href="/contact" className={btnPrimary}>Need a brand? Contact me</Link>
          <Link href="/brand" className={btnSecondary}>All brand work</Link>
        </div>
      </section>

      <nav aria-label="More brand work" className="border-t border-line">
        <div className={`${container} grid gap-4 py-10 sm:grid-cols-2`}>
          <Link href={`/brand/${prev.slug}`} className="rounded-2xl border border-line p-6 hover:border-accent">
            <span className="label flex items-center gap-2 text-muted"><ArrowLeft className="h-4 w-4" /> Previous brand</span>
            <span className="mt-2 block text-2xl font-extrabold tracking-tight text-heading">{prev.name}</span>
          </Link>
          <Link href={`/brand/${next.slug}`} className="rounded-2xl border border-line p-6 text-right hover:border-accent">
            <span className="label flex items-center justify-end gap-2 text-muted">Next brand <ArrowRight className="h-4 w-4" /></span>
            <span className="mt-2 block text-2xl font-extrabold tracking-tight text-heading">{next.name}</span>
          </Link>
        </div>
      </nav>
    </article>
  );
}
