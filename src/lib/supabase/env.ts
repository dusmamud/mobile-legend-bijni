export function getSupabaseEnv(): { url: string; publishableKey: string } {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const publishableKey =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !publishableKey) {
    throw new Error(
      "Missing Supabase environment variables. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY."
    );
  }

  return { url, publishableKey };
}

export const SUPABASE_STORAGE_BUCKET = "mobiles";

export function getStorageAssetUrl(assetPath: string): string {
  const baseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const clean = assetPath.replace(/^\/+/, "");
  if (!baseUrl) {
    return `/images/${clean}`;
  }
  return `${baseUrl}/storage/v1/object/public/${SUPABASE_STORAGE_BUCKET}/assets/${clean}`;
}
