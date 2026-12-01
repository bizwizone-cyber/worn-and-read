export type DataSourceName = "seed" | "supabase";

/**
 * Production builds use Supabase when the URL and key are present.
 * An explicit DATA_SOURCE wins. With neither a choice nor credentials, the
 * seed file is the offline fallback, including a local `next dev`.
 */
export function resolveDataSource(
  env: NodeJS.ProcessEnv = process.env,
): DataSourceName {
  const explicit = env.DATA_SOURCE?.trim().toLowerCase();
  if (explicit === "seed" || explicit === "supabase") return explicit;
  if (explicit) {
    throw new Error(`Unknown DATA_SOURCE "${explicit}". Use "seed" or "supabase".`);
  }
  const configured = Boolean(
    env.NEXT_PUBLIC_SUPABASE_URL?.trim() && env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim(),
  );
  if (env.NODE_ENV === "production" && configured) return "supabase";
  return "seed";
}
