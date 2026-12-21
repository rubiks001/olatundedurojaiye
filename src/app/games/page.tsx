import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";
import { ArrowRight } from "@/components/Icons";
import { btnPrimary, btnSecondary, container } from "@/components/ui";
import { breadcrumbs, pageMeta } from "@/lib/seo";
import { gamesUrl } from "@/lib/site";
import { JsonLd } from "@/components/JsonLd";

export const metadata: Metadata = pageMeta({
  title: "Games by Rubiks: Olopa, the police catch thief game",
  description: "Free browser games by Rubiks to play with friends. Start with Olopa, the Nigerian police catch thief paper game, with room codes or on one phone.",
  path: "/games",
});

const olopa = `${gamesUrl}/olopa/`;

const steps = [
  { title: "Pick a paper", text: "Everyone picks a folded paper. One says Police, one says Thief, and the rest are Civilians." },
  { title: "Hold your face", text: "The police is revealed and has 45 seconds to work out who the thief is." },
  { title: "Catch the thief", text: "The police gets one guess. A right guess scores for the police and the civilians. A wrong one scores for the thief." },
];

const facts = [
  { label: "Players", value: "3 to 10" },
  { label: "Together", value: "Share a room code, or pass one phone around" },
  { label: "Online", value: "Invite friends, or join an open room" },
  { label: "Rankings", value: "Global and friends, with a free account" },
];

/** An overview of the games. They live on their own site, so the buttons go there. */
export default function GamesPage() {
  return (
    <>
      <JsonLd graph={[{ "@type": "VideoGame", name: "Olopa", url: olopa, description: "The Nigerian police catch thief paper game, online.", image: "https://rubiks.website/images/olopa-toys.webp", genre: "Party game", gamePlatform: "Web browser", numberOfPlayers: { "@type": "QuantitativeValue", minValue: 3, maxValue: 10 } }, breadcrumbs(["Games", "/games"])]} />
      <PageHeader eyebrow="Games" title="Games by Rubiks" intro="Free games to play with your friends, right in the browser. Olopa is the first, and more are on the way.">
        <a href={gamesUrl} className={`${btnPrimary} mt-8`}>
          Go to Rubiks Games <ArrowRight className="h-5 w-5" />
        </a>
      </PageHeader>

      <section aria-labelledby="olopa" className={`${container} py-12 sm:py-16`}>
        <div className="grid items-center gap-10 lg:grid-cols-[1.2fr_1fr]">
          <Image src="/images/olopa-toys.webp" alt="Olopa the cop and Ole the thief as 3D toys" width={1600} height={1000} priority sizes="(min-width: 1024px) 600px, 100vw" className="h-auto w-full rounded-3xl" />
          <div>
            <h2 id="olopa" className="text-4xl sm:text-5xl">Olopa</h2>
            <p className="mt-4 text-lg text-muted">
              The police catch thief paper game from school, now on your phone. No board and no cards, just a straight face and a good guess.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <a href={olopa} className={btnPrimary}>Play Olopa</a>
              <Link href="/brand/olopa" className={btnSecondary}>See the brand</Link>
            </div>
          </div>
        </div>

        <h3 className="mt-16 text-3xl">How a round works</h3>
        <ol className="mt-6 grid gap-6 md:grid-cols-3">
          {steps.map((s, i) => (
            <li key={s.title} className="rounded-2xl bg-panel p-6">
              <p className="label text-accent-text" aria-hidden="true">{i + 1}</p>
              <h4 className="mt-2 text-xl">{s.title}</h4>
              <p className="mt-2 text-muted">{s.text}</p>
            </li>
          ))}
        </ol>

        <dl className="mt-12 grid gap-x-8 gap-y-6 border-t border-line pt-8 sm:grid-cols-2 lg:grid-cols-4">
          {facts.map((f) => (
            <div key={f.label}>
              <dt className="label text-muted">{f.label}</dt>
              <dd className="mt-2 font-medium text-heading">{f.value}</dd>
            </div>
          ))}
        </dl>
      </section>
    </>
  );
}
