/**
 * A fact only the owner can supply (Content Document "[ADD: ...]" fill-ins).
 * Shown highlighted so it can't be missed; `npm run check:content` lists every one.
 */
export function Fill({ children }: { children: React.ReactNode }) {
  return <mark className="fill-in">[ADD: {children}]</mark>;
}

/** Render a frontmatter value; highlights "[ADD: …]" / "[CHECK: …]" parts. */
export function Value({ text }: { text: string }) {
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
