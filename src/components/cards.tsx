import Link from "next/link";
import { CatalogueImage } from "@/components/catalogue-image";
import { VerifiedFlag } from "@/components/verified-flag";
import { formatWhen, initials, lifeDates, roleLabel } from "@/lib/format";
import type { Appearance, Book, Item, Person } from "@/data/types";

export function PersonCard({ person }: { person: Person }) {
  return (
    <Link href={`/person/${person.slug}`} className="group block">
      <CatalogueImage
        slug={person.slug}
        hue={person.hue}
        icon="person"
        alt={person.image?.alt ?? ""}
        label={person.image ? undefined : initials(person.name)}
        src={person.image?.url}
      />
      {person.image ? (
        <p className="mt-1 text-[11px] leading-4 text-muted-foreground">
          {person.image.author} · {person.image.licence}
        </p>
      ) : null}
      <p className="kicker mt-3">{roleLabel(person.role)}</p>
      <h3 className="display mt-1 text-2xl group-hover:text-primary">{person.name}</h3>
      <p className="text-sm text-muted-foreground">
        {person.nationality}
        {lifeDates(person.birthYear, person.deathYear)
          ? ` · ${lifeDates(person.birthYear, person.deathYear)}`
          : ""}
      </p>
    </Link>
  );
}

export function ItemCard({ item }: { item: Item }) {
  return (
    <Link href={`/item/${item.slug}`} className="group block">
      <CatalogueImage
        slug={item.slug}
        hue={item.hue}
        icon={item.category.slug}
        alt={item.image?.alt ?? ""}
        src={item.image?.url}
      />
      {item.image ? (
        <p className="mt-1 text-[11px] leading-4 text-muted-foreground">
          {item.image.author} · {item.image.licence}
        </p>
      ) : null}
      <p className="kicker mt-3">{item.category.name}</p>
      <h3 className="display mt-1 text-2xl group-hover:text-primary">{item.name}</h3>
      <p className="mt-1 text-sm text-muted-foreground">
        {item.brand ? item.brand.name : "House not named"} · {item.people.map((person) => person.name).join(", ") || "Archive"}
      </p>
    </Link>
  );
}

export function BookCard({ book }: { book: Book }) {
  const names = book.recommendations.map((row) => row.person.name);
  return (
    <Link href={`/book/${book.slug}`} className="group panel flex h-full flex-col p-4">
      <CatalogueImage
        slug={book.slug}
        hue={book.hue}
        icon="book"
        alt={book.image?.alt ?? ""}
        src={book.image?.url}
      />
      <p className="kicker mt-3">{book.author}</p>
      <h3 className="display mt-1 text-2xl group-hover:text-primary">{book.title}</h3>
      <p className="mt-2 text-sm text-muted-foreground">
        Recommended by {names.join(", ")}
      </p>
    </Link>
  );
}

export function AppearanceRow({ appearance }: { appearance: Appearance }) {
  return (
    <article className="grid gap-2 border-t border-border py-4 sm:grid-cols-[8rem_1fr]">
      <p className="text-sm text-muted-foreground">
        {formatWhen(appearance.occurredOn, appearance.datePrecision)}
      </p>
      <div>
        <p className="kicker">{appearance.occasionLabel}</p>
        <h3 className="mt-1 text-lg">
          <Link href={`/appearance/${appearance.slug}`} className="hover:text-primary">
            {appearance.title}
          </Link>
        </h3>
        <p className="mt-1 text-sm">
          <Link href={`/person/${appearance.person.slug}`} className="underline-offset-2 hover:underline">
            {appearance.person.name}
          </Link>
          {" · "}
          <Link href={`/item/${appearance.item.slug}`} className="underline-offset-2 hover:underline">
            {appearance.item.name}
          </Link>
        </p>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">{appearance.context}</p>
        <div className="mt-2">
          <VerifiedFlag verified={appearance.verified} />
        </div>
      </div>
    </article>
  );
}
