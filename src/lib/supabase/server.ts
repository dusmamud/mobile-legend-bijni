import { createServerClient } from "@supabase/ssr";
import type { SupabaseClient, User } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { getSupabaseEnv } from "./env";

export async function createServerSupabaseClient(): Promise<SupabaseClient> {
  const { url, publishableKey } = getSupabaseEnv();
  const cookieStore = await cookies();

  return createServerClient(url, publishableKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => {
            cookieStore.set(name, value, options);
          });
        } catch {
          // Called from a Server Component where mutating cookies is not allowed.
          // src/proxy.ts handles refreshing session cookies on requests.
        }
      },
    },
  });
}

export async function getAdminSession(): Promise<{
  supabase: SupabaseClient;
  user: User | null;
  isAdmin: boolean;
}> {
  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    return { supabase, user: null, isAdmin: false };
  }

  const { data: membership } = await supabase
    .from("admin_users")
    .select("user_id")
    .eq("user_id", user.id)
    .maybeSingle();

  return {
    supabase,
    user,
    isAdmin: Boolean(membership),
  };
}

export async function requireAdmin(): Promise<
  | { supabase: SupabaseClient; user: User; errorResponse: null }
  | { supabase: null; user: null; errorResponse: NextResponse }
> {
  const { supabase, user, isAdmin } = await getAdminSession();

  if (!user) {
    return {
      supabase: null,
      user: null,
      errorResponse: NextResponse.json(
        { error: "Authentication required. Please sign in as an admin." },
        { status: 401 }
      ),
    };
  }

  if (!isAdmin) {
    return {
      supabase: null,
      user: null,
      errorResponse: NextResponse.json(
        { error: "Forbidden: this account does not have admin access." },
        { status: 403 }
      ),
    };
  }

  return { supabase, user, errorResponse: null };
}
