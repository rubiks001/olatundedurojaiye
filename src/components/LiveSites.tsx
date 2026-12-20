import Image from "next/image";
import { liveSites } from "@/lib/site";
import { ArrowRight } from "./Icons";

/** One site: a real picture in a browser frame with the phone version beside it. Opens the site, if it is up. */
export function SiteCard({ site: s, headingLevel = 3 }: { site: (typeof liveSites)[number]; headingLevel?: 2 | 3 }) {
  const H = `h${headingLevel}` as "h2" | "h3";
  const address = s.url?.replace(/^https:\/\/(www\.)?/, "");
  const card = "group flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-bg";
  const body = (
    <>
      <div className="relative bg-panel px-5 pt-5">
        <div className="overflow-hidden rounded-t-xl border border-b-0 border-line bg-bg">
          <div className="flex items-center gap-1.5 border-b border-line px-3 py-2" aria-hidden="true">
            {["bg-deep", "bg-solve", "bg-signal"].map((c) => <span key={c} className={`h-2 w-2 rounded-[2px] ${c}`} />)}
            <span className="ml-2 truncate font-mono text-xs text-muted">{address ?? "Coming soon"}</span>
          </div>
          <div className="relative aspect-[16/10] overflow-hidden">
            <Image src={s.shot ? `/images/sites/${s.shot}.webp` : s.cover!} alt={s.shot ? `${s.name} website` : `${s.name} brand cover`} fill sizes="(min-width: 1024px) 560px, 100vw" className="object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.03]" />
          </div>
        </div>
        {s.shot && (
          <div className="absolute bottom-0 right-3 w-[19%] translate-y-2 overflow-hidden rounded-t-xl border-2 border-b-0 border-heading bg-bg transition-transform duration-500 ease-out group-hover:translate-y-0">
            <Image src={`/images/sites/${s.shot}-phone.webp`} alt="" width={360} height={700} className="h-auto w-full" />
          </div>
        )}
      </div>
      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <p className="label text-accent-text">{s.by}</p>
        <H className="mt-2 text-2xl">{s.name}</H>
        <p className="mt-2 flex-1 text-muted">{s.note}</p>
        <p className="label mt-5 flex items-center gap-2 text-heading">
          {s.url ? <>Visit the site <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" /></> : <span className="text-muted">{s.soon ?? "Coming soon"}</span>}
        </p>
      </div>
    </>
  );
  return s.url ? <a href={s.url} target="_blank" rel="noopener noreferrer" className={`${card} lift hover:border-accent`}>{body}</a> : <div className={card}>{body}</div>;
}

/** Every site, on the homepage. The Work page shows the same cards in its own grid. */
export function LiveSites() {
  return (
    <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-6">
      {liveSites.map((s, i) => (
        <li key={s.name} className={i === 0 ? "sm:col-span-2 lg:col-span-3" : i === 1 ? "lg:col-span-3" : "lg:col-span-2"}>
          <SiteCard site={s} />
        </li>
      ))}
    </ul>
  );
}
