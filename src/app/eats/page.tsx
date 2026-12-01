import type { Metadata } from "next";
import Link from "next/link";
import { AdSlot } from "@/components/ad-slot";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { VerifiedFlag } from "@/components/verified-flag";
import { getCatalog } from "@/data";

export const metadata: Metadata = {
  title: "Eats",
  description: "Restaurants, dishes, and products public figures eat or recommend.",
  alternates: { canonical: "/eats" },
};

const kindLabel = { restaurant: "Restaurant", dish: "Dish", product: "Product" } as const;

export default async function EatsPage() {
  const catalog = await getCatalog();
  return (
    <div className="mx-auto max-w-6xl px-4 pb-16">
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Eats" }]} />
      <p className="kicker mt-8">The table</p>
      <h1 className="display mt-3 text-5xl sm:text-6xl">Eats</h1>
      <p className="mt-4 max-w-2xl text-lg leading-8 text-muted-foreground">
        Restaurants, dishes, and products tied to a person, with a source when we have one.
      </p>
      <div className="mt-12 grid gap-10 md:grid-cols-2">
        {catalog.meals.map((meal) => (
          <article key={meal.slug} className="border-t border-border pt-6">
            <p className="kicker">{kindLabel[meal.kind]}</p>
            <h2 className="display mt-2 text-3xl">{meal.name}</h2>
            <p className="mt-3 text-sm leading-6 text-muted-foreground">{meal.summary}</p>
            <p className="mt-3 text-sm">
              <Link href={`/person/${meal.person.slug}`} className="hover:underline">
                {meal.person.name}
              </Link>
              {meal.place ? ` · ${meal.place}` : ""}
              {meal.source ? (
                <>
                  {" · "}
                  <a href={meal.source.url} rel="noreferrer" target="_blank" className="hover:underline">
                    {meal.source.name}
                  </a>
                </>
              ) : null}
            </p>
            <div className="mt-3">
              <VerifiedFlag verified={meal.verified} />
            </div>
          </article>
        ))}
      </div>
      <AdSlot placement="infeed" />
    </div>
  );
}
