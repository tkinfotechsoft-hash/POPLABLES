import { createClient } from "@supabase/supabase-js";

const supabaseUrl =
  process.env.NEXT_PUBLIC_SUPABASE_URL || "https://uzryvzcgzghrhkhgqkvz.supabase.co";
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";

export const isSupabaseAuthEnabled = Boolean(supabaseUrl && supabaseAnonKey);

export const supabase = isSupabaseAuthEnabled
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;
