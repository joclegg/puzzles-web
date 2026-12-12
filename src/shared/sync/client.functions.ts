import type { SupabaseClient } from '@supabase/supabase-js'

import {
  AUTH_STORAGE_KEY,
  SUPABASE_KEY,
  SUPABASE_URL,
} from '@/shared/sync/sync.constants'

export function createSupabase(): Promise<SupabaseClient> {
  return import('@supabase/supabase-js').then(({ createClient }) =>
    createClient(SUPABASE_URL, SUPABASE_KEY, {
      auth: { flowType: 'pkce', detectSessionInUrl: true },
    }),
  )
}

export function hasStoredSession(): boolean {
  try {
    return localStorage.getItem(AUTH_STORAGE_KEY) !== null
  } catch {
    return false
  }
}
