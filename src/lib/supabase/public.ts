import { createClient } from "@supabase/supabase-js";
import { getSupabaseEnv } from "./env";

/**
 * Cookie-free public client for reading public storefront data
 * (store_info, categories, brands, products) and submitting anonymous inquiries.
 * Safe to use inside Next.js cacheComponents / prerendered Server Components.
 */
export function createPublicSupabaseClient() {
  const { url, publishableKey } = getSupabaseEnv();
  return createClient(url, publishableKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });
}
