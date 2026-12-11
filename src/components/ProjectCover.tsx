import Image from "next/image";
import type { Project } from "@/lib/content";
import { projectIcons } from "./Icons";
import { Pieces } from "./Pieces";

/**
 * Card / hero visual. Uses the project's real image when one is set in its MDX;
 * otherwise a branded panel (icon + pieces) — never a stock photo.
 */
export function ProjectCover({ project, priority = false, large = false }: { project: Project; priority?: boolean; large?: boolean }) {
  if (project.image) {
    return (
      <div className="relative aspect-[16/10] overflow-hidden bg-panel">
        <Image
          src={project.image}
          alt={project.imageAlt ?? ""}
          fill
          priority={priority}
          sizes={large ? "(min-width: 1024px) 1100px, 100vw" : "(min-width: 1024px) 380px, (min-width: 640px) 50vw, 100vw"}
          className="object-cover"
        />
      </div>
    );
  }
  const Icon = projectIcons[project.icon];
  return (
    <div className={`relative grid place-items-center overflow-hidden bg-panel ${large ? "aspect-[16/10] sm:aspect-[3/1]" : "aspect-[16/10]"}`} aria-hidden="true">
      <div className="absolute inset-0 opacity-70 [background-image:radial-gradient(circle_at_75%_20%,rgba(124,58,237,0.16),transparent_55%),radial-gradient(circle_at_15%_90%,rgba(10,92,255,0.12),transparent_50%)]" />
      <div className="relative flex flex-col items-center gap-4">
        <span className={`grid place-items-center rounded-2xl bg-bg text-accent-text shadow-[0_1px_0_var(--line)] ${large ? "h-24 w-24" : "h-16 w-16"}`}>
          <Icon className={large ? "h-12 w-12" : "h-8 w-8"} />
        </span>
        <Pieces className={large ? "h-8 w-28" : "h-6 w-20"} />
      </div>
    </div>
  );
}
