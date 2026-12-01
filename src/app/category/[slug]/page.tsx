import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { ItemCard } from "@/components/cards";
import { getCatalog, getCategory } from "@/data";

type Params = { slug: string };

export async function generateStaticParams() {
  const catalog = await getCatalog();
  return catalog.categories.map((category) => ({ slug: category.slug }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  const record = await getCategory(slug);
  if (!record) return { title: "Category" };
  return {
    title: record.category.name,
    description: record.category.blurb,
    alternates: { canonical: `/category/${record.category.slug}` },
  };
}

export default async function CategoryPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const record = await getCategory(slug);
  if (!record) notFound();
  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: "Pieces", href: "/pieces" },
          { label: record.category.name },
        ]}
      />
      <h1 className="display text-5xl">{record.category.name}</h1>
      <p className="mt-4 max-w-2xl text-muted-foreground">{record.category.blurb}</p>
      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {record.items.map((item) => (
          <ItemCard key={item.slug} item={item} />
        ))}
      </div>
    </div>
  );
}
