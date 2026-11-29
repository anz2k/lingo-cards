import { createBrowserClient } from '@supabase/ssr';

export function createClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !anonKey) {
    throw new Error(
      'Puuduvad NEXT_PUBLIC_SUPABASE_URL või NEXT_PUBLIC_SUPABASE_ANON_KEY keskkonnamuutujad.'
    );
  }

  return createBrowserClient(url, anonKey);
}
