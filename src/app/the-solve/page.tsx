import type { Metadata } from "next";
import { PageHeader } from "@/components/PageHeader";
import { NewsletterForm } from "@/components/NewsletterForm";
import { Fill } from "@/components/Fill";
import { hideFills } from "@/lib/fills";
import { container } from "@/components/ui";
import { breadcrumbs, pageMeta } from "@/lib/seo";
import { JsonLd } from "@/components/JsonLd";

export const metadata: Metadata = pageMeta({
  title: "The Solve · a monthly email from Rubiks",
  description: "A free monthly email from Olatunde David Durojaiye (Rubiks) about hardware, software and AI: what I built, what broke and what I learned.",
  path: "/the-solve",
});

const sections = [
  { n: "01", title: "The cube that became a logo.", body: "Why the mark has eleven pieces spiralling into one core." },
  { n: "02", title: "Four weeks to launch.", body: "What I cut to ship on time, and what comes in January." },
  { n: "03", title: "What broke.", body: <Fill>one honest problem from the build</Fill>, pending: true },
  { n: "04", title: "Next month.", body: "The Seatwise model and the first training results." },
].filter((s) => !(hideFills && s.pending)).map((s, i) => ({ ...s, n: String(i + 1).padStart(2, "0") }));

export default function TheSolvePage() {
  return (
    <>
      <JsonLd graph={[breadcrumbs(["The Solve", "/the-solve"])]} />
      <PageHeader
        eyebrow="Newsletter · monthly"
        title="The Solve"
        intro="One honest email a month from Rubiks. What I built, what broke, and what I learned fixing it. Hardware, software and AI, written for people who build things."
      >
        <div className="mt-8">
          <NewsletterForm id="solve-page" />
          <p className="label mt-4 text-muted">Free. Monthly. Unsubscribe any time.</p>
        </div>
      </PageHeader>

      <section className={`${container} grid gap-12 py-14 sm:py-20 lg:grid-cols-[1fr_1.4fr]`}>
        <div>
          <p className="label text-accent-text">Sample issue</p>
          <h2 className="mt-3 text-4xl">What an issue looks like</h2>
          <p className="mt-4 text-muted">Issue 01 lands on 30 December, the day this site launches.</p>
        </div>
        <div className="overflow-hidden rounded-2xl border border-line">
          <div className="flex items-center justify-between bg-solve px-6 py-4 text-white">
            <span className="text-xl font-extrabold tracking-tight">The Solve</span>
            <span className="label text-white/85">Issue 01 · Dec 2026</span>
          </div>
          <div className="p-6 sm:p-8">
            <p className="label text-muted">Subject</p>
            <p className="mt-1 text-xl font-extrabold tracking-tight text-heading">The Solve #1: The cube that became a logo</p>
            <p className="mt-1 text-muted">Why I rebuilt my whole online presence in four weeks.</p>
            <p className="mt-6">Hi [First name], welcome to the first issue. This month I launched this website, and I want to show you how it came together.</p>
            <ol className="mt-6 space-y-5">
              {sections.map((s) => (
                <li key={s.n} className="grid grid-cols-[2.5rem_1fr] gap-2">
                  <span className="label pt-1 text-accent-text">{s.n}</span>
                  <div>
                    <p className="font-bold text-heading">{s.title}</p>
                    <p className="text-muted">{s.body}</p>
                  </div>
                </li>
              ))}
            </ol>
            <p className="mt-8 font-medium text-heading">Keep building. — Rubiks</p>
          </div>
          <div className="split-stripe" aria-hidden="true" />
        </div>
      </section>

      <section className={`${container} border-t border-line py-14`}>
        <h2 className="text-3xl">Past issues</h2>
        <p className="mt-3 text-muted">The archive starts with issue 01 on 30 December 2026.</p>
      </section>
    </>
  );
}
