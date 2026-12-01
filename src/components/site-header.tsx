import Link from "next/link";
import { ThemeSwitcher } from "@/components/theme-switcher";

const links = [
  { href: "/people", label: "People" },
  { href: "/pieces", label: "Pieces" },
  { href: "/books", label: "Books" },
  { href: "/brands", label: "Brands" },
  { href: "/search", label: "Search" },
];

export function SiteHeader() {
  return (
    <header className="border-b border-border bg-background">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-2">
        <p className="text-[0.7rem] tracking-wide text-muted-foreground uppercase">
          <span className="sm:hidden">UK · Prices in £</span>
          <span className="hidden sm:inline">United Kingdom · Prices in £</span>
        </p>
        <ThemeSwitcher />
      </div>
      <div className="mx-auto flex max-w-6xl items-end justify-between gap-4 px-4 pb-4">
        <Link href="/" className="group block">
          <span className="display block text-3xl sm:text-4xl">Worn &amp; Read</span>
          <span className="mt-1 block text-sm text-muted-foreground">
            Public clothes, public books.
          </span>
        </Link>
        <nav className="hidden items-center gap-5 text-sm md:flex" aria-label="Primary">
          {links.map((link) => (
            <Link key={link.href} href={link.href} className="hover:text-primary">
              {link.label}
            </Link>
          ))}
        </nav>
        <details className="relative md:hidden">
          <summary className="cursor-pointer list-none rounded-md border border-border px-3 py-2 text-sm">
            Menu
          </summary>
          <nav
            className="panel absolute right-0 z-20 mt-2 flex w-44 flex-col p-2 text-sm"
            aria-label="Mobile"
          >
            {links.map((link) => (
              <Link key={link.href} href={link.href} className="rounded-md px-2 py-2 hover:bg-muted">
                {link.label}
              </Link>
            ))}
          </nav>
        </details>
      </div>
    </header>
  );
}
