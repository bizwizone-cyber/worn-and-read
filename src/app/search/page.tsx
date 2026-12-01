import { Suspense } from "react";
import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { SearchExplorer } from "@/components/search-explorer";
import { getCatalog } from "@/data";
import { buildSearchIndex } from "@/data/search";

export const metadata: Metadata = {
  title: "Search",
  description: "Search the UK catalogue by person, piece, brand, category or occasion.",
  alternates: { canonical: "/search" },
};

export default async function SearchPage() {
  const catalog = await getCatalog();
  const { records, facets } = buildSearchIndex(catalog);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Search" }]} />
      <p className="kicker">Find a record</p>
      <h1 className="display mt-3 text-5xl">Search</h1>
      <p className="mt-4 max-w-2xl text-muted-foreground">
        People, pieces, brands, books and the occasions that connect them. Filters cover person, brand, category and where it was worn.
      </p>
      <div className="mt-8">
        <Suspense fallback={<p>Opening the catalogue…</p>}>
          <SearchExplorer records={records} facets={facets} />
        </Suspense>
      </div>
    </div>
  );
}
