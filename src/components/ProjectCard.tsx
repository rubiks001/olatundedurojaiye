import Link from "next/link";
import type { Project } from "@/lib/content";
import { ProjectCover } from "./ProjectCover";
import { ArrowRight } from "./Icons";

export function ProjectCard({ project, home = false, headingLevel = 3 }: { project: Project; home?: boolean; headingLevel?: 2 | 3 }) {
  const H = `h${headingLevel}` as "h2" | "h3";
  const body = (
    <>
      <ProjectCover project={project} />
      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <p className="label text-accent-text">{project.labels.join(" · ")}</p>
        <H className="mt-2 text-2xl">{project.title}</H>
        <p className="mt-2 flex-1 text-muted">{home ? (project.homeSummary ?? project.summary) : project.summary}</p>
        <p className="label mt-5 flex items-center gap-2 text-heading">
          {project.published ? (
            <>
              Case study <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </>
          ) : (
            <span className="text-muted">{project.pendingNote ?? "Write-up coming"}</span>
          )}
        </p>
      </div>
    </>
  );
  const cls = "group flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-bg transition-[border-color,box-shadow] duration-300 ease-out";
  return project.published ? (
    <Link href={`/work/${project.slug}`} className={`${cls} hover:border-accent hover:shadow-[0_12px_40px_-16px_rgba(76,29,149,0.35)]`}>
      {body}
    </Link>
  ) : (
    <div className={cls}>{body}</div>
  );
}
