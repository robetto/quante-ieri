// Types per il database Supabase
// Questo file verrà generato automaticamente con: pnpm db:generate
// Per ora definiamo i tipi manualmente basati sullo schema

export type Json =
    | string
    | number
    | boolean
    | null
    | { [key: string]: Json | undefined }
    | Json[]

export interface Database {
    public: {
        Tables: {
            profiles: {
                Row: {
                    id: string
                    username: string | null
                    created_at: string
                    updated_at: string
                }
                Insert: {
                    id: string
                    username?: string | null
                    created_at?: string
                    updated_at?: string
                }
                Update: {
                    id?: string
                    username?: string | null
                    created_at?: string
                    updated_at?: string
                }
            }
            break_logs: {
                Row: {
                    id: string
                    user_id: string
                    reason_id: string | null
                    custom_reason: string | null
                    broken_at: string
                    frustration_level: number | null
                    notes: string | null
                    created_at: string
                }
                Insert: {
                    id?: string
                    user_id: string
                    reason_id?: string | null
                    custom_reason?: string | null
                    broken_at?: string
                    frustration_level?: number | null
                    notes?: string | null
                    created_at?: string
                }
                Update: {
                    id?: string
                    user_id?: string
                    reason_id?: string | null
                    custom_reason?: string | null
                    broken_at?: string
                    frustration_level?: number | null
                    notes?: string | null
                    created_at?: string
                }
            }
            reasons: {
                Row: {
                    id: string
                    user_id: string | null
                    label: string
                    emoji: string
                    is_default: boolean
                    sort_order: number
                }
                Insert: {
                    id?: string
                    user_id?: string | null
                    label: string
                    emoji: string
                    is_default?: boolean
                    sort_order?: number
                }
                Update: {
                    id?: string
                    user_id?: string | null
                    label?: string
                    emoji?: string
                    is_default?: boolean
                    sort_order?: number
                }
            }
        }
        Views: {}
        Functions: {}
        Enums: {}
    }
}

// Tipi derivati per comodità
export type Profile = Database['public']['Tables']['profiles']['Row']
export type BreakLog = Database['public']['Tables']['break_logs']['Row']
export type Reason = Database['public']['Tables']['reasons']['Row']

export type InsertBreakLog = Database['public']['Tables']['break_logs']['Insert']
export type UpdateBreakLog = Database['public']['Tables']['break_logs']['Update']

export type InsertReason = Database['public']['Tables']['reasons']['Insert']
