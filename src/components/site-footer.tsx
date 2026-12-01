import Link from "next/link";
import { disclosure } from "@/config/affiliates";

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t border-border">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 md:grid-cols-4">
        <div className="md:col-span-2">
          <p className="display text-2xl">Worn &amp; Read</p>
          <p className="mt-3 max-w-md text-sm leading-6 text-muted-foreground">{disclosure.amazon}</p>
          <p className="mt-3 max-w-md text-sm leading-6 text-muted-foreground">{disclosure.general}</p>
        </div>
        <div>
          <p className="kicker">Catalogue</p>
          <ul className="mt-3 space-y-2 text-sm">
            <li><Link href="/people">People</Link></li>
            <li><Link href="/pieces">Wears</Link></li>
            <li><Link href="/ambassadorships">Ambassador</Link></li>
            <li><Link href="/books">Reads</Link></li>
            <li><Link href="/eats">Eats</Link></li>
            <li><Link href="/goes">Goes</Link></li>
            <li><Link href="/search">Search</Link></li>
          </ul>
        </div>
        <div>
          <p className="kicker">Notes</p>
          <ul className="mt-3 space-y-2 text-sm">
            <li><Link href="/disclosure">Affiliate disclosure</Link></li>
            <li><Link href="/disclosure#method">How entries are marked</Link></li>
          </ul>
          <p className="mt-4 text-sm text-muted-foreground">United Kingdom · GBP</p>
        </div>
      </div>
    </footer>
  );
}
