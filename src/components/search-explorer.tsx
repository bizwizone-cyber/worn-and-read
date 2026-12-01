"use client";

import Link from "next/link";
import { useMemo, type ReactNode } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { site } from "@/config/site";
import { filterRecords, type SearchFacets, type SearchRecord } from "@/data/search";

const typeLabels: Record<string, string> = {
  all: "Everything",
  person: "People",
  item: "Pieces",
  book: "Books",
  brand: "Brands",
  appearance: "Appearances",
  ambassadorship: "Ambassador",
  meal: "Eats",
  journey: "Goes",
};

export function SearchExplorer({
  records,
  facets,
}: {
  records: SearchRecord[];
  facets: SearchFacets;
}) {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const q = params.get("q") ?? "";
  const type = params.get("type") ?? "all";
  const person = params.get("person") ?? "";
  const brand = params.get("brand") ?? "";
  const category = params.get("category") ?? "";
  const occasion = params.get("occasion") ?? "";

  const results = useMemo(
    () =>
      filterRecords(records, {
        q,
        type,
        person: person || undefined,
        brand: brand || undefined,
        category: category || undefined,
        occasion: occasion || undefined,
      }),
    [records, q, type, person, brand, category, occasion],
  );

  function update(next: Record<string, string>) {
    const merged = { q, type, person, brand, category, occasion, ...next };
    const search = new URLSearchParams();
    for (const [key, value] of Object.entries(merged)) {
      if (value && value !== "all") search.set(key, value);
    }
    const query = search.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
  }

  const active = Boolean(q || person || brand || category || occasion || (type && type !== "all"));

  return (
    <div>
      <form
        action={`${site.basePath}/search/`}
        method="get"
        className="grid gap-3"
        onSubmit={(event) => {
          event.preventDefault();
          const data = new FormData(event.currentTarget);
          update({
            q: String(data.get("q") ?? ""),
            type: String(data.get("type") ?? "all"),
            person: String(data.get("person") ?? ""),
            brand: String(data.get("brand") ?? ""),
            category: String(data.get("category") ?? ""),
            occasion: String(data.get("occasion") ?? ""),
          });
        }}
      >
        <label className="block" htmlFor="q">
          <span className="kicker">Search</span>
          <Input
            id="q"
            name="q"
            value={q}
            placeholder="A person, a watch, a book, a brand"
            className="mt-2 h-12 bg-card px-3 text-base"
            onChange={(event) => update({ q: event.target.value })}
          />
        </label>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <Select name="type" label="Record" value={type} onChange={(value) => update({ type: value })}>
            {Object.entries(typeLabels).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </Select>
          <Select name="person" label="Person" value={person} onChange={(value) => update({ person: value })}>
            <option value="">Any person</option>
            {facets.people.map((item) => (
              <option key={item.slug} value={item.slug}>
                {item.name}
              </option>
            ))}
          </Select>
          <Select name="brand" label="Brand" value={brand} onChange={(value) => update({ brand: value })}>
            <option value="">Any brand</option>
            {facets.brands.map((item) => (
              <option key={item.slug} value={item.slug}>
                {item.name}
              </option>
            ))}
          </Select>
          <Select
            name="category"
            label="Category"
            value={category}
            onChange={(value) => update({ category: value })}
          >
            <option value="">Any category</option>
            {facets.categories.map((item) => (
              <option key={item.slug} value={item.slug}>
                {item.name}
              </option>
            ))}
          </Select>
          <Select
            name="occasion"
            label="Occasion"
            value={occasion}
            onChange={(value) => update({ occasion: value })}
          >
            <option value="">Any occasion</option>
            {facets.occasions.map((item) => (
              <option key={item.slug} value={item.slug}>
                {item.label}
              </option>
            ))}
          </Select>
        </div>
        <div className="flex items-center gap-3">
          <Button type="submit" variant="secondary">
            Apply
          </Button>
          {active ? (
            <button type="button" className="text-sm underline-offset-2 hover:underline" onClick={() => update({ q: "", type: "all", person: "", brand: "", category: "", occasion: "" })}>
              Clear
            </button>
          ) : null}
        </div>
      </form>
      <p className="mt-6 text-sm text-muted-foreground" aria-live="polite">
        {results.length} {results.length === 1 ? "result" : "results"}
      </p>
      {results.length === 0 ? (
        <div className="panel mt-4 p-6">
          <h2 className="display text-3xl">Nothing under that combination</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Try a single name, or clear the filters. The people, pieces and books indexes are still there.
          </p>
        </div>
      ) : (
        <ul className="mt-4 divide-y divide-border border-y border-border">
          {results.map((record) => (
            <li key={record.id}>
              <Link href={record.href} className="grid gap-1 py-4 hover:text-primary sm:grid-cols-[9rem_1fr]">
                <span className="kicker">{typeLabels[record.type] ?? record.type}</span>
                <span>
                  <span className="block text-lg">{record.title}</span>
                  <span className="mt-1 block text-sm text-muted-foreground">
                    {record.kicker}. {record.detail}
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
      <noscript>
        <p className="mt-4 text-sm">
          Filters update with JavaScript. Without it, use the people, pieces, books and brands indexes.
        </p>
      </noscript>
    </div>
  );
}

function Select({
  name,
  label,
  value,
  onChange,
  children,
}: {
  name: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  children: ReactNode;
}) {
  return (
    <label className="block text-sm">
      <span className="kicker">{label}</span>
      <select
        name={name}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="mt-2 h-10 w-full rounded-md border border-input bg-card px-2"
      >
        {children}
      </select>
    </label>
  );
}
