import { createClient } from '@supabase/supabase-js'

// ⚠️ On met 'export' devant pour que le Dashboard puisse les utiliser
export const supabaseUrl = 'https://bpkwxanvosnheuxxcukz.supabase.co'
export const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJwa3d4YW52b3NuaGV1eHhjdWt6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjQ2MDU2MDAsImV4cCI6MjA4MDE4MTYwMH0.nqrYhYE5kvRwLzMp-87qXYTXaI-Vii08Uj2HXKryh0Y'

export const supabase = createClient(supabaseUrl, supabaseKey)
