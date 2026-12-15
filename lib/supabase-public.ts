import { createClient } from "@supabase/supabase-js";

// Read-only client for public data (products, testimonials). Safe on server or client.
export const supabasePublic = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  { auth: { persistSession: false } }
);