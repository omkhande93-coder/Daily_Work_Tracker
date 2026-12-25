import { createClient } from '@supabase/supabase-js';

/**
 * DailyTrack — Supabase Client Configuration
 *
 * To enable live cloud syncing & Email/Password Auth across devices:
 * 1. Create a free project at https://supabase.com
 * 2. Run the SQL in `supabase_schema.sql` inside your Supabase SQL Editor
 * 3. Copy `.env.example` to `.env` and add your keys:
 *      VITE_SUPABASE_URL=https://your-project-id.supabase.co
 *      VITE_SUPABASE_ANON_KEY=your-anon-key-here
 * 4. Restart the dev server (`npm run dev`).
 *
 * If keys are not set yet, DailyTrack automatically falls back to localStorage
 * so the app works immediately out of the box.
 */

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

const isPlaceholder =
  !supabaseUrl ||
  !supabaseAnonKey ||
  supabaseUrl.includes('your-project-id') ||
  supabaseAnonKey.includes('your-anon-key');

export const isSupabaseConfigured = !isPlaceholder;

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null;
