import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";
import { btnPrimary, btnSecondary, container } from "@/components/ui";
import { breadcrumbs, pageMeta } from "@/lib/seo";
import { liveSites } from "@/lib/site";
import { JsonLd } from "@/components/JsonLd";

export const metadata: Metadata = pageMeta({
  title: "Tools by Rubiks: apps you can use today",
  description: "A growing set of apps by Rubiks. Verifirm checks for plagiarism and AI writing, Transight translates text and screens, and Runiyomi reads manga.",
  path: "/tools",
});

const site = (name: string) => liveSites.find((s) => s.name === name)!;

const tools = [
  {
    ...site("Verifirm"),
    id: "verifirm",
    category: "EducationalApplication",
    system: "Web browser",
    text: "Find copied and AI-written text before you submit. Verifirm shows which lines match other sources, whether you cited them, and which read as AI-written, using Rubrica, its own AI check. The final call is yours.",
    action: "Check a document",
    more: { href: "/brand/verifirm", label: "How I made it" },
    facts: [
      { label: "Checks against", value: "The web, journals, Wikipedia and your past papers" },
      { label: "Takes", value: "PDF, Word, RTF, ODT, TXT or pasted text" },
      { label: "Price", value: "Free while it’s in version 1, with an account" },
      { label: "Works on", value: "Any browser. The Android app is coming soon" },
    ],
  },
  {
    ...site("Transight"),
    id: "transight",
    category: "UtilitiesApplication",
    system: "Windows, macOS, Linux, iOS, Android, Chrome",
    text: "Translate text, documents, speech, manga and anything on your screen. Turn on AI mode and it also explains the tone, the slang and what people meant. A small add-on brings it into Runiyomi, my manga reader.",
    action: "Get Transight",
    more: { href: "/brand/transight", label: "How I made it" },
    facts: [
      { label: "Get it for", value: "Windows, Mac, Linux, iPhone, Android and Chrome" },
      { label: "Speech", value: "On Mac, iPhone and Android" },
      { label: "Price", value: "Free. AI mode uses your own Claude key, which you pay for" },
      { label: "Privacy", value: "Free mode translates on your own device" },
    ],
  },
  {
    ...site("Runiyomi"),
    id: "runiyomi",
    category: "EntertainmentApplication",
    system: "Android 8.0 or later",
    text: "A manga reader for Android, built on Mihon and Tachiyomi. Translate the pages as you read, edit your own files, add the extensions you choose, watch videos as episodes, pick from eleven layouts, and sign in if you want the same library on all your phones. It speaks 11 languages.",
    action: "Get Runiyomi",
    more: { href: "/brand/runiyomi", label: "How I made it" },
    facts: [
      { label: "Get it for", value: "Android 8 and up" },
      { label: "Reads", value: "CBZ, ZIP, CBR, 7Z, EPUB, images and videos" },
      { label: "Price", value: "Free and open source, with no ads" },
      { label: "Comes with", value: "Manga its authors publish there. Extensions are yours to add" },
    ],
  },
];

/** Apps people can use now. Each has its own site, so the buttons go there. */
export default function ToolsPage() {
  return (
    <>
      <JsonLd graph={[...tools.map((t) => ({ "@type": "SoftwareApplication", name: t.name, url: t.url, description: t.text, applicationCategory: t.category, operatingSystem: t.system })), breadcrumbs(["Tools", "/tools"])]} />
      <PageHeader eyebrow="Tools" title="Tools by Rubiks" intro="Apps I design and build myself, for problems I keep running into. Verifirm, Transight and Runiyomi are the first three, and more are on the way." />

      <div className={`${container} divide-y divide-line`}>
        {tools.map((t, i) => (
          <section key={t.id} aria-labelledby={t.id} className="py-12 sm:py-16">
            <div className={`grid items-center gap-10 ${i % 2 ? "lg:grid-cols-[1fr_1.2fr]" : "lg:grid-cols-[1.2fr_1fr]"}`}>
              <Image src={`/images/sites/${t.shot}.webp`} alt={`${t.name} website`} width={1600} height={1000} priority={i === 0} sizes="(min-width: 1024px) 600px, 100vw" className={`h-auto w-full rounded-3xl border border-line ${i % 2 ? "lg:order-last" : ""}`} />
              <div>
                <h2 id={t.id} className="text-4xl sm:text-5xl">{t.name}</h2>
                <p className="mt-4 text-lg text-muted">{t.text}</p>
                <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                  <a href={t.url} className={btnPrimary}>{t.action}</a>
                  <Link href={t.more.href} className={btnSecondary}>{t.more.label}</Link>
                </div>
              </div>
            </div>
            <dl className="mt-12 grid gap-x-8 gap-y-6 border-t border-line pt-8 sm:grid-cols-2 lg:grid-cols-4">
              {t.facts.map((f) => (
                <div key={f.label}>
                  <dt className="label text-muted">{f.label}</dt>
                  <dd className="mt-2 font-medium text-heading">{f.value}</dd>
                </div>
              ))}
            </dl>
          </section>
        ))}
        <section aria-labelledby="next" className="py-12 sm:py-16">
          <h2 id="next" className="text-3xl sm:text-4xl">More tools are coming</h2>
          <p className="mt-4 max-w-2xl text-lg text-muted">I’ll add each new tool here once it’s ready to use. If there’s a problem you’d like one for, tell me about it.</p>
          <Link href="/contact" className={`${btnSecondary} mt-8`}>Suggest a tool</Link>
        </section>
      </div>
    </>
  );
}
