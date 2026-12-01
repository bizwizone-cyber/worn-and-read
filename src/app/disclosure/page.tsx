import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { disclosure } from "@/config/affiliates";

export const metadata: Metadata = {
  title: "Affiliate disclosure",
  description: "How Worn & Read marks affiliate links, prices, and unconfirmed records.",
  alternates: { canonical: "/disclosure" },
};

export default function DisclosurePage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Disclosure" }]} />
      <h1 className="display text-5xl">Disclosure</h1>
      <div className="mt-6 space-y-4 text-base leading-7">
        <p>{disclosure.amazon}</p>
        <p>{disclosure.general}</p>
        <p>{disclosure.prices}</p>
        <p>
          Outbound shop links use <code>rel=&quot;sponsored nofollow noopener&quot;</code> and are built in one
          place, so a tracking tag can be changed without editing a page. Amazon.co.uk links carry the Associates
          tag. Other retailers stay as ordinary links until Awin, Rakuten, Skimlinks, or another network is
          configured.
        </p>
      </div>
      <h2 id="method" className="display mt-12 text-3xl">
        How entries are marked
      </h2>
      <div className="mt-4 space-y-4 leading-7">
        <p>
          <strong>Confirmed</strong> means the core claim is backed by a public source we are willing to stand
          behind: who wore or recommended it, and where. A source link is shown when we have a stable URL.
        </p>
        <p>
          <strong>Unconfirmed</strong> means the story is widely repeated and we have not pinned it. It stays
          visible so it can be checked. It is not there to be quoted as fact.
        </p>
        <p>
          Pictures are original placeholder drawings unless an entry credits a freely licensed photograph.
          Film stills, posters and retailer or Amazon product images are not used. A credit under the picture
          names the photographer, the licence and the source page. If the database has no image columns yet,
          the drawing stays.
        </p>
        <p>
          Couture, film costume, and one-offs are labelled as not for sale. A similar-style link says so in
          the label. It is not the original specimen.
        </p>
      </div>
    </div>
  );
}
