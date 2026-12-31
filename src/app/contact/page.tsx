import type { Metadata } from "next";
import { site } from "@/lib/site";
import { PageHeader } from "@/components/PageHeader";
import { ContactForm } from "@/components/ContactForm";
import { Value } from "@/components/Fill";
import { container } from "@/components/ui";
import { breadcrumbs, pageMeta } from "@/lib/seo";
import { JsonLd } from "@/components/JsonLd";

export const metadata: Metadata = pageMeta({
  title: "Contact Olatunde David Durojaiye (Rubiks)",
  description: "Contact Olatunde David Durojaiye (Rubiks) in Lagos about roles, research, build projects and brand identity work. I reply within 2 working days.",
  path: "/contact",
});

export default function ContactPage() {
  const links = [
    { label: "Email", value: site.email, href: site.email.startsWith("[") ? undefined : `mailto:${site.email}` },
    { label: "LinkedIn", value: site.linkedin || "[ADD: LinkedIn URL]", href: site.linkedin || undefined },
    { label: "GitHub", value: site.github.replace("https://", ""), href: site.github },
  ];
  return (
    <>
      <JsonLd graph={[breadcrumbs(["Contact", "/contact"])]} />
      <PageHeader
        eyebrow="Contact"
        title="Let's build something."
        intro={<>Tell me about the role, the research or the problem. I reply within {site.replyTime}.</>}
      />
      <section id="form" className={`${container} grid scroll-mt-16 gap-12 py-14 sm:py-20 lg:grid-cols-[1.5fr_1fr]`}>
        <ContactForm replyTime={site.replyTime} email={site.email.startsWith("[") ? undefined : site.email} />
        <aside className="self-start rounded-2xl bg-panel p-6">
          <p className="label text-accent-text">Elsewhere</p>
          <dl className="mt-4 space-y-4">
            {links.map((l) => (
              <div key={l.label}>
                <dt className="label text-muted">{l.label}</dt>
                <dd className="mt-1 break-words font-mono text-sm">
                  {l.href ? (
                    <a href={l.href} className="text-link hover:underline" {...(l.href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
                      {l.value}
                    </a>
                  ) : (
                    <Value text={l.value} />
                  )}
                </dd>
              </div>
            ))}
          </dl>
          <p className="label mt-6 text-muted">Based in {site.location}</p>
        </aside>
      </section>
    </>
  );
}
