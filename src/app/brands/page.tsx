import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { getCatalog } from "@/data";

export const metadata: Metadata = {
  title: "Brands",
  description: "Houses, makers and kit partners in the Worn & Read catalogue.",
  alternates: { canonical: "/brands" },
};

export default async function BrandsPage() {
  const catalog = await getCatalog();
  const brands = catalog.brands.slice().sort((a, b) => a.name.localeCompare(b.name, "en-GB"));
  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Brands" }]} />
      <h1 className="display text-5xl">Brands</h1>
      <ul className="mt-8 divide-y divide-border border-y border-border">
        {brands.map((brand) => (
          <li key={brand.slug} className="py-4">
            <Link href={`/brand/${brand.slug}`} className="text-xl hover:text-primary">
              {brand.name}
            </Link>
            <p className="text-sm text-muted-foreground">{brand.country}. {brand.blurb}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
