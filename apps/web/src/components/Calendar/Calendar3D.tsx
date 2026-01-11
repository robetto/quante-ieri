import { useMotionValue, useSpring, useTransform, motion } from 'framer-motion'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useState, useMemo } from 'react'
import { getDaysInMonth, isToday, isSameDay } from '@quante-ieri/shared'
import { useBreakLogsStore, useUIStore } from '../../store'

const WEEKDAYS = ['Lun', 'Mar', 'Mer', 'Gio', 'Ven', 'Sab', 'Dom']
const MONTHS = [
    'Gennaio', 'Febbraio', 'Marzo', 'Aprile', 'Maggio', 'Giugno',
    'Luglio', 'Agosto', 'Settembre', 'Ottobre', 'Novembre', 'Dicembre'
]

export function Calendar3D() {
    const [currentDate, setCurrentDate] = useState(new Date())
    const { logs } = useBreakLogsStore()
    const { openDayDetail } = useUIStore()

    // Motion values for 3D tilt effect
    const x = useMotionValue(0)
    const y = useMotionValue(0)

    // Transform mouse position to rotation
    const rotateX = useTransform(y, [-200, 200], [8, -8])
    const rotateY = useTransform(x, [-200, 200], [-8, 8])

    // Add spring physics for smooth animation
    const springRotateX = useSpring(rotateX, { stiffness: 300, damping: 30 })
    const springRotateY = useSpring(rotateY, { stiffness: 300, damping: 30 })

    // Calculate days in current month
    const days = useMemo(() => {
        const year = currentDate.getFullYear()
        const month = currentDate.getMonth()
        const allDays = getDaysInMonth(year, month)

        // Get the day of the week for the first day (0 = Sunday, 1 = Monday, ...)
        const firstDayOfWeek = allDays[0].getDay()
        // Convert to Monday-based (0 = Monday, 6 = Sunday)
        const offset = firstDayOfWeek === 0 ? 6 : firstDayOfWeek - 1

        // Add empty slots for days before the first day
        const paddedDays: (Date | null)[] = Array(offset).fill(null)
        return [...paddedDays, ...allDays]
    }, [currentDate])

    // Count logs per day
    const logsPerDay = useMemo(() => {
        const counts: Record<string, number> = {}
        logs.forEach((log) => {
            const dateKey = new Date(log.broken_at).toDateString()
            counts[dateKey] = (counts[dateKey] || 0) + 1
        })
        return counts
    }, [logs])

    // Navigation
    const goToPreviousMonth = () => {
        setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1))
    }

    const goToNextMonth = () => {
        setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1))
    }

    const goToToday = () => {
        setCurrentDate(new Date())
    }

    // Mouse handlers for 3D effect
    const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
        const rect = e.currentTarget.getBoundingClientRect()
        const centerX = rect.left + rect.width / 2
        const centerY = rect.top + rect.height / 2
        x.set(e.clientX - centerX)
        y.set(e.clientY - centerY)
    }

    const handleMouseLeave = () => {
        x.set(0)
        y.set(0)
    }

    return (
        <div className="tilt-container w-full max-w-lg mx-auto">
            <motion.div
                className="card-elevated p-6"
                style={{
                    rotateX: springRotateX,
                    rotateY: springRotateY,
                    transformPerspective: 1000,
                }}
                onMouseMove={handleMouseMove}
                onMouseLeave={handleMouseLeave}
            >
                {/* Header */}
                <div className="flex items-center justify-between mb-6">
                    <motion.button
                        className="btn-ghost p-2 rounded-full"
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={goToPreviousMonth}
                    >
                        <ChevronLeft size={24} />
                    </motion.button>

                    <motion.div
                        className="text-center"
                        key={`${currentDate.getMonth()}-${currentDate.getFullYear()}`}
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ type: 'spring', stiffness: 300, damping: 25 }}
                    >
                        <h2 className="text-xl font-bold">
                            {MONTHS[currentDate.getMonth()]}
                        </h2>
                        <p className="text-sm text-secondary">{currentDate.getFullYear()}</p>
                    </motion.div>

                    <motion.button
                        className="btn-ghost p-2 rounded-full"
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={goToNextMonth}
                    >
                        <ChevronRight size={24} />
                    </motion.button>
                </div>

                {/* Today button */}
                <div className="flex justify-center mb-4">
                    <motion.button
                        className="chip"
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={goToToday}
                    >
                        Oggi
                    </motion.button>
                </div>

                {/* Weekday headers */}
                <div className="grid grid-cols-7 gap-1 mb-2">
                    {WEEKDAYS.map((day) => (
                        <div
                            key={day}
                            className="text-center text-xs font-semibold text-secondary py-2"
                        >
                            {day}
                        </div>
                    ))}
                </div>

                {/* Days grid */}
                <div className="grid grid-cols-7 gap-1">
                    {days.map((day, index) => {
                        if (!day) {
                            return <div key={`empty-${index}`} className="aspect-square" />
                        }

                        const dateKey = day.toDateString()
                        const count = logsPerDay[dateKey] || 0
                        const today = isToday(day)

                        return (
                            <motion.button
                                key={dateKey}
                                className={`
                  aspect-square rounded-xl flex flex-col items-center justify-center
                  relative cursor-pointer transition-colors
                  ${today
                                        ? 'bg-primary text-white font-bold'
                                        : 'hover:bg-primary-light'
                                    }
                `}
                                whileHover={{
                                    scale: 1.15,
                                    zIndex: 10,
                                    boxShadow: '0 8px 16px rgba(0,0,0,0.15)'
                                }}
                                whileTap={{ scale: 0.95 }}
                                onClick={() => openDayDetail(day)}
                                style={{ transformStyle: 'preserve-3d' }}
                            >
                                <span className="text-sm">{day.getDate()}</span>

                                {/* Badge with count */}
                                {count > 0 && (
                                    <motion.span
                                        className={`
                      absolute -top-1 -right-1 
                      min-w-5 h-5 px-1
                      rounded-full text-xs font-bold
                      flex items-center justify-center
                      ${today ? 'bg-secondary text-primary' : 'bg-primary text-white'}
                    `}
                                        initial={{ scale: 0 }}
                                        animate={{ scale: 1 }}
                                        transition={{ type: 'spring', stiffness: 500, damping: 25 }}
                                    >
                                        {count}
                                    </motion.span>
                                )}
                            </motion.button>
                        )
                    })}
                </div>
            </motion.div>
        </div>
    )
}
