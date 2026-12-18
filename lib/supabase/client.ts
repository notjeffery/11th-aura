import { createBrowserClient } from "@supabase/ssr";

// Browser client: carries the logged-in admin's session
export function createSupabaseBrowser() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
}