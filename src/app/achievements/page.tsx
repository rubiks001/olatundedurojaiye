import type { Metadata } from "next";
import { PageHeader } from "@/components/PageHeader";
import { Value } from "@/components/Fill";
import { container } from "@/components/ui";

export const metadata: Metadata = {
  title: "Achievements · Rubiks",
  description: "Awards, roles and work that back up everything else on this site: IEEE IES hackathon win, IEEE PES UNILAG, UniSchedule at CITS.",
  alternates: { canonical: "/achievements" },
};

const rows = [
  { type: "Award", what: "1st place, IEEE IES Industrial System Recovery Hackathon", when: "[ADD: date]" },
  { type: "Role", what: "Treasurer, IEEE Power & Energy Society (PES), UNILAG", when: "[ADD: start year]" },
  {
    type: "Work",
    what: "SIWES at CITS, UNILAG: built and ran UniSchedule, the university timetable platform, with a team. Used for the 2025/2026 second semester exam timetable and presented to the DVC (Academic and Research).",
    when: "Apr–Oct 2026",
  },
  { type: "Work", what: "QA intern at Techafil: tested apps and web applications", when: "2022" },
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
