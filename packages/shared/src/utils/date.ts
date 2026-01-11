// Formatta una data in italiano
export function formatDate(date: Date | string): string {
    const d = typeof date === 'string' ? new Date(date) : date
    return d.toLocaleDateString('it-IT', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
    })
}

// Formatta solo giorno e mese
export function formatShortDate(date: Date | string): string {
    const d = typeof date === 'string' ? new Date(date) : date
    return d.toLocaleDateString('it-IT', {
        day: 'numeric',
        month: 'short',
    })
}

// Formatta ora
export function formatTime(date: Date | string): string {
    const d = typeof date === 'string' ? new Date(date) : date
    return d.toLocaleTimeString('it-IT', {
        hour: '2-digit',
        minute: '2-digit',
    })
}

// Controlla se due date sono lo stesso giorno
export function isSameDay(date1: Date | string, date2: Date | string): boolean {
    const d1 = typeof date1 === 'string' ? new Date(date1) : date1
    const d2 = typeof date2 === 'string' ? new Date(date2) : date2
    return (
        d1.getFullYear() === d2.getFullYear() &&
        d1.getMonth() === d2.getMonth() &&
        d1.getDate() === d2.getDate()
    )
}

// Ottieni l'inizio della giornata (mezzanotte)
export function startOfDay(date: Date | string): Date {
    const d = typeof date === 'string' ? new Date(date) : new Date(date)
    d.setHours(0, 0, 0, 0)
    return d
}

// Ottieni la fine della giornata (23:59:59.999)
export function endOfDay(date: Date | string): Date {
    const d = typeof date === 'string' ? new Date(date) : new Date(date)
    d.setHours(23, 59, 59, 999)
    return d
}

// Ottieni tutti i giorni di un mese
export function getDaysInMonth(year: number, month: number): Date[] {
    const days: Date[] = []
    const date = new Date(year, month, 1)
    while (date.getMonth() === month) {
        days.push(new Date(date))
        date.setDate(date.getDate() + 1)
    }
    return days
}

// Controlla se è oggi
export function isToday(date: Date | string): boolean {
    return isSameDay(date, new Date())
}
