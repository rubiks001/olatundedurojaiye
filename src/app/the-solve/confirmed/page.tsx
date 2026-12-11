import type { Metadata } from "next";
import Link from "next/link";
import { btnPrimary, container } from "@/components/ui";

export const metadata: Metadata = {
  title: "You're in · The Solve",
  description: "Your subscription to The Solve is confirmed.",
  robots: { index: false },
};

/** Set this page as the Kit form's "confirmation redirect" URL. */
export default function Confirmed() {
  return (
    <section className={`${container} py-24 text-center`}>
      <p className="label text-accent-text">The Solve</p>
      <h1 className="mt-4 text-5xl sm:text-6xl">You&apos;re in.</h1>
      <p className="mx-auto mt-5 max-w-md text-lg text-muted">Issue 01 lands on 30 December.</p>
      <Link href="/work" className={`${btnPrimary} mt-10`}>See my work</Link>
    </section>
  );
}
