// Utility functions for AdaptEd v2

/**
 * Format timestamp to readable date
 */
export const formatDate = (timestamp, options = {}) => {
    if (!timestamp) return 'N/A'
    const date = new Date(timestamp)
    if (isNaN(date)) return 'N/A'
    return date.toLocaleDateString('en-IN', {
        day: 'numeric', month: 'short', year: 'numeric', ...options,
    })
}

/**
 * Format duration in seconds to readable string
 */
export const formatDuration = (seconds) => {
    if (!seconds) return '0m'
    const h = Math.floor(seconds / 3600)
    const m = Math.floor((seconds % 3600) / 60)
    const s = seconds % 60
    if (h > 0) return `${h}h ${m}m`
    if (m > 0) return `${m}m ${s}s`
    return `${s}s`
}

/**
 * Format large numbers
 */
export const formatNumber = (num) => {
    if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`
    if (num >= 1000) return `${(num / 1000).toFixed(1)}K`
    return num?.toString() || '0'
}

/**
 * Get initials from name
 */
export const getInitials = (name) => {
    if (!name) return '?'
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
}

/**
 * Get gradient color based on score
 */
export const getScoreColor = (score) => {
    if (score >= 80) return { text: 'text-green-600', bg: 'bg-green-100', border: 'border-green-200' }
    if (score >= 60) return { text: 'text-yellow-600', bg: 'bg-yellow-100', border: 'border-yellow-200' }
    if (score >= 40) return { text: 'text-orange-600', bg: 'bg-orange-100', border: 'border-orange-200' }
    return { text: 'text-red-600', bg: 'bg-red-100', border: 'border-red-200' }
}

/**
 * Get focus ring color
 */
export const getFocusRingColor = (score) => {
    if (score >= 80) return 'ring-green-400'
    if (score >= 60) return 'ring-yellow-400'
    return 'ring-red-400'
}

/**
 * Calculate XP needed for next level
 */
export const xpForLevel = (level) => level * level * 100

/**
 * Get percentage for progress bar
 */
export const getProgressPercent = (current, max) => Math.min(100, Math.round((current / max) * 100))

/**
 * Generate random ID
 */
export const generateId = (prefix = 'id') => `${prefix}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`

/**
 * Clamp value between min and max
 */
export const clamp = (value, min, max) => Math.min(Math.max(value, min), max)

/**
 * Debounce function
 */
export const debounce = (fn, delay) => {
    let timer
    return (...args) => {
        clearTimeout(timer)
        timer = setTimeout(() => fn(...args), delay)
    }
}

/**
 * Deep clone object
 */
export const deepClone = (obj) => JSON.parse(JSON.stringify(obj))

/**
 * Format relative time
 */
export const timeAgo = (timestamp) => {
    const diff = Date.now() - timestamp
    const minutes = Math.floor(diff / 60000)
    const hours = Math.floor(diff / 3600000)
    const days = Math.floor(diff / 86400000)
    if (days > 0) return `${days}d ago`
    if (hours > 0) return `${hours}h ago`
    if (minutes > 0) return `${minutes}m ago`
    return 'Just now'
}

/**
 * Truncate text
 */
export const truncate = (text, max = 100) => {
    if (!text || text.length <= max) return text || ''
    return text.slice(0, max) + '...'
}

/**
 * Copy to clipboard
 */
export const copyToClipboard = async (text) => {
    try {
        await navigator.clipboard.writeText(text)
        return true
    } catch {
        const el = document.createElement('textarea')
        el.value = text
        document.body.appendChild(el)
        el.select()
        document.execCommand('copy')
        document.body.removeChild(el)
        return true
    }
}

/**
 * Get week dates
 */
export const getWeekDates = () => {
    const today = new Date()
    return Array.from({ length: 7 }, (_, i) => {
        const d = new Date(today)
        d.setDate(today.getDate() - 6 + i)
        return {
            date: d,
            label: d.toLocaleDateString('en-US', { weekday: 'short' }),
            day: d.getDate(),
        }
    })
}

/**
 * Theme toggle utility
 */
export const toggleTheme = () => {
    const root = document.documentElement
    root.classList.remove('dark')
    localStorage.setItem('theme', 'light')
}

export const initTheme = () => {
    document.documentElement.classList.remove('dark')
    localStorage.setItem('theme', 'light')
}

/**
 * Validate email
 */
export const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)

/**
 * Password strength checker
 */
export const checkPasswordStrength = (password) => {
    let strength = 0
    if (password.length >= 8) strength++
    if (/[A-Z]/.test(password)) strength++
    if (/[a-z]/.test(password)) strength++
    if (/[0-9]/.test(password)) strength++
    if (/[^A-Za-z0-9]/.test(password)) strength++
    const labels = ['Very Weak', 'Weak', 'Fair', 'Good', 'Strong']
    const colors = ['red', 'orange', 'yellow', 'green', 'emerald']
    return { strength, label: labels[strength - 1] || 'Very Weak', color: colors[strength - 1] || 'red' }
}

/**
 * Get rank based on level
 */
export const getRankByLevel = (level) => {
    if (level >= 50) return { rank: 'S', title: 'National Hunter', color: '#ec4899' }
    if (level >= 30) return { rank: 'A', title: 'Elite Hunter', color: '#eab308' }
    if (level >= 20) return { rank: 'B', title: 'Veteran Hunter', color: '#a855f7' }
    if (level >= 10) return { rank: 'C', title: 'Advanced Hunter', color: '#3b82f6' }
    if (level >= 5) return { rank: 'D', title: 'Novice Hunter', color: '#22c55e' }
    return { rank: 'E', title: 'Beginner', color: '#6b7280' }
}
