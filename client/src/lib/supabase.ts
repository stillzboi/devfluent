import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY must be configured.')
}

// Read before creating the client, which clears the URL hash once it stores the session.
export const openedFromRecoveryLink =
  new URLSearchParams(window.location.hash.slice(1)).get('type') === 'recovery'

export const supabase = createClient(supabaseUrl, supabaseAnonKey)
