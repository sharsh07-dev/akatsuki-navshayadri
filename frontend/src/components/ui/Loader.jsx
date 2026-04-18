import { motion } from 'framer-motion'

// Shimmer skeleton loader
export const Skeleton = ({ className = '', lines = 1 }) => {
    if (lines > 1) {
        return (
            <div className="flex flex-col gap-2">
                {Array.from({ length: lines }).map((_, i) => (
                    <div
                        key={i}
                        className={`shimmer rounded-lg h-4 ${i === lines - 1 ? 'w-2/3' : 'w-full'} ${className}`}
                    />
                ))}
            </div>
        )
    }
    return <div className={`shimmer rounded-lg ${className}`} />
}

// Full card skeleton
export const CardSkeleton = ({ className = '' }) => (
    <div className={`card p-5 ${className}`}>
        <Skeleton className="h-5 w-1/2 mb-3" />
        <Skeleton lines={3} />
        <div className="mt-4 flex gap-2">
            <Skeleton className="h-8 w-20" />
            <Skeleton className="h-8 w-16" />
        </div>
    </div>
)

// AI thinking indicator
export const AIThinking = ({ message = 'AI is thinking...' }) => (
    <motion.div
        className="flex items-center gap-3 px-4 py-3 glass-card"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
    >
        <div className="flex gap-1">
            {[0, 1, 2].map(i => (
                <motion.div
                    key={i}
                    className="w-2 h-2 rounded-full bg-primary-500"
                    animate={{ y: [0, -6, 0], opacity: [0.5, 1, 0.5] }}
                    transition={{ duration: 1, repeat: Infinity, delay: i * 0.15 }}
                />
            ))}
        </div>
        <span className="text-sm text-gray-500 dark:text-gray-400 font-inter animate-pulse-soft">{message}</span>
    </motion.div>
)

// Page loading spinner
export const PageLoader = () => (
    <div className="fixed inset-0 flex items-center justify-center bg-white dark:bg-dark-bg z-50">
        <motion.div
            className="flex flex-col items-center gap-4"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
        >
            <div className="relative w-16 h-16">
                <div className="absolute inset-0 rounded-full border-4 border-primary-100 dark:border-primary-900" />
                <div className="absolute inset-0 rounded-full border-4 border-t-primary-600 border-r-transparent border-b-transparent border-l-transparent animate-spin" />
                <div className="absolute inset-2 rounded-full bg-ai-gradient opacity-20 animate-pulse" />
            </div>
            <div className="text-center">
                <p className="font-poppins font-bold text-gray-900 dark:text-white text-lg">AdaptEd</p>
                <p className="text-sm text-gray-400 font-inter">Loading your experience...</p>
            </div>
        </motion.div>
    </div>
)

export default Skeleton
