import Image from "next/image";
import type { Project } from "@/lib/content";

/**
 * Card / hero visual. Uses the project's real image when one is set in its MDX;
 * otherwise a branded panel with the cubes built into its subject — never a stock photo.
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
          className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
        />
      </div>
    );
  }
  const art = `/images/cubes/${project.icon}`;
  return (
    <div className={`relative grid place-items-center overflow-hidden bg-panel ${large ? "aspect-[16/10] sm:aspect-[3/1]" : "aspect-[16/10]"}`} aria-hidden="true">
      <div className="absolute inset-0 opacity-70 [background-image:radial-gradient(circle_at_75%_20%,rgba(124,58,237,0.16),transparent_55%),radial-gradient(circle_at_15%_90%,rgba(10,92,255,0.12),transparent_50%)]" />
      {/* The homepage's chip, laptop and network (src/lib/hero-cubes.ts), one drawing for each theme */}
      <Image src={`${art}-light.webp`} alt="" width={750} height={600} className="absolute inset-0 h-full w-full object-contain p-4 transition-transform duration-500 ease-out group-hover:scale-105 dark:hidden" />
      <Image src={`${art}-dark.webp`} alt="" width={750} height={600} className="absolute inset-0 hidden h-full w-full object-contain p-4 transition-transform duration-500 ease-out group-hover:scale-105 dark:block" />
    </div>
  );
}
