import type { Metadata } from "next";
import { ConfirmReader } from "@/components/ConfirmReader";
import { container } from "@/components/ui";

export const metadata: Metadata = { title: "Confirm · The Solve", description: "Confirm your email for The Solve.", robots: { index: false } };

/** Where the link in the confirm mail leads. */
export default function Confirm() {
  return (
    <section className={`${container} py-24 text-center`}>
      <p className="label text-accent-text">The Solve</p>
      <h1 className="mt-4 text-5xl sm:text-6xl">One click left.</h1>
      <p className="mx-auto mt-5 max-w-md text-lg text-muted">Press the button and The Solve comes to your inbox once a month.</p>
      <ConfirmReader />
    </section>
  );
}
