import { Maze } from "./Maze";
import { container } from "./ui";

export function PageHeader({ eyebrow, title, intro, children }: { eyebrow: string; title: string; intro?: React.ReactNode; children?: React.ReactNode }) {
  return (
    <section className="relative overflow-hidden border-b border-line">
      <Maze className="absolute inset-0 h-full w-full [mask-image:linear-gradient(to_left,black,transparent_75%)]" seed={11} />
      <div className={`${container} relative py-14 sm:py-20`}>
        <p className="label text-accent-text">{eyebrow}</p>
        <h1 className="mt-3 max-w-3xl text-4xl sm:text-6xl">{title}</h1>
        {intro && <div className="mt-5 max-w-2xl text-lg text-muted">{intro}</div>}
        {children}
      </div>
    </section>
  );
}
