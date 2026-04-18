import { motion } from 'framer-motion'

const ProgressBar = ({
    value = 0,
    max = 100,
    variant = 'green',
    size = 'md',
    showLabel = false,
    label,
    animated = true,
    className = '',
}) => {
    const percent = Math.min(100, Math.round((value / max) * 100))

    const variants = {
        green: 'progress-fill',
        blue: 'progress-fill',
        yellow: 'h-full rounded-full bg-[#F59E0B]',
        red: 'h-full rounded-full bg-[#EF4444]',
        purple: 'h-full rounded-full bg-[#A9A0D8]',
    }

    const sizes = {
        xs: 'h-1',
        sm: 'h-1.5',
        md: 'h-2',
        lg: 'h-3',
        xl: 'h-4',
    }

    return (
        <div className={`w-full ${className}`}>
            {(showLabel || label) && (
                <div className="flex justify-between items-center mb-1.5">
                    {label && <span className="text-sm font-inter font-medium text-gray-700 dark:text-gray-300">{label}</span>}
                    {showLabel && <span className="text-sm font-inter text-gray-500 dark:text-gray-400">{percent}%</span>}
                </div>
            )}
            <div className={`progress-bar ${sizes[size]}`} role="progressbar" aria-valuenow={value} aria-valuemax={max}>
                <motion.div
                    className={variants[variant]}
                    initial={animated ? { width: 0 } : { width: `${percent}%` }}
                    animate={{ width: `${percent}%` }}
                    transition={{ duration: 1.2, ease: 'easeOut', delay: 0.1 }}
                />
            </div>
        </div>
    )
}

export default ProgressBar
