import Image from "next/image";
import Link from "next/link";
import type { Brand } from "@/lib/content";
import { ArrowRight } from "./Icons";

export function BrandCard({ brand, headingLevel = 3, priority = false }: { brand: Brand; headingLevel?: 2 | 3; priority?: boolean }) {
  const H = `h${headingLevel}` as "h2" | "h3";
  return (
    <Link
      href={`/brand/${brand.slug}`}
      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-bg transition-[border-color,box-shadow] duration-300 ease-out hover:border-accent hover:shadow-[0_12px_40px_-16px_rgba(76,29,149,0.35)]"
    >
      <div className="relative aspect-[1600/1131] overflow-hidden bg-panel">
        <Image
          src={brand.cover}
          alt={`Cover of the ${brand.name} brand guidelines`}
          fill
          priority={priority}
          sizes="(min-width: 1024px) 380px, (min-width: 640px) 50vw, 100vw"
          className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
        />
      </div>
      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <p className="label flex items-center gap-2 text-accent-text">
          <span className="h-2.5 w-2.5 rounded-[2px] ring-1 ring-line" style={{ background: brand.accent }} aria-hidden="true" />
          Brand identity
        </p>
        <H className="mt-2 text-2xl">{brand.name}</H>
        <p className="mt-1 font-medium text-heading">“{brand.idea}”</p>
        <p className="mt-2 flex-1 text-muted">{brand.sector}</p>
        <p className="label mt-5 flex items-center gap-2 text-heading">
          See the identity <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
        </p>
      </div>
    </Link>
  );
}
