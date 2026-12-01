import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { ItemCard } from "@/components/cards";
import { getBrand, getCatalog } from "@/data";

type Params = { slug: string };

export async function generateStaticParams() {
  const catalog = await getCatalog();
  return catalog.brands.map((brand) => ({ slug: brand.slug }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  const record = await getBrand(slug);
  if (!record) return { title: "Brand" };
  return {
    title: record.brand.name,
    description: record.brand.blurb,
    alternates: { canonical: `/brand/${record.brand.slug}` },
  };
}

export default async function BrandPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const record = await getBrand(slug);
  if (!record) notFound();
  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <Breadcrumbs
        items={[{ label: "Home", href: "/" }, { label: "Brands", href: "/brands" }, { label: record.brand.name }]}
      />
      <p className="kicker">{record.brand.country}</p>
      <h1 className="display mt-3 text-5xl">{record.brand.name}</h1>
      <p className="mt-4 max-w-2xl text-lg leading-8">{record.brand.blurb}</p>
      <section className="mt-10">
        <h2 className="display text-3xl">Pieces</h2>
        {record.items.length === 0 ? (
          <p className="mt-3 text-muted-foreground">No piece is attached yet.</p>
        ) : (
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {record.items.map((item) => (
              <ItemCard key={item.slug} item={item} />
            ))}
          </div>
        )}
      </section>
      {record.people.length > 0 ? (
        <section className="mt-10">
          <h2 className="display text-3xl">People</h2>
          <ul className="mt-4 flex flex-wrap gap-3">
            {record.people.map((person) => (
              <li key={person.slug}>
                <Link href={`/person/${person.slug}`} className="border border-border px-3 py-2 text-sm">
                  {person.name}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
