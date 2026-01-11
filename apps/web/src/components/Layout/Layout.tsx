import { NavLink, Outlet } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Calendar, BarChart3, User } from 'lucide-react'
import { FAB } from '../FAB'
import { AddBreakModal } from '../Modal'

const navItems = [
    { to: '/', icon: Calendar, label: 'Calendario' },
    { to: '/stats', icon: BarChart3, label: 'Statistiche' },
    { to: '/profile', icon: User, label: 'Profilo' },
]

export function Layout() {
    return (
        <div className="min-h-screen bg-background flex flex-col">
            {/* Header */}
            <header className="bg-surface shadow-sm sticky top-0 z-30">
                <div className="max-w-lg mx-auto px-4 py-4">
                    <motion.h1
                        className="text-2xl font-bold text-center"
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                    >
                        <span className="text-primary">Quante</span>{' '}
                        <span className="text-secondary">Ieri</span>
                        <span className="text-primary">?</span>
                        <span className="ml-2">✏️</span>
                    </motion.h1>
                </div>
            </header>

            {/* Main content */}
            <main className="flex-1 max-w-lg mx-auto w-full px-4 py-6">
                <Outlet />
            </main>

            {/* Bottom navigation */}
            <nav className="bg-surface border-t border-border sticky bottom-0 z-30">
                <div className="max-w-lg mx-auto px-4">
                    <div className="flex justify-around">
                        {navItems.map((item) => (
                            <NavLink
                                key={item.to}
                                to={item.to}
                                className={({ isActive }) => `
                  flex flex-col items-center gap-1 py-3 px-6
                  transition-colors
                  ${isActive
                                        ? 'text-primary'
                                        : 'text-text-secondary hover:text-primary'
                                    }
                `}
                            >
                                {({ isActive }) => (
                                    <motion.div
                                        whileHover={{ scale: 1.1 }}
                                        whileTap={{ scale: 0.95 }}
                                        className="flex flex-col items-center gap-1"
                                    >
                                        <item.icon
                                            size={24}
                                            strokeWidth={isActive ? 2.5 : 2}
                                        />
                                        <span className="text-xs font-medium">{item.label}</span>
                                        {isActive && (
                                            <motion.div
                                                className="absolute bottom-0 w-12 h-0.5 bg-primary rounded-full"
                                                layoutId="nav-indicator"
                                                transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                                            />
                                        )}
                                    </motion.div>
                                )}
                            </NavLink>
                        ))}
                    </div>
                </div>
            </nav>

            {/* FAB */}
            <FAB />

            {/* Modals */}
            <AddBreakModal />
        </div>
    )
}
