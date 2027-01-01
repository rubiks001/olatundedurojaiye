import Link from "next/link";
import { nav, site } from "@/lib/site";
import { Lockup } from "./Logo";
import { NewsletterForm } from "./NewsletterForm";
import { container } from "./ui";
import { Year } from "./Year";

export function Footer({ showSignup = true }: { showSignup?: boolean }) {
  const contacts = [
    site.email.startsWith("[") ? null : { href: `mailto:${site.email}`, label: "Email" },
    site.linkedin ? { href: site.linkedin, label: "LinkedIn" } : null,
    { href: site.github, label: "GitHub" },
    { href: site.cv, label: "CV PDF", event: "cv-download" },
  ].filter(Boolean) as { href: string; label: string; event?: string }[];

  return (
    <footer className="border-t border-line bg-bg">
      <div className={`${container} grid gap-12 py-14 md:grid-cols-2 lg:grid-cols-[1.2fr_1fr_1.4fr]`}>
        <div>
          <Lockup className="h-9" />
          <p className="label mt-4 text-accent-text">Rubiks · Hardware · Software · AI</p>
          <p className="mt-3 max-w-xs text-muted">Olatunde David Durojaiye, R&amp;D engineer in Lagos, Nigeria.</p>
          <ul className="mt-3 flex flex-wrap gap-x-5">
            {contacts.map((c) => (
              <li key={c.label}>
                <a
                  href={c.href}
                  className="inline-flex min-h-11 items-center font-medium text-link underline-offset-4 hover:underline"
                  {...(c.href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                  {...(c.event ? { "data-umami-event": c.event, download: "" } : {})}
                >
                  {c.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
        <nav aria-label="Footer">
          <p className="label text-muted">Pages</p>
          <ul className="mt-2 grid grid-cols-2">
            {[...nav, { href: "/contact", label: "Contact" }].map((n) => (
              <li key={n.href}>
                <Link href={n.href} className="inline-flex min-h-11 items-center text-text hover:text-accent-text">
                  {n.label}
                </Link>
              </li>
            ))}
            {/* Not a Link: the form reads the address when the page loads */}
            <li>
              <a href="/contact?app#form" className="inline-flex min-h-11 items-center text-text hover:text-accent-text">
                Report a problem
              </a>
            </li>
          </ul>
        </nav>
        {showSignup && (
          <div className="md:col-span-2 lg:col-span-1">
            <p className="label text-muted">Get The Solve</p>
            <p className="mb-4 mt-3 text-muted">One honest email a month: what I built, what broke, and what I learned.</p>
            <NewsletterForm id="footer" />
          </div>
        )}
      </div>
      <div className={`${container} flex flex-col gap-2 border-t border-line py-6 text-sm text-muted sm:flex-row sm:justify-between`}>
        <p>
          © <Year built={new Date().getFullYear()} /> Rubiks ·{" "}
          <Link href="/privacy" className="inline-flex min-h-8 items-center hover:text-heading">
            Privacy
          </Link>
        </p>
        <p className="label">Designed by Rubiks</p>
      </div>
      <div className="split-stripe" aria-hidden="true" />
    </footer>
  );
}
