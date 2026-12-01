import Link from "next/link";
import { ThemeSwitcher } from "@/components/theme-switcher";

const sections = [
  { href: "/pieces", label: "Wears" },
  { href: "/ambassadorships", label: "Ambassador" },
  { href: "/books", label: "Reads" },
  { href: "/eats", label: "Eats" },
  { href: "/goes", label: "Goes" },
];

const utility = [
  { href: "/people", label: "People" },
  { href: "/search", label: "Search" },
];

export function SiteHeader() {
  return (
    <header className="border-b border-border bg-background">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-2">
        <p className="text-[0.68rem] tracking-[0.16em] text-muted-foreground uppercase">
          United Kingdom
        </p>
        <ThemeSwitcher />
      </div>
      <div className="mx-auto max-w-6xl px-4 pb-4 text-center">
        <Link href="/" className="inline-block">
          <span className="display block text-4xl sm:text-5xl">Worn &amp; Read</span>
        </Link>
        <p className="mt-2 text-sm text-muted-foreground">
          What they wear, represent, read, eat, and where they go.
        </p>
      </div>
      <nav className="mx-auto flex max-w-6xl gap-5 overflow-x-auto px-4 pb-3 text-sm" aria-label="Sections">
        {sections.map((link) => (
          <Link key={link.href} href={link.href} className="shrink-0 tracking-wide hover:underline">
            {link.label}
          </Link>
        ))}
        <span className="shrink-0 text-border" aria-hidden="true">
          /
        </span>
        {utility.map((link) => (
          <Link key={link.href} href={link.href} className="shrink-0 text-muted-foreground hover:text-foreground">
            {link.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
