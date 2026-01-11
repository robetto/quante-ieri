import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Plus } from 'lucide-react'
import { DEFAULT_REASONS, FRUSTRATION_LEVELS, type FrustrationLevel } from '@quante-ieri/shared'
import { useUIStore, useBreakLogsStore, useAuthStore } from '../../store'
import { supabase } from '../../lib/supabase'

export function AddBreakModal() {
    const { isAddModalOpen, closeAddModal } = useUIStore()
    const { addLog, reasons } = useBreakLogsStore()
    const { user } = useAuthStore()

    const [selectedReason, setSelectedReason] = useState<string | null>(null)
    const [customReason, setCustomReason] = useState('')
    const [frustrationLevel, setFrustrationLevel] = useState<FrustrationLevel>(3)
    const [notes, setNotes] = useState('')
    const [isSubmitting, setIsSubmitting] = useState(false)

    // Combine default and custom reasons
    const allReasons = reasons.length > 0 ? reasons : DEFAULT_REASONS.map((r, i) => ({
        id: `default-${i}`,
        ...r,
        user_id: null
    }))

    const handleSubmit = async () => {
        if (!user) return

        setIsSubmitting(true)

        try {
            const { data, error } = await supabase
                .from('break_logs')
                .insert({
                    user_id: user.id,
                    reason_id: selectedReason?.startsWith('default-') ? null : selectedReason,
                    custom_reason: selectedReason?.startsWith('default-')
                        ? DEFAULT_REASONS[parseInt(selectedReason.split('-')[1])].label
                        : customReason || null,
                    frustration_level: frustrationLevel,
                    notes: notes || null,
                })
                .select()
                .single()

            if (error) throw error

            if (data) {
                addLog(data)
            }

            // Reset form
            setSelectedReason(null)
            setCustomReason('')
            setFrustrationLevel(3)
            setNotes('')
            closeAddModal()

        } catch (error) {
            console.error('Error adding break log:', error)
        } finally {
            setIsSubmitting(false)
        }
    }

    const handleClose = () => {
        if (!isSubmitting) {
            closeAddModal()
        }
    }

    return (
        <AnimatePresence>
            {isAddModalOpen && (
                <>
                    {/* Backdrop */}
                    <motion.div
                        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={handleClose}
                    />

                    {/* Modal */}
                    <motion.div
                        className="fixed inset-x-4 bottom-4 md:inset-auto md:top-1/2 md:left-1/2 md:-translate-x-1/2 md:-translate-y-1/2 z-50"
                        initial={{ opacity: 0, scale: 0.9, y: 50 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.9, y: 50 }}
                        transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                    >
                        <div className="card-elevated p-6 w-full md:w-[480px] max-h-[85vh] overflow-y-auto">
                            {/* Header */}
                            <div className="flex items-center justify-between mb-6">
                                <motion.h2
                                    className="text-2xl font-bold"
                                    initial={{ x: -20, opacity: 0 }}
                                    animate={{ x: 0, opacity: 1 }}
                                    transition={{ delay: 0.1 }}
                                >
                                    Dannazione! 😤
                                </motion.h2>
                                <motion.button
                                    className="btn-ghost p-2 rounded-full"
                                    whileHover={{ scale: 1.1, rotate: 90 }}
                                    whileTap={{ scale: 0.9 }}
                                    onClick={handleClose}
                                >
                                    <X size={24} />
                                </motion.button>
                            </div>

                            <motion.p
                                className="text-secondary mb-6"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ delay: 0.15 }}
                            >
                                Di nuovo la punta... che è successo stavolta?
                            </motion.p>

                            {/* Reason selection */}
                            <div className="mb-6">
                                <label className="block text-sm font-semibold mb-3">Motivo</label>
                                <div className="flex flex-wrap gap-2">
                                    {allReasons.map((reason, index) => (
                                        <motion.button
                                            key={reason.id}
                                            className={`chip ${selectedReason === reason.id ? 'active' : ''}`}
                                            initial={{ opacity: 0, y: 20 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            transition={{ delay: 0.1 + index * 0.03 }}
                                            whileHover={{ scale: 1.05 }}
                                            whileTap={{ scale: 0.95 }}
                                            onClick={() => setSelectedReason(reason.id)}
                                        >
                                            <span>{reason.emoji}</span>
                                            <span>{reason.label}</span>
                                        </motion.button>
                                    ))}
                                </div>
                            </div>

                            {/* Frustration level */}
                            <div className="mb-6">
                                <label className="block text-sm font-semibold mb-3">
                                    Livello di frustrazione
                                </label>
                                <div className="flex gap-2 justify-between">
                                    {FRUSTRATION_LEVELS.map((level) => (
                                        <motion.button
                                            key={level.value}
                                            className={`
                        flex flex-col items-center gap-1 p-3 rounded-xl
                        transition-colors cursor-pointer
                        ${frustrationLevel === level.value
                                                    ? 'bg-primary text-white'
                                                    : 'bg-border-light hover:bg-primary-light'
                                                }
                      `}
                                            whileHover={{ scale: 1.1 }}
                                            whileTap={{ scale: 0.95 }}
                                            onClick={() => setFrustrationLevel(level.value)}
                                        >
                                            <span className="text-2xl">{level.emoji}</span>
                                            <span className="text-xs font-medium">{level.label}</span>
                                        </motion.button>
                                    ))}
                                </div>
                            </div>

                            {/* Notes */}
                            <div className="mb-6">
                                <label className="block text-sm font-semibold mb-2">
                                    Note (opzionale)
                                </label>
                                <textarea
                                    className="w-full p-3 rounded-xl border-2 border-border focus:border-primary focus:outline-none transition-colors resize-none"
                                    rows={3}
                                    placeholder="Cosa stavi facendo? Racconta..."
                                    value={notes}
                                    onChange={(e) => setNotes(e.target.value)}
                                />
                            </div>

                            {/* Actions */}
                            <div className="flex gap-3">
                                <motion.button
                                    className="btn btn-ghost flex-1"
                                    whileHover={{ scale: 1.02 }}
                                    whileTap={{ scale: 0.98 }}
                                    onClick={handleClose}
                                    disabled={isSubmitting}
                                >
                                    Annulla
                                </motion.button>
                                <motion.button
                                    className="btn btn-primary flex-1"
                                    whileHover={{ scale: 1.02 }}
                                    whileTap={{ scale: 0.98 }}
                                    onClick={handleSubmit}
                                    disabled={isSubmitting || !selectedReason}
                                >
                                    {isSubmitting ? (
                                        <motion.div
                                            className="w-5 h-5 border-2 border-white border-t-transparent rounded-full"
                                            animate={{ rotate: 360 }}
                                            transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                                        />
                                    ) : (
                                        <>
                                            <Plus size={20} />
                                            Registra
                                        </>
                                    )}
                                </motion.button>
                            </div>
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    )
}
