import { motion } from 'framer-motion'
import { Calendar3D } from '../components/Calendar'

export function CalendarPage() {
    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
        >
            <div className="text-center mb-6">
                <motion.p
                    className="text-secondary"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.2 }}
                >
                    Tocca un giorno per vedere i dettagli
                </motion.p>
            </div>

            <Calendar3D />

            <motion.div
                className="mt-8 text-center"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
            >
                <p className="text-sm text-muted">
                    Premi <span className="font-bold text-primary">+</span> per registrare una punta rotta
                </p>
            </motion.div>
        </motion.div>
    )
}
