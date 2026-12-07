import { localAdapter } from "./local-adapter";
import { isSupabaseConfigured, supabaseAdapter } from "./supabase-adapter";

/**
 * Unified Dual-Adapter Repository.
 * Automatically routes to Supabase PostgreSQL + Storage when production credentials
 * are configured in `.env.local`, or to the local atomic server store otherwise.
 */
export function getRepository() {
  return isSupabaseConfigured() ? supabaseAdapter : localAdapter;
}
