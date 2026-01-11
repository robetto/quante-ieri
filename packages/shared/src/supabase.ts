import { createClient } from '@supabase/supabase-js'
import type { Database } from './database.types'

// Funzione factory per creare il client Supabase
// Ogni piattaforma passa le sue variabili d'ambiente
export function createSupabaseClient(supabaseUrl: string, supabaseAnonKey: string) {
    return createClient<Database>(supabaseUrl, supabaseAnonKey, {
        auth: {
            autoRefreshToken: true,
            persistSession: true,
            detectSessionInUrl: true,
        },
    })
}

// Tipo del client per comodità
export type SupabaseClient = ReturnType<typeof createSupabaseClient>
