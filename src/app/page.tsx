import Link from "next/link";
import { AppearanceRow, BookCard, ItemCard, PersonCard } from "@/components/cards";
import { JsonLd } from "@/components/json-ld";
import { getCatalog } from "@/data";
import { site } from "@/config/site";
import { absolute } from "@/lib/seo";

export default async function HomePage() {
  const catalog = await getCatalog();
  const featuredPeople = catalog.people.filter((person) => person.featured);
  const featuredItems = catalog.items.filter((item) => item.featured);
  const featuredBooks = catalog.books.filter((book) => book.featured);
  const recent = catalog.appearances
    .slice()
    .sort((a, b) => (b.occurredOn ?? "").localeCompare(a.occurredOn ?? ""))
    .slice(0, 6);
  const lead = featuredItems[0];

  return (
    <div>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebSite",
          name: site.name,
          url: site.url,
          description: site.description,
          inLanguage: "en-GB",
          potentialAction: {
            "@type": "SearchAction",
            target: `${absolute("/search")}?q={search_term_string}`,
            "query-input": "required name=search_term_string",
          },
        }}
      />
      <section className="mx-auto grid max-w-6xl gap-10 px-4 py-12 lg:grid-cols-[1.3fr_0.7fr] lg:py-16">
        <div>
          <p className="kicker">Catalogue · United Kingdom</p>
          <h1 className="display mt-4 max-w-3xl text-5xl sm:text-6xl lg:text-7xl">
            What they wore, and what they told you to read.
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-8 text-muted-foreground">
            Watches, clothes, shoes and books, tied to the film, the court, the stage or the carpet.
            Affiliate links are labelled. Anything we have not confirmed is marked.
          </p>
          <div className="mt-8 flex flex-wrap gap-3 text-sm">
            <Link href="/pieces" className="bg-primary px-4 py-3 text-primary-foreground">
              Browse pieces
            </Link>
            <Link href="/people" className="border border-border px-4 py-3">
              Browse people
            </Link>
            <Link href="/books" className="border border-border px-4 py-3">
              Browse books
            </Link>
          </div>
          <p className="mt-8 text-sm text-muted-foreground">
            {catalog.people.length} people · {catalog.items.length} pieces · {catalog.books.length} books
          </p>
        </div>
        {lead ? (
          <Link href={`/item/${lead.slug}`} className="panel block p-5">
            <p className="kicker">On the record</p>
            <p className="display mt-6 text-5xl">{lead.appearances[0] ? lead.appearances[0].occurredOn?.slice(0, 4) ?? "—" : "—"}</p>
            <h2 className="display mt-4 text-3xl">{lead.name}</h2>
            <p className="mt-3 text-sm leading-6 text-muted-foreground">{lead.summary}</p>
            <p className="mt-6 text-sm">Open the piece</p>
          </Link>
        ) : null}
      </section>

      <section className="mx-auto max-w-6xl px-4 py-8">
        <div className="flex items-end justify-between gap-4">
          <h2 className="display text-4xl">01 People</h2>
          <Link href="/people" className="text-sm hover:text-primary">
            All people
          </Link>
        </div>
        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {featuredPeople.map((person) => (
            <PersonCard key={person.slug} person={person} />
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-8">
        <div className="flex items-end justify-between gap-4">
          <h2 className="display text-4xl">02 Pieces</h2>
          <Link href="/pieces" className="text-sm hover:text-primary">
            All pieces
          </Link>
        </div>
        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {featuredItems.map((item) => (
            <ItemCard key={item.slug} item={item} />
          ))}
        </div>
        <div className="mt-8 flex flex-wrap gap-2">
          {catalog.categories.map((category) => (
            <Link
              key={category.slug}
              href={`/category/${category.slug}`}
              className="border border-border px-3 py-2 text-sm hover:bg-card"
            >
              {category.name}
            </Link>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-8">
        <h2 className="display text-4xl">03 Recent appearances</h2>
        <div className="mt-4">
          {recent.map((appearance) => (
            <AppearanceRow key={appearance.slug} appearance={appearance} />
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-8">
        <div className="flex items-end justify-between gap-4">
          <h2 className="display text-4xl">04 Books</h2>
          <Link href="/books" className="text-sm hover:text-primary">
            All books
          </Link>
        </div>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {featuredBooks.map((book) => (
            <BookCard key={book.slug} book={book} />
          ))}
        </div>
      </section>
    </div>
  );
}
