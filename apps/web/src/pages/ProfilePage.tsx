import { motion } from 'framer-motion'
import { LogOut, Settings, Download, Trash2, User } from 'lucide-react'
import { useAuthStore } from '../store'

export function ProfilePage() {
    const { user, signOut } = useAuthStore()

    const handleSignOut = async () => {
        await signOut()
    }

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="space-y-6"
        >
            {/* Profile header */}
            <motion.div
                className="card-elevated p-6 text-center"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
            >
                <motion.div
                    className="w-20 h-20 mx-auto mb-4 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center"
                    whileHover={{ scale: 1.05 }}
                >
                    <User size={40} className="text-white" />
                </motion.div>

                <h2 className="text-xl font-bold">
                    {user?.user_metadata?.username || user?.email?.split('@')[0] || 'Utente'}
                </h2>
                <p className="text-secondary text-sm">{user?.email}</p>
            </motion.div>

            {/* Menu items */}
            <div className="space-y-2">
                <motion.button
                    className="card w-full p-4 flex items-center gap-4 text-left hover:bg-border-light transition-colors"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.1 }}
                    whileHover={{ x: 4 }}
                    whileTap={{ scale: 0.98 }}
                >
                    <div className="p-2 bg-primary/10 rounded-xl">
                        <Settings size={20} className="text-primary" />
                    </div>
                    <div>
                        <p className="font-medium">Gestisci motivi</p>
                        <p className="text-sm text-secondary">Aggiungi o modifica i tuoi motivi</p>
                    </div>
                </motion.button>

                <motion.button
                    className="card w-full p-4 flex items-center gap-4 text-left hover:bg-border-light transition-colors"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.15 }}
                    whileHover={{ x: 4 }}
                    whileTap={{ scale: 0.98 }}
                >
                    <div className="p-2 bg-accent/10 rounded-xl">
                        <Download size={20} className="text-accent" />
                    </div>
                    <div>
                        <p className="font-medium">Esporta dati</p>
                        <p className="text-sm text-secondary">Scarica i tuoi dati in CSV</p>
                    </div>
                </motion.button>
            </div>

            {/* Danger zone */}
            <div className="pt-4">
                <p className="text-sm text-secondary mb-3">Zona pericolosa</p>

                <motion.button
                    className="card w-full p-4 flex items-center gap-4 text-left border-2 border-danger/20 hover:border-danger hover:bg-danger/5 transition-colors"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.2 }}
                    whileHover={{ x: 4 }}
                    whileTap={{ scale: 0.98 }}
                >
                    <div className="p-2 bg-danger/10 rounded-xl">
                        <Trash2 size={20} className="text-danger" />
                    </div>
                    <div>
                        <p className="font-medium text-danger">Elimina account</p>
                        <p className="text-sm text-secondary">Questa azione è irreversibile</p>
                    </div>
                </motion.button>
            </div>

            {/* Logout */}
            <motion.button
                className="btn btn-ghost w-full mt-8 text-danger"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.3 }}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleSignOut}
            >
                <LogOut size={20} />
                Esci
            </motion.button>

            {/* App version */}
            <p className="text-center text-xs text-muted pt-4">
                Quante Ieri? v1.0.0 • Made with 😤 and ✏️
            </p>
        </motion.div>
    )
}
