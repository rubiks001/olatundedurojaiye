import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";
import { AiIcon, RadarIcon, SoftwareIcon } from "@/components/Icons";
import { Value } from "@/components/Fill";
import { container } from "@/components/ui";
import { breadcrumbs, pageMeta } from "@/lib/seo";
import { JsonLd } from "@/components/JsonLd";

export const metadata: Metadata = pageMeta({
  title: "Research: AI vision, digital twins and sensors · Rubiks",
  description: "Notes, reports and experiments by Rubiks: AI vision for seat surveys, low-cost digital twins and open-source proposals.",
  path: "/research",
});

const items = [
  {
    icon: AiIcon,
    title: "AI vision for seat surveys",
    status: "In progress",
    body: "Final year project research on camera-based seat condition monitoring. Chapter One and the proposal are done; the literature review is next.",
    link: { href: "/work/seatwise", label: "Seatwise case study" },
  },
  {
    icon: RadarIcon,
    title: "Low-cost digital twins",
    status: "From the Radar build",
    body: "What one sensor can and can't tell you about a room. From the Radar build.",
    link: { href: "/work/digital-twin-radar", label: "Radar case study" },
  },
  {
    icon: SoftwareIcon,
    title: "Open-source proposals",
    status: "[CHECK: include?]",
    body: "Google Summer of Code 2026 proposals for ArduPilot (humanoid) and SageMath (faster digraph building).",
  },
];

export default function ResearchPage() {
  return (
    <>
      <JsonLd graph={[breadcrumbs(["Research", "/research"])]} />
      <PageHeader eyebrow="Research" title="How I think" intro="Notes, reports and experiments. Some are finished, some are still open questions." />
      <section className={`${container} py-12 sm:py-16`}>
        <ul className="grid gap-6 md:grid-cols-3">
          {items.map((r) => (
            <li key={r.title} className="flex flex-col rounded-2xl border border-line p-7">
              <span className="grid h-12 w-12 place-items-center rounded-xl bg-panel text-accent-text">
                <r.icon className="h-6 w-6" />
              </span>
              <p className="label mt-6 text-muted"><Value text={r.status} /></p>
              <h2 className="mt-2 text-2xl">{r.title}</h2>
              <p className="mt-3 flex-1 text-muted">{r.body}</p>
              {r.link && (
                <Link href={r.link.href} className="mt-6 font-semibold text-link hover:underline">
                  {r.link.label} →
                </Link>
              )}
            </li>
          ))}
        </ul>
        <p className="mt-10 text-muted">PDFs of papers and reports will be added here as each one is finished.</p>
      </section>
    </>
  );
}
