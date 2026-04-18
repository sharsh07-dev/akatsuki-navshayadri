import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Mail, Lock, User, Eye, EyeOff, Zap, ArrowRight, GraduationCap } from 'lucide-react'
import useAuthStore from '../../store/useAuthStore'
import Input from '../../components/ui/Input'
import Button from '../../components/ui/Button'
import { isValidEmail, checkPasswordStrength } from '../../utils'
import { ROLES } from '../../constants'

const ROLE_OPTIONS = [
    { value: ROLES.STUDENT, label: 'Student', icon: '🎓', desc: 'I want to learn' },
    { value: ROLES.MENTOR, label: 'Mentor', icon: '🧑‍🏫', desc: 'I teach and guide' },
    { value: ROLES.PARENT, label: 'Parent', icon: '👨‍👩‍👦', desc: 'I monitor progress' },
    { value: ROLES.ADMIN, label: 'Admin', icon: '⚙️', desc: 'Platform management' },
]

const Register = () => {
    const [form, setForm] = useState({ name: '', email: '', password: '', role: ROLES.STUDENT })
    const [showPassword, setShowPassword] = useState(false)
    const [errors, setErrors] = useState({})
    const { register, isLoading } = useAuthStore()
    const navigate = useNavigate()

    const set = (field) => (e) => setForm(f => ({ ...f, [field]: e.target.value }))
    const setField = (field, val) => setForm(f => ({ ...f, [field]: val }))

    const passwordStrength = checkPasswordStrength(form.password)

    const validate = () => {
        const errs = {}
        if (!form.name.trim()) errs.name = 'Full name is required'
        if (!form.email) errs.email = 'Email or Mobile is required'
        else if (form.email.length < 5) errs.email = 'Please enter a valid email or mobile number'
        if (!form.password) errs.password = 'Password is required'
        else if (form.password.length < 6) errs.password = 'Password must be at least 6 characters'
        setErrors(errs)
        return Object.keys(errs).length === 0
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        if (!validate()) return
        const result = await register(form.email, form.password, form.role, form.name)
        if (result.success) {
            navigate('/onboarding')
        }
    }

    return (
        <div className="min-h-screen flex bg-primary relative overflow-hidden app-grid-bg">
            {/* Ambient background orbs */}
            <div className="bg-orbs" aria-hidden="true">
                <div className="bg-orb bg-orb-1 opacity-20" />
                <div className="bg-orb bg-orb-2 opacity-10" />
            </div>

            {/* Left panel */}
            <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden items-center justify-center p-12 border-r border-white/5">
                <div className="absolute inset-0 bg-gradient-to-br from-accent-green/10 via-transparent to-transparent opacity-50" />
                
                <div className="relative text-text-primary text-left max-w-md">
                    <motion.div
                        initial={{ y: -20, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        className="w-16 h-16 bg-[var(--accent-green)] rounded-2xl flex items-center justify-center mb-8 shadow-glow-green"
                    >
                        <Zap className="w-8 h-8 text-bg-primary fill-bg-primary" />
                    </motion.div>
                    <motion.h1
                        initial={{ y: 20, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        transition={{ delay: 0.1 }}
                        className="text-4xl font-bold text-text-primary tracking-tight mb-4 leading-tight"
                    >
                        Start Your <br />
                        <span className="text-[var(--accent-green)]">Journey.</span>
                    </motion.h1>
                    <motion.p
                        initial={{ y: 20, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        transition={{ delay: 0.2 }}
                        className="text-text-secondary text-[17px] font-medium tracking-tight leading-relaxed mb-10"
                    >
                        Powered by AI that understands your learning style — designed to make you unstoppable.
                    </motion.p>

                    <motion.div
                        initial={{ y: 20, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        transition={{ delay: 0.3 }}
                        className="grid grid-cols-2 gap-4"
                    >
                        {[
                            { value: 'AI-DNA', label: 'Analysis' },
                            { value: 'GAZE', label: 'Tracking' },
                            { value: 'NEURAL', label: 'Adaptation' },
                            { value: 'XP', label: 'Ecosystem' },
                        ].map(({ value, label }) => (
                            <div key={label} className="bg-white/5 border border-white/5 rounded-2xl p-5 backdrop-blur-xl">
                                <p className="text-xl font-bold text-[var(--accent-green)] leading-none mb-1">{value}</p>
                                <p className="text-text-secondary text-xs font-medium tracking-tight mb-0">{label}</p>
                            </div>
                        ))}
                    </motion.div>
                </div>
            </div>

            {/* Right panel */}
            <div className="flex-1 flex items-center justify-center p-8 z-10 overflow-y-auto">
                <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ type: 'spring', damping: 25 }}
                    className="w-full max-w-md bg-glass border border-white/5 p-8 rounded-3xl shadow-2xl backdrop-blur-3xl my-8"
                >
                    {/* Logo mobile */}
                    <div className="flex items-center gap-3 mb-10 lg:hidden">
                        <div className="w-10 h-10 bg-[var(--accent-green)] rounded-xl flex items-center justify-center shadow-glow-green">
                            <Zap className="w-6 h-6 text-bg-primary fill-bg-primary" />
                        </div>
                        <span className="font-poppins font-black text-2xl text-text-primary tracking-tighter">AdaptEd</span>
                    </div>

                    <div className="mb-10 text-center lg:text-left">
                        <h2 className="text-3xl font-bold text-text-primary tracking-tight mb-2">Create Account</h2>
                        <p className="text-text-secondary font-medium text-[15px] tracking-tight">Join 10,000+ learners today</p>
                    </div>

                    {/* Role selector */}
                    <div className="mb-6">
                        <label className="text-sm font-semibold tracking-tight text-text-primary mb-3 block">I am a...</label>
                        <div className="grid grid-cols-2 gap-3">
                            {ROLE_OPTIONS.map(r => (
                                <button
                                    key={r.value}
                                    type="button"
                                    onClick={() => setField('role', r.value)}
                                    className={`flex flex-col items-start gap-1 p-4 rounded-2xl border transition-all text-left
                                        ${form.role === r.value
                                            ? 'bg-[#0066CC]/[0.03] border-[#0066CC]/40 ring-1 ring-[#0066CC]/20'
                                            : 'bg-white border-black/[0.08] hover:border-black/20'
                                    }`}
                                >
                                    <div className="flex items-center justify-between w-full mb-1">
                                        <span className="text-2xl">{r.icon}</span>
                                        {form.role === r.value && <div className="w-2.5 h-2.5 rounded-full bg-[#0066CC]" />}
                                    </div>
                                    <p className={`text-[15px] font-semibold tracking-tight ${form.role === r.value ? 'text-[#0066CC]' : 'text-text-primary'}`}>{r.label}</p>
                                    <p className="text-[13px] text-text-secondary font-medium tracking-tight">{r.desc}</p>
                                </button>
                            ))}
                        </div>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-5">
                        <Input
                            id="reg-name"
                            label="Full Name"
                            type="text"
                            placeholder="John Doe"
                            value={form.name}
                            onChange={set('name')}
                            error={errors.name}
                            icon={User}
                            required
                        />
                        <Input
                            id="reg-email"
                            label="Email Address or Mobile Number"
                            type="text"
                            placeholder="you@example.com or mobile"
                            value={form.email}
                            onChange={set('email')}
                            error={errors.email}
                            icon={Mail}
                            required
                        />
                        <div className="relative">
                            <Input
                                id="reg-password"
                                label="Password"
                                type={showPassword ? 'text' : 'password'}
                                placeholder="••••••••"
                                value={form.password}
                                onChange={set('password')}
                                error={errors.password}
                                icon={Lock}
                                required
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword(s => !s)}
                                className="absolute right-4 top-[38px] text-text-muted hover:text-[var(--accent-green)] transition-colors z-20"
                            >
                                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                            </button>
                        </div>

                        {/* Password strength */}
                        {form.password && (
                            <div className="mt-1">
                                <div className="h-1 bg-white/5 rounded-full overflow-hidden">
                                    <div
                                        className="h-full rounded-full transition-all duration-500"
                                        style={{
                                            width: `${(passwordStrength.strength / 5) * 100}%`,
                                            backgroundColor: passwordStrength.strength <= 1 ? '#ef4444' : passwordStrength.strength <= 2 ? '#f59e0b' : passwordStrength.strength <= 3 ? '#eab308' : '#39FF14',
                                        }}
                                    />
                                </div>
                                <p className="text-[12px] font-medium tracking-tight mt-2" style={{ color: passwordStrength.strength > 3 ? '#34C759' : '#FF9500' }}>
                                    Strength: {passwordStrength.label}
                                </p>
                            </div>
                        )}

                        <Button
                            type="submit"
                            isLoading={isLoading}
                            className="w-full mt-6 btn-primary"
                            icon={ArrowRight}
                            iconPosition="right"
                        >
                            Create Account
                        </Button>
                    </form>

                    <div className="mt-8 text-center pt-8 border-t border-black/5">
                        <p className="text-[13px] font-medium text-text-secondary tracking-tight">
                            Already have an account?{' '}
                            <Link to="/login" className="text-[var(--focus-color)] hover:text-black font-semibold transition-colors">
                                Sign in
                            </Link>
                        </p>
                    </div>

                    <p className="mt-6 text-center text-[12px] text-text-muted font-medium tracking-tight px-4 leading-relaxed">
                        By creating an account, you agree to our Terms of Service and Privacy Policy.
                    </p>
                </motion.div>
            </div>
        </div>
    )
}

export default Register
