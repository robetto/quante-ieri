import { motion } from 'framer-motion'
import { Plus } from 'lucide-react'
import { useUIStore } from '../../store'

export function FAB() {
    const { openAddModal } = useUIStore()

    return (
        <motion.button
            className="fab"
            onClick={openAddModal}
            whileHover={{
                scale: 1.1,
                boxShadow: '0 12px 48px rgba(255, 107, 107, 0.4)'
            }}
            whileTap={{ scale: 0.9 }}
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{
                type: 'spring',
                stiffness: 400,
                damping: 20,
                delay: 0.3
            }}
        >
            <motion.div
                animate={{
                    rotate: [0, 0, 180, 180, 0],
                }}
                transition={{
                    duration: 4,
                    repeat: Infinity,
                    repeatDelay: 2,
                    ease: 'easeInOut'
                }}
            >
                <Plus size={32} strokeWidth={2.5} />
            </motion.div>
        </motion.button>
    )
}
