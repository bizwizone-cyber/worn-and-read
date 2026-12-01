import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { CatalogueImage, ImageCredit } from "@/components/catalogue-image";
import { BookCard, PersonCard } from "@/components/cards";
import { JsonLd } from "@/components/json-ld";
import { VerifiedFlag } from "@/components/verified-flag";
import { getCatalog, getPerson } from "@/data";
import { formatWhen, initials, lifeDates, roleLabel } from "@/lib/format";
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

      <section className="mt-12">
        <h2 className="display text-4xl">What they wore</h2>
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

      <section className="mt-12">
        <h2 className="display text-4xl">Books</h2>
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
