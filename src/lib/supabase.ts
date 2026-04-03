import { createClient } from '@supabase/supabase-js';

const supabaseUrl = (import.meta as any).env?.VITE_SUPABASE_URL as string | undefined;
const supabaseAnonKey = (import.meta as any).env?.VITE_SUPABASE_ANON_KEY as string | undefined;

// Returns a real client if env vars are set, otherwise a dummy that never throws
export const supabase = supabaseUrl && supabaseAnonKey && !supabaseUrl.startsWith('your_')
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null as ReturnType<typeof createClient> | null;

export const isSupabaseEnabled = !!supabase;
