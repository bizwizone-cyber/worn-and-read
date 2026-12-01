import type { Metadata } from "next";
import Link from "next/link";
import { AdSlot } from "@/components/ad-slot";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { VerifiedFlag } from "@/components/verified-flag";
import { getCatalog } from "@/data";
import { ambassadorSentence } from "@/lib/ambassador";

export const metadata: Metadata = {
  title: "Ambassador",
  description: "Public ambassador, partner, and face-of roles, each with a source.",
  alternates: { canonical: "/ambassadorships" },
};

export default async function AmbassadorshipsPage() {
  const catalog = await getCatalog();
  return (
    <div className="mx-auto max-w-6xl px-4 pb-16">
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Ambassador" }]} />
      <p className="kicker mt-8">Brand ambassador</p>
      <h1 className="display mt-3 max-w-3xl text-5xl sm:text-6xl">Ambassadorships</h1>
      <p className="mt-4 max-w-2xl text-lg leading-8 text-muted-foreground">
        Only roles a house has announced: brand ambassador, partner, or face of a line. Each row names its source.
      </p>
      <ul className="mt-12 divide-y divide-border border-y border-border">
        {catalog.ambassadorships.map((row, index) => (
          <li key={row.slug} className="grid gap-3 py-8 md:grid-cols-[12rem_1fr]">
            <p className="text-sm text-muted-foreground">
              {row.startYear ?? "Year open"}
              {row.endYear ? `–${row.endYear}` : ""}
            </p>
            <div>
              <h2 className="display text-3xl">
                {ambassadorSentence(row.person.name, row.brand.name, row.title)}
              </h2>
              <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">{row.summary}</p>
              <p className="mt-3 text-sm">
                <Link href={`/person/${row.person.slug}`} className="hover:underline">
                  {row.person.name}
                </Link>
                {" · "}
                <Link href={`/brand/${row.brand.slug}`} className="hover:underline">
                  {row.brand.name}
                </Link>
                {row.source ? (
                  <>
                    {" · "}
                    <a href={row.source.url} rel="noreferrer" target="_blank" className="hover:underline">
                      {row.source.name}
                    </a>
                  </>
                ) : null}
              </p>
              <div className="mt-3">
                <VerifiedFlag verified={row.verified} />
              </div>
            </div>
            {index === 1 ? (
              <div className="md:col-span-2">
                <AdSlot placement="infeed" />
              </div>
            ) : null}
          </li>
        ))}
      </ul>
    </div>
  );
}
