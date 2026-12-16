'use client';

import { createBrowserClient } from '@supabase/ssr';
import type { Database } from '../data';

export const supabaseConfigured = Boolean(
  process.env.NEXT_PUBLIC_SUPABASE_URL &&
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

let browserClient: ReturnType<typeof createBrowserClient<Database>> | null =
  null;

export function createClient() {
  if (!supabaseConfigured) return null;
  if (!browserClient) {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL as string;
    const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY as string;
    browserClient = createBrowserClient<Database>(url, key);
  }
  return browserClient;
}
