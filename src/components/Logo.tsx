import fs from "node:fs";
import path from "node:path";

function load(file: string) {
  const svg = fs.readFileSync(path.join(process.cwd(), "public/brand", file), "utf8");
  // Use the page's loaded Inter for the wordmark (an <img> can't reach web fonts)
  return svg
    .replace(/font-family="[^"]*"/g, 'font-family="var(--font-inter), Inter, Helvetica, Arial, sans-serif"')
    .replace(/<svg /, '<svg aria-hidden="true" focusable="false" style="height:100%;width:auto;display:block" ');
}

const standard = load("rubiks-lockup-horizontal-standard.svg");
const reversed = load("rubiks-lockup-horizontal-reversed.svg");

/** Supplied horizontal lockup, inlined. Standard on Paper, reversed on Night. */
export function Lockup({ className = "h-9", reversedOnly = false }: { className?: string; reversedOnly?: boolean }) {
  if (reversedOnly) {
    return <span className={`block ${className}`} dangerouslySetInnerHTML={{ __html: reversed }} />;
  }
  return (
    <span className={`relative block ${className}`}>
      <span className="block h-full dark:hidden" dangerouslySetInnerHTML={{ __html: standard }} />
      <span className="hidden h-full dark:block" dangerouslySetInnerHTML={{ __html: reversed }} />
    </span>
  );
}
