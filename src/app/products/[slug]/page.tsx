import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getProduct, getProducts, getProject } from "@/lib/content";
import { Mdx } from "@/components/Mdx";
import { Value } from "@/components/Fill";
import { Pieces } from "@/components/Pieces";
import { productIcons, ArrowLeft } from "@/components/Icons";
import { btnPrimary, btnSecondary, container } from "@/components/ui";
import { StatusTag } from "@/components/StatusTag";
import { breadcrumbs, pageMeta } from "@/lib/seo";
import { JsonLd } from "@/components/JsonLd";

export const dynamicParams = false;
export function generateStaticParams() {
  return getProducts().map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const p = getProduct((await params).slug);
  if (!p) return {};
  const title = p.seoTitle ?? `${p.name} by Rubiks`;
  const description = p.seoDescription ?? p.promise;
  return pageMeta({ title, description, path: `/products/${p.slug}` });
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const product = getProduct((await params).slug);
  if (!product) notFound();
  const Icon = productIcons[product.icon];
  const study = product.caseStudy ? getProject(product.caseStudy) : undefined;

  return (
    <article>
      <JsonLd graph={[breadcrumbs(["Products", "/products"], [product.name, `/products/${product.slug}`])]} />
      <header className={`${container} grid gap-10 py-10 sm:py-14 lg:grid-cols-[1.2fr_1fr] lg:items-center`}>
        <div>
          <Link href="/products" className="label inline-flex min-h-11 items-center gap-2 text-muted hover:text-heading">
            <ArrowLeft className="h-4 w-4" /> All products
          </Link>
          <div className="mt-8 flex items-center gap-4">
            <span className="grid h-16 w-16 place-items-center rounded-2xl bg-panel text-accent-text">
              <Icon className="h-8 w-8" />
            </span>
            <StatusTag status={product.status} />
          </div>
          <h1 className="mt-6 text-6xl sm:text-7xl">{product.name}</h1>
          <p className="label mt-2 text-[0.95rem] text-accent-text">By Rubiks</p>
          <p className="mt-6 max-w-xl text-xl text-muted">{product.promise}</p>
        </div>
        {product.image ? (
          <div className="relative aspect-[16/10] overflow-hidden rounded-3xl bg-panel">
            <Image src={product.image} alt={product.imageAlt ?? ""} fill priority sizes="(min-width: 1024px) 520px, 100vw" className="object-cover" />
          </div>
        ) : (
          <div className="grid aspect-[16/10] place-items-center rounded-3xl bg-panel" aria-hidden="true">
            <div className="flex flex-col items-center gap-5">
              <Icon className="h-20 w-20 text-accent-text" />
              <Pieces className="h-8 w-28" />
            </div>
          </div>
        )}
      </header>
      <div className={`${container} grid gap-10 border-t border-line py-14 lg:grid-cols-[1.5fr_1fr]`}>
        <div>
          <Mdx source={product.body} />
          <div className="mt-10 flex flex-col gap-3 sm:flex-row">
            {product.url ? (
              <a href={product.url} target="_blank" rel="noopener noreferrer" className={btnPrimary}>Get {product.name}</a>
            ) : study?.published ? (
              <Link href={`/work/${study.slug}`} className={btnPrimary}>Read the case study</Link>
            ) : (
              <span className="label inline-flex items-center rounded-xl bg-panel px-4 py-3 text-muted">Case study: write-up in January</span>
            )}
            {product.brand ? (
              <Link href={`/brand/${product.brand}`} className={btnSecondary}>See the brand identity</Link>
            ) : (
              <Link href="/the-solve" className={btnSecondary}>Follow the build in The Solve</Link>
            )}
          </div>
        </div>
        <aside aria-label="Specs" className="self-start rounded-2xl border border-line p-6">
          <p className="label text-accent-text">Specs</p>
          <dl className="mt-4 divide-y divide-line">
            {product.specs.map((s) => (
              <div key={s.label} className="grid grid-cols-[110px_1fr] gap-3 py-3">
                <dt className="label pt-0.5 text-muted">{s.label}</dt>
                <dd className="font-mono text-sm text-heading"><Value text={s.value} /></dd>
              </div>
            ))}
          </dl>
        </aside>
      </div>
    </article>
  );
}
