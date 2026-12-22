import { createClient } from '@supabase/supabase-js';

// Credenciales PÚBLICAS de Supabase (la seguridad se aplica en el servidor vía PostgreSQL RLS + RPC solo lectura).
export const SUPABASE_URL =
  import.meta.env.VITE_SUPABASE_URL || 'https://wmmtdffzismkxtsqcyue.supabase.co';

export const SUPABASE_PUBLISHABLE_KEY =
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
  'sb_publishable_RpB9N8cBKdp67_bA8vBFBw_vNlH8CsQ';

export const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
  },
});
