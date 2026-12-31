import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { site } from "@/lib/site";
import { PageHeader } from "@/components/PageHeader";
import { DownloadIcon } from "@/components/Icons";
import { btnPrimary, btnSecondary, container } from "@/components/ui";
import { abs, breadcrumbs, pageMeta, person, websiteRef } from "@/lib/seo";
import { JsonLd } from "@/components/JsonLd";

export const metadata: Metadata = pageMeta({
  title: "About Olatunde David Durojaiye (Rubiks) · EEE, UNILAG",
  description: "Olatunde David Durojaiye (Rubiks): EEE student at UNILAG building across hardware, software and AI. Experience, skills, education and CV.",
  path: "/about",
  type: "profile",
});

const skills = [
  { area: "Hardware", items: ["Arduino", "ESP32", "Raspberry Pi", "Sensors and motors", "Circuit design", "MATLAB / Simulink"] },
  { area: "Languages", items: ["Python", "SQL", "C", "C++", "Java", "JavaScript", "Go", "MATLAB"] },
  { area: "Software", items: ["Next.js", "React", "FastAPI", "SQLAlchemy", "REST APIs", "JWT auth", "Keycloak / OIDC", "Docker", "Linux", "AWS EC2", "Git"] },
  { area: "AI", items: ["YOLO / Ultralytics", "Computer vision", "TensorFlow", "scikit-learn", "NumPy", "Pandas", "Prompt engineering", "AI response evaluation"] },
  { area: "Data", items: ["PostgreSQL", "Data cleaning and validation", "Alembic migrations", "Excel and PDF extraction (openpyxl, pdfplumber)"] },
  { area: "Brand", items: ["Brand strategy", "Logo and identity systems", "Colour systems and WCAG contrast", "Typography", "Brand guidelines", "3D renders in Blender", "Logo animation", "Product demo videos"] },
  { area: "Product & docs", items: ["PRDs", "Content documents", "Requirements and feature specs", "Technical writing", "Auth and architecture docs", "Mermaid diagrams"] },
  { area: "Also", items: ["QA testing", "Agile / Scrum"] },
];

/** Put the head-and-shoulders photo at public/images/olatunde-portrait.jpg and set this to true. */
const HAS_PORTRAIT = true;

export default function AboutPage() {
  return (
    <>
      <JsonLd graph={[{ "@type": "ProfilePage", url: abs("/about"), isPartOf: websiteRef, mainEntity: person }, breadcrumbs(["About", "/about"])]} />
      <PageHeader eyebrow="About" title="Why people call me Rubiks" />
      <section className={`${container} grid gap-12 py-14 sm:py-20 lg:grid-cols-[1fr_1.35fr]`}>
        <div>
          <div className="relative aspect-[4/5] overflow-hidden rounded-3xl bg-panel">
            {HAS_PORTRAIT ? (
              <Image src="/images/olatunde-portrait.jpg" alt="Olatunde David Durojaiye (Rubiks)." fill sizes="(min-width: 1024px) 420px, 100vw" className="object-cover" />
            ) : (
              <Image src="/brand/rubiks-mark-standard-1024.png" alt="The Rubiks mark: a solid cube with eleven smaller pieces spiralling in." fill sizes="(min-width: 1024px) 420px, 100vw" className="object-contain p-14" />
            )}
          </div>
          <p className="label mt-5 text-muted">One-line bio</p>
          <p className="mt-2 font-medium text-heading">R&amp;D engineer building across hardware, software and AI. EEE at UNILAG. People call me Rubiks.</p>
        </div>
        <div>
          <div className="space-y-5 text-lg">
            <p>I&apos;m Olatunde David Durojaiye, an Electrical and Electronics Engineering student at the University of Lagos, graduating in 2027.</p>
            <p>People call me Rubiks because I solve puzzle cubes fast: 2×2 up to 5×5. The name stuck because it is also how I work. I take something scrambled, find the pattern and put it in order.</p>
            <p>There&apos;s a second meaning too. A Rubik&apos;s cube is a beautiful mess, and so is most real engineering. My projects start chaotic and end up working.</p>
            <p>I build across hardware, software and AI: sensors and microcontrollers, full-stack web apps, and computer vision. I care most about research that turns into something people can use.</p>
            <p>Right now I&apos;m a part-time developer at UNILAG&apos;s Centre for Information Technology and Systems (CITS), where I work on nearly every part of UniSchedule, from the database to the interface, and I review AI training work on Mercor. My final-year project uses YOLO to survey lecture-hall seats.</p>
            <p>
              I lead Project Dock, a platform for handing in and grading student projects, and wrote most of its code. On my own I&apos;ve built Verifirm, Transight, Runiyomi and the game Olopa.{" "}
              <Link href="/tools" className="font-semibold text-link hover:underline">See the tools</Link>.
            </p>
            <p>
              I also design brands. I&apos;ve designed ten identity systems, including this one, from the first idea to the guidelines and files a team ships with.{" "}
              <Link href="/brand" className="font-semibold text-link hover:underline">See the brand work</Link>.
            </p>
            <p>
              And I write the documents that products get built from: product requirements documents (PRDs), content documents, feature specs and technical docs. This site started that way, as a PRD and a content document I wrote before any code.
            </p>
          </div>
          <div className="mt-10 flex flex-col gap-3 sm:flex-row">
            <a href={site.cv} download data-umami-event="cv-download" className={btnPrimary}>
              <DownloadIcon className="h-5 w-5" /> Download CV
            </a>
            <Link href="/contact" className={btnSecondary}>Contact me</Link>
          </div>

          <h2 className="mt-16 text-3xl">Skills</h2>
          <dl className="mt-6 divide-y divide-line border-y border-line">
            {skills.map((s) => (
              <div key={s.area} className="grid gap-2 py-4 sm:grid-cols-[120px_1fr]">
                <dt className="label pt-1 text-accent-text">{s.area}</dt>
                <dd className="flex flex-wrap gap-2">
                  {s.items.map((i) => (
                    <span key={i} className="rounded-lg bg-panel px-3 py-1 text-[0.95rem] text-heading">{i}</span>
                  ))}
                </dd>
              </div>
            ))}
          </dl>

          <h2 className="mt-16 text-3xl">Education</h2>
          <dl className="mt-6 grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl bg-panel p-5">
              <dt className="label text-muted">Degree</dt>
              <dd className="mt-2 font-semibold text-heading">B.Sc. Electrical and Electronics Engineering, University of Lagos</dd>
            </div>
            <div className="rounded-2xl bg-panel p-5">
              <dt className="label text-muted">Graduating</dt>
              <dd className="mt-2 font-semibold text-heading">August 2027</dd>
            </div>
          </dl>
        </div>
      </section>
    </>
  );
}
