import { buttonVariants } from "@/components/ui/button";
import { disclosure } from "@/config/affiliates";
import { buildAffiliateHref } from "@/lib/affiliate";
import { formatMoney } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { AffiliateLink } from "@/data/types";

const kindLabel = {
  exact: "This model",
  similar: "Similar style, not the original",
  search: "Retailer search",
} as const;

export function BuyBox({ links }: { links: AffiliateLink[] }) {
  if (links.length === 0) {
    return (
      <aside className="panel p-5">
        <p className="kicker">Not a shop product</p>
        <h2 className="display mt-2 text-3xl">Held, not sold</h2>
        <p className="mt-3 text-sm leading-6 text-muted-foreground">
          This is costume, couture, or a one-off. There is no affiliate link, because a buy button would be a fiction.
        </p>
      </aside>
    );
  }

  const priced = links.find((link) => link.priceMinor != null);

  return (
    <aside className="panel p-5 lg:sticky lg:top-6">
      <p className="kicker">United Kingdom · GBP</p>
      <h2 className="display mt-2 text-3xl">Where to look</h2>
      {priced?.priceMinor != null ? (
        <p className="mt-3 text-sm">
          <span className="text-2xl">{formatMoney(priced.priceMinor, priced.currency)}</span>
          <span className="ml-2 text-muted-foreground">indicative, not a live price</span>
        </p>
      ) : (
        <p className="mt-3 text-sm text-muted-foreground">
          The live price in pounds is on the retailer. We do not invent one.
        </p>
      )}
      <ul className="mt-4 space-y-3">
        {links.map((link) => {
          const built = buildAffiliateHref(link);
          return (
            <li key={link.id}>
              <a
                href={built.href}
                rel="sponsored nofollow noopener"
                target="_blank"
                className={cn(buttonVariants({ size: "lg" }), "h-auto min-h-11 w-full whitespace-normal px-3 py-3 text-center")}
              >
                {link.label}
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
              <p className="mt-1 text-xs text-muted-foreground">
                {kindLabel[link.linkKind]}
                {" · "}
                {built.tracked ? "Affiliate link" : "Direct link, network not configured yet"}
              </p>
            </li>
          );
        })}
      </ul>
      <p className="mt-4 text-xs leading-5 text-muted-foreground">{disclosure.short}</p>
    </aside>
  );
}
