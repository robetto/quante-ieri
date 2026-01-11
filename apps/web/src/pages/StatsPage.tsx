import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion'
import { useEffect, useState } from 'react'
import { TrendingUp, TrendingDown, Flame, Target, Frown } from 'lucide-react'
import { useBreakLogsStore } from '../store'
import { isSameDay, startOfDay } from '@quante-ieri/shared'

// Animated counter component
function AnimatedCounter({ value, suffix = '' }: { value: number; suffix?: string }) {
    const motionValue = useMotionValue(0)
    const springValue = useSpring(motionValue, { stiffness: 100, damping: 30 })
    const [displayValue, setDisplayValue] = useState(0)

    useEffect(() => {
        motionValue.set(value)
    }, [value, motionValue])

    useEffect(() => {
        const unsubscribe = springValue.on('change', (latest) => {
            setDisplayValue(Math.round(latest))
        })
        return () => unsubscribe()
    }, [springValue])

    return (
        <span className="font-stats text-4xl">
            {displayValue}{suffix}
        </span>
    )
}

// Stat card with 3D tilt
function StatCard({
    title,
    value,
    suffix = '',
    icon: Icon,
    color,
    delay = 0
}: {
    title: string
    value: number
    suffix?: string
    icon: React.ElementType
    color: string
    delay?: number
}) {
    const x = useMotionValue(0)
    const y = useMotionValue(0)

    const rotateX = useTransform(y, [-50, 50], [5, -5])
    const rotateY = useTransform(x, [-50, 50], [-5, 5])

    const springRotateX = useSpring(rotateX, { stiffness: 300, damping: 30 })
    const springRotateY = useSpring(rotateY, { stiffness: 300, damping: 30 })

    const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
        const rect = e.currentTarget.getBoundingClientRect()
        x.set(e.clientX - rect.left - rect.width / 2)
        y.set(e.clientY - rect.top - rect.height / 2)
    }

    const handleMouseLeave = () => {
        x.set(0)
        y.set(0)
    }

    return (
        <motion.div
            className="card-elevated p-5"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay, type: 'spring', stiffness: 200, damping: 20 }}
            style={{
                rotateX: springRotateX,
                rotateY: springRotateY,
                transformPerspective: 500,
            }}
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
            whileHover={{ boxShadow: '0 12px 40px rgba(0, 0, 0, 0.15)' }}
        >
            <div className="flex items-center justify-between mb-3">
                <span className="text-sm font-medium text-secondary">{title}</span>
                <div
                    className="p-2 rounded-xl"
                    style={{ backgroundColor: `${color}20` }}
                >
                    <Icon size={20} style={{ color }} />
                </div>
            </div>
            <div className={color === '#FF6B6B' ? 'text-primary' : ''}>
                <AnimatedCounter value={value} suffix={suffix} />
            </div>
        </motion.div>
    )
}

