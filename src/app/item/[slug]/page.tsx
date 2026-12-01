import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AdSlot } from "@/components/ad-slot";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { BuyBox } from "@/components/buy-box";
import { CatalogueImage, ImageCredit } from "@/components/catalogue-image";
import { ItemCard } from "@/components/cards";
import { JsonLd } from "@/components/json-ld";
import { VerifiedFlag } from "@/components/verified-flag";
import { getCatalog, getItem } from "@/data";
import { formatWhen } from "@/lib/format";
import { absolute, assetUrl, breadcrumbLd } from "@/lib/seo";
import { buildAffiliateHref } from "@/lib/affiliate";

type Params = { slug: string };

export async function generateStaticParams() {
  const catalog = await getCatalog();
  return catalog.items.map((item) => ({ slug: item.slug }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  const item = await getItem(slug);
  if (!item) return { title: "Piece" };
  return {
    title: item.name,
    description: item.summary,
    alternates: { canonical: `/item/${item.slug}` },
    openGraph: { title: item.name, description: item.summary },
  };
}

const retailCopy = {
  retailed: "Sold at retail. Links search the current line, because stock and colourways move.",
  "similar-only": "The original is not what the links sell. Each one is marked similar style or search.",
  archive: "Costume, couture, or a one-off. No buy link.",
} as const;

export default async function ItemPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const item = await getItem(slug);
  if (!item) notFound();
  const catalog = await getCatalog();
  const similar = catalog.items
    .filter((other) => other.category.slug === item.category.slug && other.slug !== item.slug)
    .slice(0, 3);
  const sameBrand = item.brand
    ? catalog.items.filter((other) => other.brand?.slug === item.brand?.slug && other.slug !== item.slug).slice(0, 3)
    : [];

  const offers = item.links.map((link) => {
    const built = buildAffiliateHref(link);
    return {
      "@type": "Offer",
      url: built.href,
      priceCurrency: link.currency,
      ...(link.priceMinor != null ? { price: (link.priceMinor / 100).toFixed(2) } : {}),
      availability: "https://schema.org/InStock",
      seller: { "@type": "Organization", name: link.retailerName },
    };
  });

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <JsonLd
        data={[
          breadcrumbLd([
            { name: "Home", path: "/" },
            { name: "Pieces", path: "/pieces" },
            { name: item.category.name, path: `/category/${item.category.slug}` },
            { name: item.name, path: `/item/${item.slug}` },
          ]),
          {
            "@context": "https://schema.org",
            "@type": "Product",
            name: item.name,
            description: item.description,
            category: item.category.name,
            url: absolute(`/item/${item.slug}`),
            image: item.image ? assetUrl(item.image.url) : undefined,
            brand: item.brand ? { "@type": "Brand", name: item.brand.name } : undefined,
            offers: offers.length === 1 ? offers[0] : offers.length > 1 ? offers : undefined,
          },
        ]}
      />
      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: "Pieces", href: "/pieces" },
          { label: item.category.name, href: `/category/${item.category.slug}` },
          { label: item.name },
        ]}
      />
      <div className="grid gap-10 lg:grid-cols-[1.15fr_0.85fr]">
        <div>
          <CatalogueImage
            slug={item.slug}
            hue={item.hue}
            icon={item.category.slug}
            alt={item.image?.alt ?? `Placeholder drawing for ${item.name}`}
            src={item.image?.url}
            eager
          />
          {item.image ? <ImageCredit image={item.image} /> : null}
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <VerifiedFlag verified={item.verified} />
            <Link href={`/category/${item.category.slug}`} className="text-sm hover:text-primary">
              {item.category.name}
            </Link>
            {item.brand ? (
              <Link href={`/brand/${item.brand.slug}`} className="text-sm hover:text-primary">
                {item.brand.name}
              </Link>
            ) : null}
          </div>
          <h1 className="display mt-4 text-5xl">{item.name}</h1>
          <p className="mt-4 max-w-2xl text-lg leading-8">{item.description}</p>
          <p className="mt-3 text-sm text-muted-foreground">{retailCopy[item.retailStatus]}</p>

          <section className="mt-10">
            <h2 className="display text-3xl">Worn and used</h2>
            <ul className="mt-4 divide-y divide-border border-y border-border">
              {item.appearances.map((appearance) => (
                <li key={appearance.slug} className="py-4">
                  <p className="kicker">{appearance.occasionLabel}</p>
                  <p className="mt-1 text-lg">
                    <Link href={`/person/${appearance.person.slug}`} className="hover:text-primary">
                      {appearance.person.name}
                    </Link>
                    {" · "}
                    <Link href={`/appearance/${appearance.slug}`} className="hover:text-primary">
                      {appearance.title}
                    </Link>
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {formatWhen(appearance.occurredOn, appearance.datePrecision)}
                    {appearance.place ? ` · ${appearance.place}` : ""}
                  </p>
                  <p className="mt-2 text-sm leading-6">{appearance.context}</p>
                  {appearance.source ? (
                    <p className="mt-2 text-sm">
                      <a href={appearance.source.url} rel="noopener noreferrer" target="_blank" className="underline-offset-2 hover:underline">
                        {appearance.source.name}
                      </a>
                    </p>
                  ) : null}
                  {appearance.sourceNote ? (
                    <p className="mt-1 text-sm text-muted-foreground">{appearance.sourceNote}</p>
                  ) : null}
                </li>
              ))}
            </ul>
          </section>

          {item.people.length > 0 ? (
            <section className="mt-10">
              <h2 className="display text-3xl">People</h2>
              <ul className="mt-3 flex flex-wrap gap-3">
                {item.people.map((person) => (
                  <li key={person.slug}>
                    <Link href={`/person/${person.slug}`} className="border border-border px-3 py-2 text-sm hover:bg-card">
                      {person.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
        </div>
        <BuyBox links={item.links} />
      </div>
      <AdSlot placement="inarticle" />

      {sameBrand.length > 0 ? (
        <section className="mt-14">
          <h2 className="display text-3xl">More from {item.brand?.name}</h2>
          <div className="mt-6 grid gap-6 sm:grid-cols-3">
            {sameBrand.map((other) => (
              <ItemCard key={other.slug} item={other} />
            ))}
          </div>
        </section>
      ) : null}
      {similar.length > 0 ? (
        <section className="mt-14">
          <h2 className="display text-3xl">Similar pieces</h2>
          <div className="mt-6 grid gap-6 sm:grid-cols-3">
            {similar.map((other) => (
              <ItemCard key={other.slug} item={other} />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
