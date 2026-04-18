import { motion } from 'framer-motion'

const Badge = ({ children, variant = 'green', size = 'md', icon: Icon, className = '' }) => {
    const variants = {
        green: 'badge-green',
        yellow: 'badge-yellow',
        blue: 'badge-blue',
        red: 'badge-red',
        ai: 'badge-ai',
        purple: 'badge-purple',
        gray: 'badge bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300',
    }

    const sizes = {
        sm: 'text-[10px] px-2 py-0.5',
        md: '',
        lg: 'text-sm px-3 py-1.5',
    }

    return (
        <motion.span
            className={`${variants[variant]} ${sizes[size]} ${className}`}
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
        >
            {Icon && <Icon className="w-3 h-3" />}
            {children}
        </motion.span>
    )
}

export default Badge
