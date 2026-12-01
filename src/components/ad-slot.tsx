"use client";

import { useEffect, useRef } from "react";
import { ads, type AdPlacement } from "@/config/ads";

const heights: Record<AdPlacement, string> = {
  leaderboard: "ad-frame-leaderboard",
  infeed: "ad-frame-rectangle",
  inarticle: "ad-frame-rectangle",
  sidebar: "ad-frame-rectangle",
};

export function AdSlot({ placement }: { placement: AdPlacement }) {
  const ref = useRef<HTMLModElement>(null);
  const slot = ads.slots[placement];
  const enabled = Boolean(ads.client && slot);

  useEffect(() => {
    if (!enabled) return;
    const node = ref.current;
    if (!node) return;
    let seen = false;
    const activate = () => {
      if (seen) return;
      seen = true;
      const win = window as Window & { adsbygoogle?: unknown[] };
      if (!document.querySelector("script[data-wr-adsense]") && ads.client) {
        const script = document.createElement("script");
        script.async = true;
        script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(ads.client)}`;
        script.crossOrigin = "anonymous";
        script.dataset.wrAdsense = "true";
        document.head.appendChild(script);
      }
      try {
        (win.adsbygoogle = win.adsbygoogle || []).push({});
      } catch {
        /* A blocked script leaves the reserved frame in place. */
      }
    };
    if (!("IntersectionObserver" in window)) {
      activate();
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          activate();
          observer.disconnect();
        }
      },
      { rootMargin: "240px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [enabled, slot]);

  return (
    <aside className={`ad-slot ad-slot-${placement}`} aria-label="Advertisement">
      <p className="ad-label">Advertisement</p>
      <div className={`ad-frame ${heights[placement]}`}>
        {enabled ? (
          <ins
            ref={ref}
            className="adsbygoogle"
            style={{ display: "block" }}
            data-ad-client={ads.client}
            data-ad-slot={slot}
            data-ad-format="auto"
            data-full-width-responsive="true"
          />
        ) : (
          <p className="ad-placeholder">{placement}</p>
        )}
      </div>
    </aside>
  );
}
