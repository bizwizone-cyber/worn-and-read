import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { BookCard } from "@/components/cards";
import { getCatalog } from "@/data";

export const metadata: Metadata = {
  title: "Books",
  description: "Books recommended by people in the Worn & Read catalogue, with UK buy links.",
  alternates: { canonical: "/books" },
};

export default async function BooksPage() {
  const catalog = await getCatalog();
  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Books" }]} />
      <p className="kicker">{catalog.books.length} books</p>
      <h1 className="display mt-3 text-5xl">Books they recommended</h1>
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {catalog.books.map((book) => (
          <BookCard key={book.slug} book={book} />
        ))}
      </div>
    </div>
  );
}
