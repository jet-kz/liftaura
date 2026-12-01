import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

export const DOCUMENTS_BUCKET = process.env.SUPABASE_DOCUMENTS_BUCKET || "application-documents";

let client: SupabaseClient | null = null;

/**
 * Server-only Supabase client using the service-role key.
 * The documents bucket is private and the applications table has RLS enabled
 * with no public policies, so only this server client can read or write them.
 */
export function supabaseAdmin(): SupabaseClient {
  if (client) return client;
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    throw new Error("SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY must be set.");
  }
  client = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
  return client;
}
