import { getLockup } from "@/lib/mark";

/**
 * The supplied horizontal lockup, split into cubes + wordmark so it can assemble (headerCss).
 * Standard on Paper, reversed on Night.
 */
export function HeaderLogo({ className = "" }: { className?: string }) {
  const { viewBox, standard, reversed, text } = getLockup();
  const render = (cubes: typeof standard, word: string, variant: string) => (
    <svg viewBox={viewBox} className={`${variant} h-full w-auto overflow-visible`} aria-hidden="true" focusable="false">
      {cubes.map((c, i) => (
        <g
          key={i}
          data-i={i}
          className={c.core ? "rb-core" : "rb-piece"}
          style={{ transformBox: "fill-box", transformOrigin: "center" }}
          dangerouslySetInnerHTML={{ __html: c.html }}
        />
      ))}
      <g className="rbh-word" style={{ transformBox: "fill-box" }} dangerouslySetInnerHTML={{ __html: word }} />
    </svg>
  );
  return (
    <span className={`rb-head block ${className}`}>
      {render(standard, text.standard, "rb-mark-std block dark:hidden")}
      {render(reversed, text.reversed, "rb-mark-rev hidden dark:block")}
    </span>
  );
}
