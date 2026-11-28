import { createClient, SupabaseClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

export const isSupabaseConfigured = Boolean(
  supabaseUrl &&
  supabaseAnonKey &&
  supabaseUrl.startsWith('https://') &&
  !supabaseUrl.includes('your-supabase-project')
);

// If configured, initialize standard client; otherwise fallback with dummy client to prevent runtime crash
export const supabase: SupabaseClient = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
      },
    })
  : (createClient('https://mock-learnova.supabase.co', 'dummy-anon-key', {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    }) as unknown as SupabaseClient);

if (!isSupabaseConfigured) {
  console.info(
    '[LEARNOVA] Supabase credentials not detected in .env. Running with institute local dataset. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to link Cloud.'
  );
}
