import { FILL_RE, hideFills } from "@/lib/fills";

/**
 * A fact only the owner can supply (Content Document "[ADD: ...]" fill-ins).
 * Highlighted in dev so it can't be missed; `npm run check:content` lists every one.
 */
export function Fill({ children }: { children: React.ReactNode }) {
  if (hideFills) return null;
  return <mark className="fill-in">[ADD: {children}]</mark>;
}

/** A paragraph that is only fill-ins. On the live site it and its heading are hidden. */
export function FillBlock({ children }: { children: React.ReactNode }) {
  if (hideFills) return <div data-fill-block hidden />;
  return (
    <p>
      <mark className="fill-in">[ADD: {children}]</mark>
    </p>
  );
}

/** Render a frontmatter value; highlights "[ADD: …]" / "[CHECK: …]" parts. */
export function Value({ text }: { text: string }) {
  if (hideFills) {
    const clean = text
      .replace(FILL_RE, "")
      .replace(/\s+([,.;])/g, "$1")
      .replace(/^[\s,;·-]+|[\s,;·-]+$/g, "")
      .replace(/\s{2,}/g, " ");
    // Empty: CSS hides the row or line it sits in.
    return clean ? <>{clean}</> : <span data-empty-fill />;
  }
  const parts = text.split(/(\[(?:ADD|CHECK)[^\]]*\])/g).filter(Boolean);
  return (
    <>
      {parts.map((p, i) =>
        /^\[(ADD|CHECK)/.test(p) ? (
          <mark key={i} className="fill-in">{p}</mark>
        ) : (
          <span key={i}>{p}</span>
        ),
      )}
    </>
  );
}
