import type { Metadata } from "next";
import Link from "next/link";
import { getBrands, getFeatured } from "@/lib/content";
import { BrandCard } from "@/components/BrandCard";
import { achievementsStrip, site } from "@/lib/site";
import Image from "next/image";
import { Maze } from "@/components/Maze";
import { ProjectCard } from "@/components/ProjectCard";
import { NewsletterBlock } from "@/components/NewsletterBlock";
import { Pieces } from "@/components/Pieces";
import { ArrowRight, DownloadIcon } from "@/components/Icons";
import { btnPrimary, btnSecondary, container } from "@/components/ui";

const numbers = [
  { value: "1st", label: "place, IEEE IES Industrial System Recovery Hackathon" },
  { value: "100", label: "departments loaded into UniSchedule at UNILAG" },
  { value: String(getBrands().length), label: "brand identity systems, from mark to guidelines" },
  { value: "2027", label: "B.Sc. Electrical and Electronics Engineering, UNILAG" },
];

export const metadata: Metadata = { alternates: { canonical: "/" } };

export default function Home() {
  const featured = getFeatured();
  const brands = getBrands();
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: site.person,
    alternateName: "Rubiks",
    jobTitle: "R&D Engineer",
    url: site.url,
    sameAs: [site.github, site.linkedin].filter(Boolean),
    address: { "@type": "PostalAddress", addressLocality: "Lagos", addressCountry: "NG" },
    alumniOf: { "@type": "CollegeOrUniversity", name: "University of Lagos" },
    knowsAbout: ["Hardware", "Embedded systems", "Software engineering", "Computer vision", "AI"],
    image: `${site.url}/images/olatunde-portrait.jpg`,
    email: `mailto:${site.email}`,
    description: "Electrical and Electronics Engineering student at the University of Lagos building across hardware, software and AI.",
    worksFor: { "@type": "Organization", name: "Centre for Information Technology and Systems (CITS), University of Lagos" },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      {/* 01 Hero */}
      <section className="relative overflow-hidden">
        <Maze className="absolute inset-0 h-full w-full [mask-image:radial-gradient(ellipse_at_70%_45%,black,transparent_70%)]" />
        <div className={`${container} relative grid items-center gap-10 py-14 sm:py-20 lg:grid-cols-[1.05fr_1fr] lg:py-24`}>
          <div>
            <p className="label text-accent-text">R&amp;D engineer · Lagos</p>
            <h1 className="mt-4 text-[3.25rem] leading-[0.98] sm:text-7xl lg:text-[5.5rem]">
              Beautiful chaos, <span className="text-accent-text">engineered.</span>
            </h1>
            <p className="mt-6 max-w-xl text-lg text-muted sm:text-xl">
              I&apos;m Olatunde, but most people call me Rubiks. I turn messy problems into working systems across hardware, software and AI.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href="/work" className={btnPrimary}>
                See my work <ArrowRight className="h-5 w-5" />
              </Link>
              <Link href="/the-solve" className={btnSecondary}>
                Get The Solve
              </Link>
            </div>
          </div>
          <div className="relative aspect-[16/10] w-full">
            <Image
              src="/images/rubiks-3d-hero.jpg"
              alt="3D render of the Rubiks mark: a solid purple cube with eleven smaller cubes spiralling in towards it."
              fill
              priority
              sizes="(min-width: 1024px) 560px, 100vw"
              className="rounded-3xl object-cover"
            />
          </div>
        </div>
        <div className="relative border-y border-line bg-bg/80">
          <ul className={`${container} grid grid-cols-1 gap-x-8 gap-y-3 py-5 sm:grid-cols-2 lg:grid-cols-4`}>
            {achievementsStrip.map((a) => (
              <li key={a} className="label flex items-center gap-3 text-heading">
                <span className="h-2 w-2 shrink-0 rounded-[2px] bg-accent" aria-hidden="true" />
                {a}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 02 Featured work */}
      <section aria-labelledby="featured" className={`${container} py-16 sm:py-24`}>
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <Pieces className="h-6 w-20" />
            <h2 id="featured" className="mt-3 text-4xl sm:text-5xl">Things I&apos;ve built</h2>
          </div>
          <Link href="/work" className="label flex items-center gap-2 text-link hover:underline">
            All projects <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {featured.map((p) => (
            <li key={p.slug}>
              <ProjectCard project={p} home />
            </li>
          ))}
        </ul>
      </section>

      {/* Brand identities */}
      <section aria-labelledby="brand-work" className="border-t border-line">
        <div className={`${container} py-16 sm:py-24`}>
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="label text-accent-text">Brand identity</p>
              <h2 id="brand-work" className="mt-3 text-4xl sm:text-5xl">Brands I&apos;ve designed</h2>
              <p className="mt-4 max-w-2xl text-lg text-muted">
                The whole system, not just the logo: the idea, the mark, contrast-checked colour, type, voice and guidelines a team can actually use.
              </p>
            </div>
            <Link href="/brand" className="label flex shrink-0 items-center gap-2 text-link hover:underline">
              All {brands.length} identities <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {brands.slice(0, 6).map((b) => (
              <li key={b.slug}>
                <BrandCard brand={b} />
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 03 Numbers band on lilac */}
      <section aria-label="Highlights" className="bg-panel">
        <dl className={`${container} grid gap-8 py-14 sm:grid-cols-2 lg:grid-cols-4`}>
          {numbers.map((n) => (
            <div key={n.label} className="border-l-2 border-accent pl-5">
              <dt className="sr-only">{n.label}</dt>
              <dd className="text-5xl font-extrabold tracking-tight text-depth">{n.value}</dd>
              <dd className="mt-2 text-muted">{n.label}</dd>
            </div>
          ))}
        </dl>
        {/* Quote slot: add one real, approved quote here (Content Document §12). Never write one for someone. */}
      </section>

      {/* Closing band */}
      <section className={`${container} py-16 sm:py-24`}>
        <div className="grid gap-8 rounded-3xl border border-line p-8 sm:p-12 lg:grid-cols-[1.4fr_1fr] lg:items-center">
          <div>
            <h2 className="text-4xl sm:text-5xl">Working on something hard?</h2>
            <p className="mt-4 text-lg text-muted">I&apos;m open to internships, research roles and build projects for 2027.</p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row lg:justify-end">
            <Link href="/contact" className={btnPrimary}>
              Contact me
            </Link>
            <a href={site.cv} download data-umami-event="cv-download" className={btnSecondary}>
              <DownloadIcon className="h-5 w-5" /> Download CV
            </a>
          </div>
        </div>
      </section>

      {/* 04 The Solve sign-up on purple */}
      <NewsletterBlock />
    </>
  );
}
