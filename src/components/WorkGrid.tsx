"use client";
import { useRouter, useSearchParams } from "next/navigation";
import type { Project, Tag } from "@/lib/content";
import { TAGS } from "@/lib/content-tags";

/**
 * Filters cards without a reload; the filter lives in the URL (?tag=ai) so links keep it.
 * Cards are rendered on the server and passed in, keyed by slug.
 */
export function WorkGrid({ projects, cards }: { projects: Pick<Project, "slug" | "tags">[]; cards: Record<string, React.ReactNode> }) {
  const params = useSearchParams();
  const router = useRouter();
  const raw = params.get("tag");
  const active: Tag | "all" = TAGS.some((t) => t.id === raw) ? (raw as Tag) : "all";
  const shown = projects.filter((p) => active === "all" || p.tags.includes(active));

  function choose(id: string) {
    router.replace(id === "all" ? "/work" : `/work?tag=${id}`, { scroll: false });
  }

  return (
    <>
      <div role="group" aria-label="Filter projects" className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-2 sm:mx-0 sm:flex-wrap sm:px-0">
        {TAGS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => choose(t.id)}
            aria-pressed={active === t.id}
            className="label min-h-11 shrink-0 rounded-full border border-line px-4 text-muted transition-colors hover:border-accent hover:text-heading aria-pressed:border-accent aria-pressed:bg-accent aria-pressed:text-white"
          >
            {t.label}
          </button>
        ))}
      </div>
      <p className="sr-only" aria-live="polite">
        {shown.length} {shown.length === 1 ? "project" : "projects"} shown
      </p>
      {shown.length ? (
        <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((p) => (
            <li key={p.slug}>{cards[p.slug]}</li>
          ))}
        </ul>
      ) : (
        <p className="mt-10 rounded-2xl bg-panel p-8 text-center text-muted">Nothing here yet. New builds land in The Solve first.</p>
      )}
    </>
  );
}
