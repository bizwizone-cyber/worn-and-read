import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AdSlot } from "@/components/ad-slot";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { CatalogueImage, ImageCredit } from "@/components/catalogue-image";
import { BookCard, PersonCard } from "@/components/cards";
import { JsonLd } from "@/components/json-ld";
import { VerifiedFlag } from "@/components/verified-flag";
import { getCatalog, getPerson } from "@/data";
import { formatWhen, initials, lifeDates, roleLabel } from "@/lib/format";
import { ambassadorSentence } from "@/lib/ambassador";
import { absolute, assetUrl, breadcrumbLd } from "@/lib/seo";

type Params = { slug: string };

export async function generateStaticParams() {
  const catalog = await getCatalog();
  return catalog.people.map((person) => ({ slug: person.slug }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  const person = await getPerson(slug);
  if (!person) return { title: "Person" };
  return {
    title: person.name,
    description: person.bio,
    alternates: { canonical: `/person/${person.slug}` },
    openGraph: { title: person.name, description: person.bio },
  };
}

export default async function PersonPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const person = await getPerson(slug);
  if (!person) notFound();
  const catalog = await getCatalog();
  const groups = catalog.occasions
    .map((occasion) => ({
      occasion,
      rows: person.appearances.filter((appearance) => appearance.occasion === occasion.slug),
    }))
    .filter((group) => group.rows.length > 0);
  const books = person.recommendations
    .map((row) => catalog.books.find((book) => book.slug === row.book.slug))
    .filter((book) => book != null);
  const relatedPeople = person.related
    .map((row) => catalog.people.find((entry) => entry.slug === row.person.slug))
    .filter((entry) => entry != null);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <JsonLd
        data={[
          breadcrumbLd([
            { name: "Home", path: "/" },
            { name: "People", path: "/people" },
            { name: person.name, path: `/person/${person.slug}` },
          ]),
          {
            "@context": "https://schema.org",
            "@type": "Person",
            name: person.name,
            description: person.bio,
            jobTitle: roleLabel(person.role),
            nationality: person.nationality,
            url: absolute(`/person/${person.slug}`),
            image: person.image ? assetUrl(person.image.url) : undefined,
          },
        ]}
      />
      <Breadcrumbs
        items={[{ label: "Home", href: "/" }, { label: "People", href: "/people" }, { label: person.name }]}
      />
      <div className="grid gap-8 md:grid-cols-[16rem_1fr]">
        <div>
          <CatalogueImage
            slug={person.slug}
            hue={person.hue}
            icon="person"
            label={person.image ? undefined : initials(person.name)}
            alt={person.image?.alt ?? `Placeholder portrait of ${person.name}`}
            src={person.image?.url}
            eager
          />
          {person.image ? <ImageCredit image={person.image} /> : null}
        </div>
        <div>
          <p className="kicker">{roleLabel(person.role)} · {person.nationality}</p>
          <h1 className="display mt-3 text-5xl sm:text-6xl">{person.name}</h1>
          <p className="mt-2 text-muted-foreground">{lifeDates(person.birthYear, person.deathYear)}</p>
          <p className="mt-5 max-w-2xl text-lg leading-8">{person.bio}</p>
        </div>
      </div>

      <nav className="mt-10 flex gap-5 overflow-x-auto border-y border-border py-3 text-sm" aria-label="On this page">
        <a href="#wears">Wears</a>
        <a href="#ambassador">Ambassador For</a>
        <a href="#reads">Reads</a>
        <a href="#eats">Eats</a>
        <a href="#goes">Goes</a>
      </nav>

      <section id="wears" className="mt-12 scroll-mt-8">
        <h2 className="display text-4xl">Wears</h2>
        {groups.length === 0 ? (
          <p className="mt-4 text-muted-foreground">No clothes or objects on this record yet. The reading list may be the point.</p>
        ) : (
          groups.map((group) => (
            <div key={group.occasion.slug} className="mt-8">
              <h3 className="kicker">{group.occasion.label}</h3>
              <ul className="mt-3 divide-y divide-border border-y border-border">
                {group.rows.map((appearance) => (
                  <li key={appearance.slug} className="grid gap-2 py-4 sm:grid-cols-[10rem_1fr]">
                    <p className="text-sm text-muted-foreground">
                      {formatWhen(appearance.occurredOn, appearance.datePrecision)}
                    </p>
                    <div>
                      <p className="text-lg">
                        <Link href={`/item/${appearance.item.slug}`} className="hover:text-primary">
                          {appearance.item.name}
                        </Link>
                      </p>
                      <p className="text-sm">
                        <Link href={`/appearance/${appearance.slug}`} className="hover:text-primary">
                          {appearance.title}
                        </Link>
                        {appearance.brand ? (
                          <>
                            {" · "}
                            <Link href={`/brand/${appearance.brand.slug}`} className="hover:text-primary">
                              {appearance.brand.name}
                            </Link>
                          </>
                        ) : null}
                        {appearance.place ? ` · ${appearance.place}` : ""}
                      </p>
                      <p className="mt-2 text-sm leading-6 text-muted-foreground">{appearance.context}</p>
                      <div className="mt-2">
                        <VerifiedFlag verified={appearance.verified} />
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          ))
        )}
      </section>

      <AdSlot placement="inarticle" />

      <section id="ambassador" className="mt-12 scroll-mt-8">
        <h2 className="display text-4xl">Ambassador For</h2>
        {person.ambassadorships.length === 0 ? (
          <p className="mt-4 text-muted-foreground">No public ambassador or partner role is on this record.</p>
        ) : (
          <ul className="mt-6 divide-y divide-border border-y border-border">
            {person.ambassadorships.map((row) => (
              <li key={row.slug} className="py-5">
                <h3 className="text-xl">{ambassadorSentence(person.name, row.brand.name, row.title)}</h3>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">{row.summary}</p>
                <p className="mt-2 text-sm">
                  <Link href={`/brand/${row.brand.slug}`} className="hover:underline">
                    {row.brand.name}
                  </Link>
                  {row.startYear ? ` · ${row.startYear}${row.endYear ? `–${row.endYear}` : ""}` : ""}
                  {row.source ? (
                    <>
                      {" · "}
                      <a href={row.source.url} rel="noreferrer" target="_blank" className="hover:underline">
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
        )}
      </section>

      <section id="reads" className="mt-12 scroll-mt-8">
        <h2 className="display text-4xl">Reads</h2>
        {books.length === 0 ? (
          <p className="mt-4 text-muted-foreground">No recommendation is recorded here.</p>
        ) : (
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {books.map((book) => (
              <BookCard key={book.slug} book={book} />
            ))}
          </div>
        )}
        {person.recommendations.length > 0 ? (
          <ul className="mt-6 space-y-4">
            {person.recommendations.map((row) => (
              <li key={row.book.slug} className="border-t border-border pt-4">
                <p className="text-sm leading-6">{row.context}</p>
                {row.quote ? <blockquote className="mt-2 border-l-2 border-primary pl-3">{row.quote}</blockquote> : null}
                <p className="mt-1 text-sm text-muted-foreground">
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
              </li>
            ))}
          </ul>
        ) : null}
      </section>

      <section id="eats" className="mt-12 scroll-mt-8">
        <h2 className="display text-4xl">Eats</h2>
        {person.meals.length === 0 ? (
          <p className="mt-4 text-muted-foreground">Nothing on the table is recorded here yet.</p>
        ) : (
          <ul className="mt-6 divide-y divide-border border-y border-border">
            {person.meals.map((meal) => (
              <li key={meal.slug} className="py-5">
                <p className="kicker">{meal.kind}</p>
                <h3 className="mt-1 text-xl">
                  <Link href="/eats" className="hover:underline">
                    {meal.name}
                  </Link>
                </h3>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">{meal.summary}</p>
                <div className="mt-2">
                  <VerifiedFlag verified={meal.verified} />
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section id="goes" className="mt-12 scroll-mt-8">
        <h2 className="display text-4xl">Goes</h2>
        {person.journeys.length === 0 ? (
          <p className="mt-4 text-muted-foreground">No destination is recorded here yet.</p>
        ) : (
          <ul className="mt-6 divide-y divide-border border-y border-border">
            {person.journeys.map((journey) => (
              <li key={journey.slug} className="py-5">
                <p className="kicker">{journey.kind}</p>
                <h3 className="mt-1 text-xl">
                  <Link href="/goes" className="hover:underline">
                    {journey.name}
                  </Link>
                </h3>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                  {journey.place ? `${journey.place}. ` : ""}
                  {journey.summary}
                </p>
                <div className="mt-2">
                  <VerifiedFlag verified={journey.verified} />
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      {relatedPeople.length > 0 ? (
        <section className="mt-12">
          <h2 className="display text-4xl">Related people</h2>
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {relatedPeople.map((related) => (
              <div key={related.slug}>
                <PersonCard person={related} />
                <p className="mt-2 text-sm text-muted-foreground">
                  {person.related.find((row) => row.person.slug === related.slug)?.reason}
                </p>
              </div>
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
