import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { ItemCard } from "@/components/cards";
import { getCatalog } from "@/data";

export const metadata: Metadata = {
  title: "Pieces",
  description: "Watches, clothes, shoes and accessories in the Worn & Read catalogue.",
  alternates: { canonical: "/pieces" },
};

export default async function PiecesPage() {
  const catalog = await getCatalog();
  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Pieces" }]} />
      <p className="kicker">{catalog.items.length} records</p>
      <h1 className="display mt-3 text-5xl">Pieces</h1>
      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {catalog.items.map((item) => (
          <ItemCard key={item.slug} item={item} />
        ))}
      </div>
    </div>
  );
}
