import type { Metadata } from "next";
import Link from "next/link";
import { getProducts } from "@/lib/content";
import { PageHeader } from "@/components/PageHeader";
import { productIcons, ArrowRight } from "@/components/Icons";
import { container } from "@/components/ui";
import { StatusTag } from "@/components/StatusTag";
import { breadcrumbs, collection, pageMeta } from "@/lib/seo";
import { JsonLd } from "@/components/JsonLd";

export const metadata: Metadata = pageMeta({
  title: "Products by Rubiks: Transight, Sentry, Radar, Seatwise",
  description: "Four products built in Lagos: a translation app that explains what people mean, an IR gate lock, a room-mapping radar and AI that surveys lecture-hall seats.",
  path: "/products",
});

export default function ProductsPage() {
  const products = getProducts();
  return (
    <>
      <JsonLd graph={[collection("Products by Rubiks", "/products", products.map((b) => ({ name: b.name, path: `/products/${b.slug}` }))), breadcrumbs(["Products", "/products"])]} />
      <PageHeader
        eyebrow="Products"
        title="Products by Rubiks"
        intro="Some builds grow into products. Each one keeps its own name and carries “by Rubiks” as a promise: it works, it's documented, and I'll tell you what was hard."
      />
      <section className={`${container} py-12 sm:py-16`}>
        <ul className="grid gap-6 sm:grid-cols-2">
          {products.map((p) => {
            const Icon = productIcons[p.icon];
            return (
              <li key={p.slug}>
                <Link href={`/products/${p.slug}`} className="group flex h-full flex-col rounded-2xl border border-line bg-bg p-7 lift hover:border-accent">
                  <span className="grid h-14 w-14 place-items-center rounded-2xl bg-panel text-accent-text">
                    <Icon className="h-7 w-7" />
                  </span>
                  <h2 className="mt-6 text-3xl">{p.name}</h2>
                  <p className="label mt-1 text-[0.7rem] text-accent-text">By Rubiks</p>
                  <p className="label mt-5 text-muted">{p.category}</p>
                  <p className="mt-2 flex-1 text-lg text-text">{p.promise}</p>
                  <div className="mt-6 flex items-center justify-between">
                    <StatusTag status={p.status} />
                    <ArrowRight className="h-5 w-5 text-muted transition-transform group-hover:translate-x-1 group-hover:text-accent-text" />
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>
    </>
  );
}
