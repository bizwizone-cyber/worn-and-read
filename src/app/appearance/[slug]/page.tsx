import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { JsonLd } from "@/components/json-ld";
import { VerifiedFlag } from "@/components/verified-flag";
import { getAppearance, getCatalog } from "@/data";
import { formatWhen } from "@/lib/format";
import { breadcrumbLd } from "@/lib/seo";

type Params = { slug: string };

export async function generateStaticParams() {
  const catalog = await getCatalog();
  return catalog.appearances.map((appearance) => ({ slug: appearance.slug }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  const record = await getAppearance(slug);
  if (!record) return { title: "Appearance" };
  const title = `${record.appearance.person.name} · ${record.appearance.title}`;
  return {
    title,
    description: record.appearance.context,
    alternates: { canonical: `/appearance/${record.appearance.slug}` },
  };
}

export default async function AppearancePage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const record = await getAppearance(slug);
  if (!record) notFound();
  const { appearance, related } = record;

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <JsonLd
        data={breadcrumbLd([
          { name: "Home", path: "/" },
          { name: appearance.person.name, path: `/person/${appearance.person.slug}` },
          { name: appearance.title, path: `/appearance/${appearance.slug}` },
        ])}
      />
      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: appearance.person.name, href: `/person/${appearance.person.slug}` },
          { label: appearance.title },
        ]}
      />
      <p className="kicker">{appearance.occasionLabel}</p>
      <h1 className="display mt-3 text-5xl">{appearance.title}</h1>
      <p className="mt-3 text-muted-foreground">
        {formatWhen(appearance.occurredOn, appearance.datePrecision)}
        {appearance.place ? ` · ${appearance.place}` : ""}
      </p>
      <div className="mt-4">
        <VerifiedFlag verified={appearance.verified} />
      </div>
      <p className="mt-6 text-lg leading-8">{appearance.context}</p>
      <ul className="mt-8 space-y-2 text-sm">
        <li>
          Person: <Link href={`/person/${appearance.person.slug}`} className="hover:text-primary">{appearance.person.name}</Link>
        </li>
        <li>
          Piece: <Link href={`/item/${appearance.item.slug}`} className="hover:text-primary">{appearance.item.name}</Link>
        </li>
        {appearance.brand ? (
          <li>
            Brand: <Link href={`/brand/${appearance.brand.slug}`} className="hover:text-primary">{appearance.brand.name}</Link>
          </li>
        ) : null}
        <li>
          Category: <Link href={`/category/${appearance.category.slug}`} className="hover:text-primary">{appearance.category.name}</Link>
        </li>
      </ul>
      {appearance.source ? (
        <p className="mt-6 text-sm">
          Source:{" "}
          <a href={appearance.source.url} rel="noopener noreferrer" target="_blank" className="underline-offset-2 hover:underline">
            {appearance.source.name}
          </a>
        </p>
      ) : null}
      {appearance.sourceNote ? <p className="mt-2 text-sm text-muted-foreground">{appearance.sourceNote}</p> : null}
      {related.length > 0 ? (
        <section className="mt-10">
          <h2 className="display text-3xl">Other {appearance.occasionLabel.toLowerCase()} records</h2>
          <ul className="mt-4 space-y-3">
            {related.map((other) => (
              <li key={other.slug}>
                <Link href={`/appearance/${other.slug}`} className="hover:text-primary">
                  {other.person.name} · {other.title}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
