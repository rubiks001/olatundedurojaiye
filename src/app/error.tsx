"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { CubeScene, useCubes } from "@/components/CubeScene";
import { btnPrimary, btnSecondary, container } from "@/components/ui";

/** Runtime error page: the broken logo variant, honest copy, and a way out. */
export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const [solving, setSolving] = useState(false);
  useEffect(() => console.error(error), [error]);

  const { areaRef, sceneProps, solve, scramble, placed, total, solved } = useCubes<HTMLElement>();

  // "Try again" locks the loose cubes into the logo, then retries the page.
  const retry = async () => {
    setSolving(true);
    await solve();
    reset();
    setTimeout(() => {
      // Still broken after the retry? Let the cubes fly again.
      scramble();
      setSolving(false);
    }, 400);
  };

  return (
    <section ref={areaRef} className={`${container} relative py-24 text-center`}>
      <CubeScene {...sceneProps} className="mx-auto h-40 w-56" label="The Rubiks logo, knocked apart" />
      <p className="mt-12 text-sm text-muted">{solved ? "Logo fixed. Now for the page." : placed ? `${placed} of ${total} in place` : "Drag the cubes home, or spin the big one"}</p>
      <p className="label mt-8 text-accent-text">Something broke</p>
      <h1 className="mx-auto mt-4 max-w-2xl text-5xl sm:text-6xl">That one&apos;s on me.</h1>
      <p className="mx-auto mt-5 max-w-md text-lg text-muted">Something went wrong on my side while loading this page. Try again, or head back home.</p>
      <div className="relative z-[2] mt-10 flex flex-col justify-center gap-3 sm:flex-row">
        <button type="button" onClick={retry} disabled={solving} className={btnPrimary}>{solving ? "Fixing it…" : "Try again"}</button>
        <Link href="/" className={btnSecondary}>Go home</Link>
      </div>
    </section>
  );
}
