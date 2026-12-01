export type AdPlacement = "leaderboard" | "infeed" | "inarticle" | "sidebar";

function env(name: string): string {
  return process.env[name]?.trim() ?? "";
}

/** One place for the publisher id and the four slot ids. Empty until the owner sets them. */
export const ads = {
  client: env("NEXT_PUBLIC_ADSENSE_CLIENT"),
  slots: {
    leaderboard: env("NEXT_PUBLIC_ADSENSE_SLOT_LEADERBOARD"),
    infeed: env("NEXT_PUBLIC_ADSENSE_SLOT_INFEED"),
    inarticle: env("NEXT_PUBLIC_ADSENSE_SLOT_INARTICLE"),
    sidebar: env("NEXT_PUBLIC_ADSENSE_SLOT_SIDEBAR"),
  } satisfies Record<AdPlacement, string>,
};
