"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useSolve } from "@/components/useSolve";
import { Mark } from "@/components/Mark";
import { btnPrimary, btnSecondary, container } from "@/components/ui";
import { brokenMarkCss } from "@/lib/mark";

const css = brokenMarkCss();

/** Runtime error page: the broken logo variant, honest copy, and a way out. */
export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const [solving, setSolving] = useState(false);
  useEffect(() => console.error(error), [error]);

  const { ref, solve, scramble } = useSolve<HTMLDivElement>();

  // "Try again" locks the flying blocks into the logo, then retries the page.
  const retry = async () => {
    setSolving(true);
    await solve();
    reset();
    setTimeout(() => {
      // Still broken after the retry? Let the blocks fly again.
      scramble();
      setSolving(false);
    }, 400);
  };

  return (
    <section className={`${container} py-24 text-center`}>
      <style dangerouslySetInnerHTML={{ __html: css }} />
      <div ref={ref} className="rb-broken mx-auto flex h-40 w-56 items-center justify-center">
        <Mark scramble className="h-28 w-40" label="The Rubiks logo, knocked apart" />
      </div>
      <p className="label mt-10 text-accent-text">Something broke</p>
      <h1 className="mx-auto mt-4 max-w-2xl text-5xl sm:text-6xl">That one&apos;s on me.</h1>
      <p className="mx-auto mt-5 max-w-md text-lg text-muted">Something went wrong on my side while loading this page. Try again, or head back home.</p>
      <div className="mt-10 flex flex-col justify-center gap-3 sm:flex-row">
        <button type="button" onClick={retry} disabled={solving} className={btnPrimary}>{solving ? "Fixing it…" : "Try again"}</button>
        <Link href="/" className={btnSecondary}>Go home</Link>
      </div>
    </section>
  );
}
