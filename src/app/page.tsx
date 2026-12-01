import Link from "next/link";
import { AdSlot } from "@/components/ad-slot";
import { CatalogueImage } from "@/components/catalogue-image";
import { BookCard, PersonCard } from "@/components/cards";
import { JsonLd } from "@/components/json-ld";
import { getCatalog } from "@/data";
import { site } from "@/config/site";
import { ambassadorSentence } from "@/lib/ambassador";
import { absolute } from "@/lib/seo";

export default async function HomePage() {
  const catalog = await getCatalog();
  const featuredPeople = catalog.people.filter((person) => person.featured);
  const lead = featuredPeople[0] ?? catalog.people[0];
  const rest = featuredPeople.filter((person) => person.slug !== lead?.slug);
  const trending = catalog.appearances
    .slice()
    .sort((a, b) => (b.occurredOn ?? "").localeCompare(a.occurredOn ?? ""))
    .slice(0, 8);
  const ambassador = catalog.ambassadorships.find((row) => row.verified) ?? catalog.ambassadorships[0];
  const journey = catalog.journeys.find((row) => row.verified) ?? catalog.journeys[0];

  return (
    <div className="mx-auto max-w-6xl px-4 pb-16">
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

      <section className="grid gap-10 border-b border-border pb-12 lg:grid-cols-[minmax(0,1fr)_300px] lg:gap-16">
        <div>
          <p className="kicker">The record</p>
          <h1 className="display mt-4 max-w-3xl text-5xl sm:text-6xl lg:text-7xl">
            Clothes, brands, books, tables, and the places they actually go.
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-8 text-muted-foreground">
            A magazine of public figures. Film wardrobe and the red carpet sit beside the brands they
            represent, the books they pass on, what they eat, and where they travel. Unconfirmed rows stay marked.
          </p>
          {lead ? (
            <Link href={`/person/${lead.slug}`} className="mt-10 grid gap-4 sm:grid-cols-[16rem_1fr] sm:items-end">
              <CatalogueImage
                slug={lead.slug}
                hue={lead.hue}
                icon="person"
                alt={lead.image?.alt ?? lead.name}
                src={lead.image?.url}
                eager
              />
              <div>
                <p className="kicker">Cover</p>
                <h2 className="display mt-3 text-4xl">{lead.name}</h2>
                <p className="mt-3 max-w-md text-sm leading-6 text-muted-foreground">{lead.bio}</p>
              </div>
            </Link>
          ) : null}
        </div>
        <div className="hidden lg:block">
          <div className="sticky top-6">
            <AdSlot placement="sidebar" />
          </div>
        </div>
      </section>

      <section className="py-12">
        <div className="flex items-end justify-between gap-4">
          <h2 className="display text-4xl">People</h2>
          <Link href="/people" className="text-sm hover:underline">
            All people
          </Link>
        </div>
        <div className="mt-8 grid gap-10 sm:grid-cols-2 lg:grid-cols-3">
          {rest.map((person) => (
            <PersonCard key={person.slug} person={person} />
          ))}
        </div>
      </section>

      <AdSlot placement="infeed" />

      <section className="border-t border-border py-12">
        <div className="flex items-end justify-between gap-4">
          <h2 className="display text-4xl">Trending</h2>
          <Link href="/pieces" className="text-sm hover:underline">
            Wears
          </Link>
        </div>
        <div className="rail mt-8">
          {trending.map((appearance) => (
            <Link key={appearance.slug} href={`/appearance/${appearance.slug}`} className="block border-t border-border pt-4">
              <p className="kicker">{appearance.occasionLabel}</p>
              <h3 className="display mt-2 text-2xl">{appearance.item.name}</h3>
              <p className="mt-2 text-sm text-muted-foreground">
                {appearance.person.name}
                {appearance.place ? ` · ${appearance.place}` : ""}
              </p>
            </Link>
          ))}
        </div>
      </section>

      <section className="grid gap-12 border-t border-border py-12 lg:grid-cols-3">
        <div>
          <p className="kicker">Ambassador</p>
          {ambassador ? (
            <>
              <h2 className="display mt-3 text-3xl">
                <Link href="/ambassadorships" className="hover:underline">
                  {ambassadorSentence(ambassador.person.name, ambassador.brand.name, ambassador.title)}
                </Link>
              </h2>
              <p className="mt-3 text-sm leading-6 text-muted-foreground">{ambassador.summary}</p>
            </>
          ) : (
            <p className="mt-3 text-sm text-muted-foreground">No public role is on the record yet.</p>
          )}
        </div>
        <div>
          <p className="kicker">Reads</p>
          <div className="mt-4">
            {catalog.books.find((book) => book.featured) ? (
              <BookCard book={catalog.books.find((book) => book.featured)!} />
            ) : null}
          </div>
        </div>
        <div>
          <p className="kicker">Goes</p>
          {journey ? (
            <>
              <h2 className="display mt-3 text-3xl">
                <Link href="/goes" className="hover:underline">
                  {journey.name}
                </Link>
              </h2>
              <p className="mt-3 text-sm leading-6 text-muted-foreground">
                {journey.person.name}
                {journey.place ? ` · ${journey.place}` : ""}. {journey.summary}
              </p>
            </>
          ) : null}
        </div>
      </section>
    </div>
  );
}
