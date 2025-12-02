import { createClient } from '@supabase/supabase-js'

// On utilise import.meta.env pour lire les variables VITE_
export const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
export const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY

export const supabase = createClient(supabaseUrl, supabaseKey)
