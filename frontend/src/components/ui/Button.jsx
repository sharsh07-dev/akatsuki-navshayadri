import { motion } from 'framer-motion'
import { Loader2 } from 'lucide-react'

const Button = ({
    children,
    variant = 'primary',
    size = 'md',
    isLoading = false,
    icon: Icon,
    iconPosition = 'left',
    disabled,
    className = '',
    onClick,
    type = 'button',
    ...props
}) => {
    const variants = {
        primary: 'btn-primary',
        secondary: 'btn-secondary',
        ghost: 'btn-ghost',
        ai: 'btn-ai',
        danger: 'btn-danger',
    }

    const sizes = {
        sm: 'px-4 py-2 text-xs rounded-xl',
        md: '',
        lg: 'px-8 py-4 text-base rounded-2xl',
    }

    const isDisabled = disabled || isLoading

    return (
        <motion.button
            type={type}
            className={`${variants[variant]} ${sizes[size]} ${className} ${isDisabled ? 'opacity-60 cursor-not-allowed' : ''}`}
            onClick={isDisabled ? undefined : onClick}
            whileHover={isDisabled ? {} : { scale: 1.02 }}
            whileTap={isDisabled ? {} : { scale: 0.98 }}
            disabled={isDisabled}
            {...props}
        >
            {isLoading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
            ) : Icon && iconPosition === 'left' ? (
                <Icon className="w-4 h-4" />
            ) : null}
            {children}
            {!isLoading && Icon && iconPosition === 'right' && <Icon className="w-4 h-4" />}
        </motion.button>
    )
}

export default Button
