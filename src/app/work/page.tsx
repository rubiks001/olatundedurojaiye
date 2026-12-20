import type { Metadata } from "next";
import { Suspense } from "react";
import { getBrands, getProjects, getPublishedProjects, type Tag } from "@/lib/content";
import { BrandCard } from "@/components/BrandCard";
import { PageHeader } from "@/components/PageHeader";
import { ProjectCard } from "@/components/ProjectCard";
import { WorkGrid } from "@/components/WorkGrid";
import { container } from "@/components/ui";
import { breadcrumbs, collection, pageMeta } from "@/lib/seo";
import { SiteCard } from "@/components/LiveSites";
import { liveSites } from "@/lib/site";
import { JsonLd } from "@/components/JsonLd";

export const metadata: Metadata = pageMeta({
  title: "Projects and case studies · Olatunde David Durojaiye",
  description: "Hardware, software, AI and brand identity projects by Olatunde David Durojaiye, with full case studies.",
  path: "/work",
});

export default function WorkPage() {
  const brands = getBrands();
  const projects = [
    ...getProjects().map((p) => ({ slug: p.slug, tags: p.tags as string[], card: <ProjectCard key={p.slug} project={p} headingLevel={2} /> })),
    // UniSchedule already has a case study above, which links to its site.
    ...liveSites.filter((s) => s.name !== "UniSchedule").map((s) => ({ slug: `site-${s.name}`, tags: ["software"], card: <SiteCard key={s.name} site={s} headingLevel={2} /> })),
    ...brands.map((b) => ({ slug: `brand-${b.slug}`, tags: ["brand"], card: <BrandCard key={b.slug} brand={b} headingLevel={2} /> })),
  ];
  const cards = Object.fromEntries(projects.map((p) => [p.slug, p.card]));
  const fallback = (
    <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {projects.map((p) => (
        <li key={p.slug}>{cards[p.slug]}</li>
      ))}
    </ul>
  );
  return (
    <>
      <JsonLd graph={[collection("Projects and case studies", "/work", getPublishedProjects().map((p) => ({ name: p.title, path: `/work/${p.slug}` }))), breadcrumbs(["Work", "/work"])]} />
      <PageHeader
        eyebrow="Work"
        title="Everything I've built, in one place"
        intro="Hardware, software, AI and brand projects. Filter by area, or open any project to see how it was built."
      />
      <section className={`${container} py-12 sm:py-16`}>
        <Suspense fallback={fallback}>
          <WorkGrid projects={projects.map(({ slug, tags }) => ({ slug, tags: tags as Tag[] }))} cards={cards} />
        </Suspense>
      </section>
    </>
  );
}
