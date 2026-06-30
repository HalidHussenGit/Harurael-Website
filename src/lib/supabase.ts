import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.NEXT_PUBLIC_SUPABASE_URL || 'https://swcsabvkdlaubvixnjlk.supabase.co'
const supabaseKey = import.meta.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || 'sb_publishable_lwWhJ44S-ogd2-vAh0fhBQ_0ift9JlA'

export const supabase = createClient(supabaseUrl, supabaseKey)
