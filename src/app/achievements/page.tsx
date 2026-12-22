import type { Metadata } from "next";
import { PageHeader } from "@/components/PageHeader";
import { Value } from "@/components/Fill";
import { container } from "@/components/ui";
import { breadcrumbs, pageMeta } from "@/lib/seo";
import { JsonLd } from "@/components/JsonLd";

export const metadata: Metadata = pageMeta({
  title: "Achievements and awards · Olatunde David Durojaiye",
  description: "Awards, roles and work that back up everything else on this site: IEEE IES hackathon win, Dean's List, IEEE PES UNILAG, UniSchedule at CITS.",
  path: "/achievements",
});

const rows = [
  { type: "Award", what: "1st place, IEEE IES Industrial System Recovery Hackathon, IEEE UNILAG Student Branch Week", when: "Feb 2026" },
  { type: "Award", what: "Dean's List, University of Lagos", when: "Multiple semesters" },
  { type: "Award", what: "1st place in Delta State and National Quarterfinalist, Cowbellpedia Mathematics Competition", when: "2019" },
  { type: "Role", what: "Treasurer, IEEE Power & Energy Society (PES), UNILAG: ran an NGN 280,000 budget for an interview event with the Commissioner for Energy & Minerals", when: "May 2026 – now" },
  {
    type: "Work",
    what: "CITS, UNILAG: full-stack engineer on UniSchedule, across the database, server, interface and testing. Built the timetable import, the public site and the PDF exports and verification, and fixed the memory and speed problems that came with 8,600+ courses. The platform was used for the 2025/2026 second semester exam timetable (50,000+ students, 1,000+ staff) and presented to the DVC (Academic and Research). Stayed on as a part-time developer.",
    when: "Apr 2026 – now",
  },
  { type: "Work", what: "Mercor: Dawn Reviewer (AI training review), after writing AI training tasks as an Odin Writer", when: "Oct 2026 – now" },
  { type: "Work", what: "Outlier (Scale AI): AI trainer, writing prompts and rating model responses", when: "May – Jul 2026" },
  { type: "Work", what: "QA tester at Techafil: tested web and mobile apps before release", when: "Jun – Dec 2022" },
  { type: "Event", what: "IEEE Buildfest", when: "[ADD: date, result]" },
  { type: "Event", what: "CBC UNILAG Hackathon (Build With Claude)", when: "[ADD: date, result]" },
  { type: "Member", what: "IEEE UNILAG Student Branch", when: "[ADD: year joined]" },
];

const tone: Record<string, string> = {
  Award: "bg-signal text-white",
  Role: "bg-accent text-white",
  Work: "bg-panel text-accent-text",
  Event: "border border-line text-muted",
  Member: "border border-line text-muted",
};

export default function AchievementsPage() {
  return (
    <>
      <JsonLd graph={[breadcrumbs(["Achievements", "/achievements"])]} />
      <PageHeader eyebrow="Achievements" title="Proof, with dates" intro="Awards, roles and work that back up everything else on this site." />
      <section className={`${container} py-12 sm:py-16`}>
        <table className="w-full border-collapse text-left">
          <caption className="sr-only">Awards, roles, work and events</caption>
          <thead className="hidden sm:table-header-group">
            <tr className="border-b border-line">
              <th scope="col" className="label w-32 py-3 font-normal text-muted">Type</th>
              <th scope="col" className="label py-3 font-normal text-muted">What</th>
              <th scope="col" className="label w-48 py-3 text-right font-normal text-muted">When</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={i} className="flex flex-col gap-2 border-b border-line py-5 sm:table-row">
                <td className="sm:py-5 sm:pr-4 sm:align-top">
                  <span className={`label inline-block rounded-full px-3 py-1 ${tone[r.type]}`}>{r.type}</span>
                </td>
                <td className="text-lg font-medium text-heading sm:py-5 sm:pr-6 sm:align-top">{r.what}</td>
                <td className="font-mono text-sm text-muted sm:py-5 sm:text-right sm:align-top"><Value text={r.when} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </>
  );
}
