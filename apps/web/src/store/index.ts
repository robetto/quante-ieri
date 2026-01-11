import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { User } from '@supabase/supabase-js'
import type { BreakLog, Reason } from '@quante-ieri/shared'
import { supabase } from '../lib/supabase'

interface AuthState {
    user: User | null
    loading: boolean
    setUser: (user: User | null) => void
    setLoading: (loading: boolean) => void
    signOut: () => Promise<void>
}

export const useAuthStore = create<AuthState>((set) => ({
    user: null,
    loading: true,
    setUser: (user) => set({ user }),
    setLoading: (loading) => set({ loading }),
    signOut: async () => {
        await supabase.auth.signOut()
        set({ user: null })
    },
}))

interface BreakLogsState {
    logs: BreakLog[]
    reasons: Reason[]
    selectedDate: Date
    loading: boolean

    setLogs: (logs: BreakLog[]) => void
    setReasons: (reasons: Reason[]) => void
    setSelectedDate: (date: Date) => void
    setLoading: (loading: boolean) => void

    addLog: (log: BreakLog) => void
    removeLog: (id: string) => void
    updateLog: (id: string, updates: Partial<BreakLog>) => void
}

export const useBreakLogsStore = create<BreakLogsState>((set) => ({
    logs: [],
    reasons: [],
    selectedDate: new Date(),
    loading: false,

    setLogs: (logs) => set({ logs }),
    setReasons: (reasons) => set({ reasons }),
    setSelectedDate: (date) => set({ selectedDate: date }),
    setLoading: (loading) => set({ loading }),

    addLog: (log) => set((state) => ({ logs: [log, ...state.logs] })),
    removeLog: (id) => set((state) => ({ logs: state.logs.filter((l) => l.id !== id) })),
    updateLog: (id, updates) =>
        set((state) => ({
            logs: state.logs.map((l) => (l.id === id ? { ...l, ...updates } : l)),
        })),
}))

// UI State
interface UIState {
    isAddModalOpen: boolean
    isDayDetailOpen: boolean
    selectedDayForDetail: Date | null

    openAddModal: () => void
    closeAddModal: () => void
    openDayDetail: (date: Date) => void
    closeDayDetail: () => void
}

export const useUIStore = create<UIState>((set) => ({
    isAddModalOpen: false,
    isDayDetailOpen: false,
    selectedDayForDetail: null,

    openAddModal: () => set({ isAddModalOpen: true }),
    closeAddModal: () => set({ isAddModalOpen: false }),
    openDayDetail: (date) => set({ isDayDetailOpen: true, selectedDayForDetail: date }),
    closeDayDetail: () => set({ isDayDetailOpen: false, selectedDayForDetail: null }),
}))
