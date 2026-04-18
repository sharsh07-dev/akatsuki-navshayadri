import { Sun, Moon } from 'lucide-react'
import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { toggleTheme, initTheme } from '../../utils'

const ThemeToggle = ({ className = '' }) => {
    const [isDark, setIsDark] = useState(() => {
        return document.documentElement.classList.contains('dark')
    })

    const handleToggle = () => {
        toggleTheme()
        setIsDark(prev => !prev)
    }

    return (
        <motion.button
            onClick={handleToggle}
            className={`relative w-12 h-6 rounded-full transition-colors duration-300 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 ${isDark ? 'bg-primary-600' : 'bg-gray-200'} ${className}`}
            aria-label="Toggle theme"
        >
            <motion.div
                className="absolute top-1 w-4 h-4 rounded-full flex items-center justify-center bg-white shadow-sm"
                animate={{ x: isDark ? 24 : 2 }}
                transition={{ type: 'spring', stiffness: 500, damping: 30 }}
            >
                {isDark
                    ? <Moon className="w-2.5 h-2.5 text-primary-600" />
                    : <Sun className="w-2.5 h-2.5 text-yellow-500" />
                }
            </motion.div>
        </motion.button>
    )
}

export default ThemeToggle
