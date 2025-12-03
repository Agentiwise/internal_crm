import { createClient } from '@supabase/supabase-js'
import type { Database } from './database.types'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables. Please set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in your .env file.')
}

export const supabase = createClient<Database>(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
})

// Type-safe table references
export const db = {
  merchants: () => supabase.from('merchants'),
  contacts: () => supabase.from('contacts'),
  transactions: () => supabase.from('transactions'),
  tickets: () => supabase.from('support_tickets'),
  activities: () => supabase.from('activities'),
  tasks: () => supabase.from('tasks'),
  users: () => supabase.from('users'),
}
