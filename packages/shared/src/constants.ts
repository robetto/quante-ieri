import type { Reason } from './database.types'

// Motivi predefiniti - usati per seed e UI
export const DEFAULT_REASONS: Omit<Reason, 'id' | 'user_id'>[] = [
    { label: 'Troppa pressione', emoji: '💪', is_default: true, sort_order: 1 },
    { label: 'Caduta', emoji: '💨', is_default: true, sort_order: 2 },
    { label: 'Mina fragile', emoji: '🧱', is_default: true, sort_order: 3 },
    { label: 'Punta troppo fine', emoji: '🎯', is_default: true, sort_order: 4 },
    { label: 'Rabbia', emoji: '😤', is_default: true, sort_order: 5 },
    { label: 'Boh', emoji: '🤷', is_default: true, sort_order: 6 },
    { label: 'Altro', emoji: '❓', is_default: true, sort_order: 7 },
]

// Livelli di frustrazione
export const FRUSTRATION_LEVELS = [
    { value: 1, label: 'Meh', emoji: '😐' },
    { value: 2, label: 'Fastidioso', emoji: '😕' },
    { value: 3, label: 'Irritante', emoji: '😒' },
    { value: 4, label: 'Arrabbiato', emoji: '😠' },
    { value: 5, label: 'FURIOSO', emoji: '🤬' },
] as const

export type FrustrationLevel = (typeof FRUSTRATION_LEVELS)[number]['value']
