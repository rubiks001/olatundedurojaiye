import type { Metadata } from "next";
import { site } from "@/lib/site";
import { PageHeader } from "@/components/PageHeader";
import { container } from "@/components/ui";
import { breadcrumbs, pageMeta } from "@/lib/seo";
import { JsonLd } from "@/components/JsonLd";

export const metadata: Metadata = pageMeta({
  title: "Privacy · Rubiks",
  description: "What this site collects, why, who handles it and your rights under the Nigeria Data Protection Act 2023.",
  path: "/privacy",
});

export default function PrivacyPage() {
  const rows: [string, React.ReactNode][] = [
    ["Who I am", <>Olatunde David Durojaiye (Rubiks), Lagos, Nigeria. For anything about your data, email <a href={`mailto:${site.email}`} className="text-link hover:underline">{site.email}</a>.</>],
    ["What I collect", "Your email when you subscribe. Your name, email and what you write when you send a message. Visit counts are anonymous and use no cookies."],
    ["Why, and on what basis", "To send The Solve, with your consent. To reply to your message, because you asked me to. Visit counts help me improve the site and identify no one."],
    ["Who else handles it", "Resend sends the newsletter and keeps its list, and delivers form messages, Cloudflare hosts the site and Umami counts visits. Some of these store data outside Nigeria, under their own safeguards."],
    ["How long I keep it", "Subscribers until you unsubscribe. Messages for up to 12 months, then deleted."],
    ["Your rights", "You can ask to see, correct or delete your data, object to marketing, or withdraw consent at any time. Every email has an unsubscribe link."],
    ["Complaints", <>You can complain to the Nigeria Data Protection Commission at <a className="text-link underline" href="https://ndpc.gov.ng" target="_blank" rel="noopener noreferrer">ndpc.gov.ng</a>.</>],
    ["Changes", "I'll update this page if anything changes. Last updated: 2 January 2027."],
  ];
  return (
    <>
      <JsonLd graph={[breadcrumbs(["Privacy", "/privacy"])]} />
      <PageHeader eyebrow="Privacy" title="Privacy policy" intro="Written to cover what the Nigeria Data Protection Act 2023 asks a privacy notice to say." />
      <section className={`${container} py-12 sm:py-16`}>
        <dl className="max-w-3xl divide-y divide-line border-y border-line">
          {rows.map(([k, v]) => (
            <div key={k} className="grid gap-2 py-6 sm:grid-cols-[220px_1fr]">
              <dt className="label pt-1 text-accent-text">{k}</dt>
              <dd className="text-text">{v}</dd>
            </div>
          ))}
        </dl>
      </section>
    </>
  );
}
