import { getMark, scrambled } from "@/lib/mark";

/**
 * The supplied K3 Spiral mark, with each cube in its own <g> so pieces can move.
 * Renders the standard version, and the reversed version for dark theme.
 */
export function Mark({
  className = "",
  pieceClass = "",
  scramble = false,
  label = "Rubiks logo",
}: {
  className?: string;
  pieceClass?: string;
  scramble?: boolean;
  label?: string;
}) {
  const { viewBox, standard, reversed } = getMark();
  const render = (cubes: typeof standard, variant: string) => (
    <svg viewBox={viewBox} className={`${variant} h-full w-full overflow-visible`} role="img" aria-label={label}>
      {cubes.map((c, i) => (
        <g
          key={i}
          data-i={i}
          className={c.core ? "rb-core" : `rb-piece ${pieceClass}`}
          style={{
            transformBox: "fill-box",
            transformOrigin: "center",
            ...(scramble && !c.core ? { transform: scrambled(c, i) } : {}),
            ...(c.core ? {} : ({ "--i": i } as React.CSSProperties)),
          }}
          dangerouslySetInnerHTML={{ __html: c.html }}
        />
      ))}
    </svg>
  );
  return (
    <div className={className}>
      {render(standard, "rb-mark-std block dark:hidden")}
      {render(reversed, "rb-mark-rev hidden dark:block")}
    </div>
  );
}
