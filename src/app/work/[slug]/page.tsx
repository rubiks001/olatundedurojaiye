import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getProject, getPublishedProjects, headings } from "@/lib/content";
import { site } from "@/lib/site";
import { Mdx } from "@/components/Mdx";
import { ProjectCover } from "@/components/ProjectCover";
import { Value } from "@/components/Fill";
import { ArrowLeft, ArrowRight } from "@/components/Icons";
import { btnPrimary, btnSecondary, container } from "@/components/ui";
import { abs, breadcrumbs, pageMeta, personRef, websiteRef } from "@/lib/seo";
import { liveSites } from "@/lib/site";
import { JsonLd } from "@/components/JsonLd";

export const dynamicParams = false;

export function generateStaticParams() {
  return getPublishedProjects().map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const p = getProject((await params).slug);
  if (!p) return {};
  const title = p.seoTitle ?? `${p.title} · Rubiks`;
  const description = p.seoDescription ?? p.summary;
  return pageMeta({ title, description, path: `/work/${p.slug}`, type: "article" });
}

export default async function CaseStudy({ params }: { params: Promise<{ slug: string }> }) {
  const project = getProject((await params).slug);
  if (!project || !project.published) notFound();

  const all = getPublishedProjects();
  const i = all.findIndex((p) => p.slug === project.slug);
  const prev = all[(i - 1 + all.length) % all.length];
  const next = all[(i + 1) % all.length];
  const toc = headings(project.body);

  const jsonLd = {
    "@type": "CreativeWork",
    name: project.title,
    description: project.seoDescription ?? project.summary,
    url: abs(`/work/${project.slug}`),
    image: abs(project.image ?? "/opengraph-image.png"),
    dateModified: project.updated,
    isPartOf: websiteRef,
    creator: personRef,
    keywords: project.labels.join(", "),
  };

  const live = liveSites.find((s) => s.name === project.title && s.url);

  return (
    <article>
      <JsonLd graph={[jsonLd, breadcrumbs(["Work", "/work"], [project.title, `/work/${project.slug}`])]} />
      {/* 01 Tags, title, one-line summary · 02 At-a-glance */}
      <header className={`${container} grid gap-10 pb-10 pt-10 sm:pt-14 lg:grid-cols-[1.6fr_1fr]`}>
        <div>
          <Link href="/work" className="label inline-flex min-h-11 items-center gap-2 text-muted hover:text-heading">
            <ArrowLeft className="h-4 w-4" /> Back to Work
          </Link>
          <ul className="mt-6 flex flex-wrap gap-2">
            {project.labels.map((l) => (
              <li key={l} className="label rounded-full border border-line px-3 py-1.5 text-accent-text">{l}</li>
            ))}
            {project.badge && <li className="label rounded-full bg-signal px-3 py-1.5 text-white">{project.badge}</li>}
          </ul>
          <h1 className="mt-5 text-5xl sm:text-6xl">{project.title}</h1>
          <p className="mt-5 max-w-2xl text-lg text-muted sm:text-xl">{project.lede}</p>
          {live && <a href={live.url} target="_blank" rel="noopener noreferrer" className={`${btnPrimary} mt-7`}>Visit the live site <ArrowRight className="h-5 w-5" /></a>}
        </div>
        <aside aria-label="At a glance" className="self-end rounded-2xl bg-panel p-6">
          <p className="label text-accent-text">At a glance</p>
          <dl className="mt-4 space-y-4">
            {project.glance.map((g) => (
              <div key={g.label}>
                <dt className="label text-muted">{g.label}</dt>
                <dd className="mt-1 font-medium text-heading"><Value text={g.value} /></dd>
              </div>
            ))}
          </dl>
        </aside>
      </header>

      {/* 03 Hero image */}
      <div className={container}>
        <div className="overflow-hidden rounded-3xl border border-line">
          <ProjectCover project={project} priority large />
        </div>
      </div>

      {/* 04 Sections with a sticky side menu */}
      <div className={`${container} grid gap-10 py-14 lg:grid-cols-[220px_1fr] lg:gap-16`}>
        <nav aria-label="On this page" className="hidden lg:block">
          <div className="sticky top-28">
            <p className="label text-muted">On this page</p>
            <ol className="mt-4 space-y-2 border-l border-line">
              {toc.map((h) => (
                <li key={h.id}>
                  <a href={`#${h.id}`} className="-ml-px block border-l-2 border-transparent py-1 pl-4 text-sm text-muted hover:border-accent hover:text-heading">
                    {h.text}
                  </a>
                </li>
              ))}
            </ol>
          </div>
        </nav>
        <div>
          <Mdx source={project.body} />
          <div className="mt-12 flex flex-col gap-3 sm:flex-row">
            <Link href="/contact" className={btnPrimary}>Contact me</Link>
            <a href={site.github} target="_blank" rel="noopener noreferrer" className={btnSecondary}>View on GitHub</a>
          </div>
        </div>
      </div>

      {/* 05 Previous and next */}
      {all.length > 1 && (
        <nav aria-label="More projects" className="border-t border-line">
          <div className={`${container} grid gap-4 py-10 sm:grid-cols-2`}>
            <Link href={`/work/${prev.slug}`} className="group lift rounded-2xl border border-line bg-bg p-6 hover:border-accent">
              <span className="label flex items-center gap-2 text-muted"><ArrowLeft className="h-4 w-4" /> Previous project</span>
              <span className="mt-2 block text-2xl font-extrabold tracking-tight text-heading">{prev.title}</span>
            </Link>
            <Link href={`/work/${next.slug}`} className="group lift rounded-2xl border border-line bg-bg p-6 text-right hover:border-accent">
              <span className="label flex items-center justify-end gap-2 text-muted">Next project <ArrowRight className="h-4 w-4" /></span>
              <span className="mt-2 block text-2xl font-extrabold tracking-tight text-heading">{next.title}</span>
            </Link>
          </div>
        </nav>
      )}
    </article>
  );
}
