import { NewsletterForm } from "./NewsletterForm";
import { container } from "./ui";

/** "Get The Solve." block on Solve Purple. */
export function NewsletterBlock() {
  return (
    <section aria-labelledby="solve-heading" className="bg-solve text-white">
      <div className={`${container} grid gap-8 py-16 md:grid-cols-[1fr_1.2fr] md:items-center md:py-20`}>
        <div>
          <p className="label text-white/80">The Solve · monthly</p>
          <h2 id="solve-heading" className="mt-3 text-4xl !text-white sm:text-5xl">
            Get The Solve.
          </h2>
          <p className="mt-4 max-w-md text-lg text-white/90">One honest email a month: what I built, what broke, and what I learned.</p>
        </div>
        <NewsletterForm onPurple id="block" />
      </div>
    </section>
  );
}
