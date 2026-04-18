import { forwardRef } from 'react'
import { AlertCircle, CheckCircle } from 'lucide-react'

const Input = forwardRef(({
    label,
    error,
    hint,
    success,
    icon: Icon,
    className = '',
    wrapperClassName = '',
    type = 'text',
    required,
    ...props
}, ref) => {
    const inputClass = `input-field ${error ? 'error' : ''} ${success ? 'success' : ''} ${Icon ? 'pl-10' : ''} ${className}`

    return (
        <div className={`flex flex-col space-y-1 ${wrapperClassName}`}>
            {label && (
                <label className="input-label">
                    {label}
                    {required && <span className="text-red-500 ml-1.5">*</span>}
                </label>
            )}
            <div className="relative group">
                {Icon && (
                    <div className="absolute left-4 top-1/2 -translate-y-1/2 text-text-muted group-focus-within:text-accent-green transition-colors">
                        <Icon className="w-4 h-4" />
                    </div>
                )}
                <input
                    ref={ref}
                    type={type}
                    className={inputClass}
                    aria-invalid={!!error}
                    aria-describedby={error ? `${props.id}-error` : hint ? `${props.id}-hint` : undefined}
                    {...props}
                />
                {error && (
                    <div className="absolute right-4 top-1/2 -translate-y-1/2 text-red-500">
                        <AlertCircle className="w-4 h-4" />
                    </div>
                )}
                {success && !error && (
                    <div className="absolute right-4 top-1/2 -translate-y-1/2 text-accent-green">
                        <CheckCircle className="w-4 h-4" />
                    </div>
                )}
            </div>
            {error && <p id={`${props.id}-error`} className="input-error flex items-center gap-1.5"><AlertCircle className="w-3 h-3" />{error}</p>}
            {hint && !error && <p id={`${props.id}-hint`} className="input-hint">{hint}</p>}
        </div>
    )
})

Input.displayName = 'Input'
export default Input
