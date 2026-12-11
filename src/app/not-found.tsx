import type { Metadata } from "next";
import Link from "next/link";
import { brokenMarkCss } from "@/lib/mark";
import { Mark } from "@/components/Mark";
import { Maze } from "@/components/Maze";
import { SolveMark } from "@/components/SolveMark";
import { btnPrimary, btnSecondary, container } from "@/components/ui";

export const metadata: Metadata = { title: "Page not found · Rubiks", robots: { index: false } };

const popular = [
  { href: "/work", label: "Work", note: "Hardware, software and AI projects" },
  { href: "/brand", label: "Brand", note: "Brand identities I've designed" },
  { href: "/work/digital-twin-radar", label: "Digital Twin Radar", note: "1st place, IEEE IES hackathon" },
  { href: "/contact", label: "Contact", note: "Roles, research and build projects" },
];

export default function NotFound() {
  const css = brokenMarkCss(); // broken variant: pieces fly in but never lock; "Solve it" finishes the job

  return (
    <section className="relative overflow-hidden">
      <style dangerouslySetInnerHTML={{ __html: css }} />
      <Maze className="absolute inset-0 h-full w-full [mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)]" cols={30} rows={18} seed={404} />
      <div className={`${container} relative grid items-center gap-12 py-20 sm:py-28 lg:grid-cols-[1.1fr_1fr]`}>
        <div className="text-center lg:text-left">
          <p className="label text-accent-text">404 · Page not found</p>
          <h1 className="mt-4 text-5xl sm:text-7xl">This one&apos;s still scrambled.</h1>
          <p className="mx-auto mt-5 max-w-md text-lg text-muted lg:mx-0">The page you&apos;re looking for moved or never existed.</p>
          <div className="mt-10 flex flex-col justify-center gap-3 sm:flex-row lg:justify-start">
            <Link href="/" className={btnPrimary}>Go home</Link>
            <Link href="/work" className={btnSecondary}>See my work</Link>
          </div>
        </div>
        <SolveMark>
          <Mark scramble className="h-32 w-44 sm:h-40 sm:w-56" label="The Rubiks logo, scrambled" />
        </SolveMark>
      </div>
      <div className={`${container} relative pb-20`}>
        <h2 className="label text-muted">Or try one of these</h2>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {popular.map((p) => (
            <li key={p.href}>
              <Link href={p.href} className="block h-full rounded-2xl border border-line bg-bg p-5 transition-colors hover:border-accent">
                <span className="block font-bold text-heading">{p.label}</span>
                <span className="mt-1 block text-sm text-muted">{p.note}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
