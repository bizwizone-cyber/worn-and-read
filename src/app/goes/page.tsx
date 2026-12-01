import type { Metadata } from "next";
import Link from "next/link";
import { AdSlot } from "@/components/ad-slot";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { VerifiedFlag } from "@/components/verified-flag";
import { getCatalog } from "@/data";

export const metadata: Metadata = {
  title: "Goes",
  description: "Places, hotels, and destinations public figures visit.",
  alternates: { canonical: "/goes" },
};

const kindLabel = { place: "Place", hotel: "Hotel", destination: "Destination" } as const;

export default async function GoesPage() {
  const catalog = await getCatalog();
  return (
    <div className="mx-auto max-w-6xl px-4 pb-16">
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Goes" }]} />
      <p className="kicker mt-8">The map</p>
      <h1 className="display mt-3 text-5xl sm:text-6xl">Goes</h1>
      <p className="mt-4 max-w-2xl text-lg leading-8 text-muted-foreground">
        Places, hotels, and destinations. Official visits are marked confirmed. The rest stay unconfirmed.
      </p>
      <ul className="mt-12 divide-y divide-border border-y border-border">
        {catalog.journeys.map((journey) => (
          <li key={journey.slug} className="grid gap-3 py-8 md:grid-cols-[10rem_1fr]">
            <p className="kicker">{kindLabel[journey.kind]}</p>
            <div>
              <h2 className="display text-3xl">{journey.name}</h2>
              <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">{journey.summary}</p>
              <p className="mt-3 text-sm">
                <Link href={`/person/${journey.person.slug}`} className="hover:underline">
                  {journey.person.name}
                </Link>
                {journey.place ? ` · ${journey.place}` : ""}
                {journey.source ? (
                  <>
                    {" · "}
                    <a href={journey.source.url} rel="noreferrer" target="_blank" className="hover:underline">
                      {journey.source.name}
                    </a>
                  </>
                ) : null}
              </p>
              <div className="mt-3">
                <VerifiedFlag verified={journey.verified} />
              </div>
            </div>
          </li>
        ))}
      </ul>
      <AdSlot placement="infeed" />
    </div>
  );
}
