import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { BuyBox } from "@/components/buy-box";
import { CatalogueImage } from "@/components/catalogue-image";
import { BookCard } from "@/components/cards";
import { JsonLd } from "@/components/json-ld";
import { VerifiedFlag } from "@/components/verified-flag";
import { getBook, getCatalog } from "@/data";
import { formatWhen } from "@/lib/format";
import { absolute, breadcrumbLd } from "@/lib/seo";
import { buildAffiliateHref } from "@/lib/affiliate";

type Params = { slug: string };

export async function generateStaticParams() {
  const catalog = await getCatalog();
  return catalog.books.map((book) => ({ slug: book.slug }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  const book = await getBook(slug);
  if (!book) return { title: "Book" };
  return {
    title: book.title,
    description: `${book.title} by ${book.author}. ${book.summary}`,
    alternates: { canonical: `/book/${book.slug}` },
    openGraph: { title: book.title, description: book.summary },
  };
}

export default async function BookPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const book = await getBook(slug);
  if (!book) notFound();
  const catalog = await getCatalog();
  const others = catalog.books.filter((other) => other.slug !== book.slug).slice(0, 3);
  const offers = book.links.map((link) => {
    const built = buildAffiliateHref(link);
    return {
      "@type": "Offer",
      url: built.href,
      priceCurrency: link.currency,
      ...(link.priceMinor != null ? { price: (link.priceMinor / 100).toFixed(2) } : {}),
      seller: { "@type": "Organization", name: link.retailerName },
    };
  });

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <JsonLd
        data={[
          breadcrumbLd([
            { name: "Home", path: "/" },
            { name: "Books", path: "/books" },
            { name: book.title, path: `/book/${book.slug}` },
          ]),
          {
            "@context": "https://schema.org",
            "@type": "Book",
            name: book.title,
            author: { "@type": "Person", name: book.author },
            description: book.summary,
            datePublished: book.year ? String(book.year) : undefined,
            url: absolute(`/book/${book.slug}`),
            offers,
          },
        ]}
      />
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Books", href: "/books" }, { label: book.title }]} />
      <div className="grid gap-10 lg:grid-cols-[1fr_0.8fr]">
        <div>
          <CatalogueImage
            slug={book.slug}
            hue={book.hue}
            icon="book"
            alt={book.image?.alt ?? `Placeholder for ${book.title}`}
            src={book.image?.url}
            eager
          />
          <p className="kicker mt-4">{book.author}{book.year ? ` · ${book.year}` : ""}</p>
          <h1 className="display mt-3 text-5xl">{book.title}</h1>
          <p className="mt-4 max-w-2xl text-lg leading-8">{book.summary}</p>
          <section className="mt-8">
            <h2 className="display text-3xl">Who recommended it</h2>
            <ul className="mt-4 space-y-5">
              {book.recommendations.map((row) => (
                <li key={row.person.slug} className="border-t border-border pt-4">
                  <p className="text-lg">
                    <Link href={`/person/${row.person.slug}`} className="hover:text-primary">
                      {row.person.name}
                    </Link>
                  </p>
                  <p className="mt-2 text-sm leading-6">{row.context}</p>
                  {row.quote ? <blockquote className="mt-2 border-l-2 border-primary pl-3">{row.quote}</blockquote> : null}
                  <p className="mt-2 text-sm text-muted-foreground">
                    {formatWhen(row.recommendedOn, row.datePrecision)}
                    {row.source ? (
                      <>
                        {" · "}
                        <a href={row.source.url} rel="noopener noreferrer" target="_blank" className="underline-offset-2 hover:underline">
                          {row.source.name}
                        </a>
                      </>
                    ) : null}
                  </p>
                  <div className="mt-2">
                    <VerifiedFlag verified={row.verified} />
                  </div>
                </li>
              ))}
            </ul>
          </section>
        </div>
        <BuyBox links={book.links} />
      </div>
      <section className="mt-14">
        <h2 className="display text-3xl">Other books</h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          {others.map((other) => (
            <BookCard key={other.slug} book={other} />
          ))}
        </div>
      </section>
    </div>
  );
}
