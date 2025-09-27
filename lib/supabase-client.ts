import { createBrowserClient } from "@supabase/ssr";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!; // publishable/anon key

// ✅ Export a ready-to-use client instance
export const supabase = createBrowserClient(supabaseUrl, supabaseKey);