export function StatsPage() {
    const { logs } = useBreakLogsStore()

    // Calculate stats
    const today = new Date()
    const startOfToday = startOfDay(today)

    const todayCount = logs.filter(log =>
        isSameDay(new Date(log.broken_at), today)
    ).length

    // Last 7 days
    const last7Days = Array.from({ length: 7 }, (_, i) => {
        const date = new Date(today)
        date.setDate(date.getDate() - i)
        return date
    })

    const weekCount = logs.filter(log => {
        const logDate = new Date(log.broken_at)
        return logDate >= startOfDay(last7Days[6]) && logDate <= today
    }).length

    // This month
    const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1)
    const monthCount = logs.filter(log =>
        new Date(log.broken_at) >= startOfMonth
    ).length

    // Total
    const totalCount = logs.length

    // Daily average
    const daysWithLogs = new Set(logs.map(log =>
        new Date(log.broken_at).toDateString()
    )).size
    const dailyAverage = daysWithLogs > 0 ? Math.round(totalCount / daysWithLogs) : 0

    // Streak (days without breaks)
    // For demo, just show a placeholder
    const streak = 0

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="space-y-4"
        >
            <motion.h2
                className="text-xl font-bold mb-6"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
            >
                Le tue statistiche 📊
            </motion.h2>

            {/* Main stat - Today */}
            <motion.div
                className="card-elevated p-6 text-center bg-gradient-to-br from-primary/10 to-secondary/10"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ type: 'spring', stiffness: 200, damping: 20 }}
            >
                <p className="text-secondary mb-2">Oggi</p>
                <div className="flex items-center justify-center gap-2">
                    <span className="font-stats text-6xl text-primary">
                        <AnimatedCounter value={todayCount} />
                    </span>
                    <span className="text-2xl">😤</span>
                </div>
                <p className="text-sm text-muted mt-2">
                    {todayCount === 0
                        ? 'Nessuna punta rotta! 🎉'
                        : todayCount === 1
                            ? 'punta rotta'
                            : 'punte rotte'
                    }
                </p>
            </motion.div>

            {/* Grid of stats */}
            <div className="grid grid-cols-2 gap-4">
                <StatCard
                    title="Questa settimana"
                    value={weekCount}
                    icon={TrendingUp}
                    color="#4ECDC4"
                    delay={0.1}
                />
                <StatCard
                    title="Questo mese"
                    value={monthCount}
                    icon={Target}
                    color="#FFE66D"
                    delay={0.15}
                />
                <StatCard
                    title="Totale"
                    value={totalCount}
                    icon={Frown}
                    color="#FF6B6B"
                    delay={0.2}
                />
                <StatCard
                    title="Media/giorno"
                    value={dailyAverage}
                    icon={TrendingDown}
                    color="#00B894"
                    delay={0.25}
                />
            </div>

            {/* Streak card */}
            <motion.div
                className="card p-5 flex items-center gap-4"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
            >
                <div className="p-3 bg-orange-100 rounded-xl">
                    <Flame size={28} className="text-orange-500" />
                </div>
                <div>
                    <p className="text-sm text-secondary">Giorni senza rotture</p>
                    <p className="font-stats text-2xl">{streak} 🔥</p>
                </div>
            </motion.div>

            {/* Chart placeholder */}
            <motion.div
                className="card p-5"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.35 }}
            >
                <h3 className="font-semibold mb-4">Ultimi 7 giorni</h3>
                <div className="flex items-end gap-2 h-32">
                    {last7Days.reverse().map((date, index) => {
                        const count = logs.filter(log =>
                            isSameDay(new Date(log.broken_at), date)
                        ).length
                        const maxCount = Math.max(...last7Days.map(d =>
                            logs.filter(l => isSameDay(new Date(l.broken_at), d)).length
                        ), 1)
                        const height = (count / maxCount) * 100

                        return (
                            <motion.div
                                key={date.toDateString()}
                                className="flex-1 flex flex-col items-center gap-1"
                                initial={{ opacity: 0, scaleY: 0 }}
                                animate={{ opacity: 1, scaleY: 1 }}
                                transition={{ delay: 0.4 + index * 0.05, type: 'spring' }}
                            >
                                <motion.div
                                    className="w-full bg-primary/20 rounded-t-lg relative overflow-hidden"
                                    style={{ height: `${Math.max(height, 10)}%` }}
                                >
                                    <motion.div
                                        className="absolute inset-0 bg-primary"
                                        initial={{ height: 0 }}
                                        animate={{ height: '100%' }}
                                        transition={{ delay: 0.5 + index * 0.05, duration: 0.5 }}
                                    />
                                </motion.div>
                                <span className="text-xs text-muted">
                                    {date.toLocaleDateString('it-IT', { weekday: 'short' })}
                                </span>
                            </motion.div>
                        )
                    })}
                </div>
            </motion.div>
        </motion.div>
    )
}
