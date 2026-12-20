import Image from "next/image";

type Item = { src: string; alt: string; caption: string; wide?: boolean };

/** Two-column gallery; each image opens full size in a new tab. */
export function Gallery({ items }: { items: Item[] }) {
  return (
    <ul className="grid gap-6 md:grid-cols-2">
      {items.map((g) => (
        <li key={g.src} className={g.wide ? "md:col-span-2" : undefined}>
          <figure>
            <a href={g.src} target="_blank" rel="noopener noreferrer" className="lift block overflow-hidden rounded-2xl border border-line bg-panel">
              <Image
                src={g.src}
                alt={g.alt}
                width={1600}
                height={g.wide ? 400 : g.src.startsWith("/images/") ? 1000 : 1132}
                sizes={g.wide ? "(min-width: 1152px) 1100px, 100vw" : "(min-width: 768px) 540px, 100vw"}
                className="h-auto w-full transition-transform duration-700 ease-out hover:scale-[1.02]"
              />
            </a>
            <figcaption className="mt-3 text-sm text-muted">{g.caption}</figcaption>
          </figure>
        </li>
      ))}
    </ul>
  );
}
