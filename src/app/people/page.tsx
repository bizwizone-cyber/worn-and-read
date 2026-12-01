import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { PersonCard } from "@/components/cards";
import { getCatalog } from "@/data";

export const metadata: Metadata = {
  title: "People",
  description: "Actors, athletes, musicians and public figures in the Worn & Read catalogue.",
  alternates: { canonical: "/people" },
};

export default async function PeoplePage() {
  const catalog = await getCatalog();
  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "People" }]} />
      <p className="kicker">{catalog.people.length} records</p>
      <h1 className="display mt-3 text-5xl">People</h1>
      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {catalog.people.map((person) => (
          <PersonCard key={person.slug} person={person} />
        ))}
      </div>
    </div>
  );
}
