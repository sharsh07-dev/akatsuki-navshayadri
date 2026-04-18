import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Mail, Lock, Eye, EyeOff, Zap, ArrowRight } from 'lucide-react'
import useAuthStore from '../../store/useAuthStore'
import Input from '../../components/ui/Input'
import Button from '../../components/ui/Button'
import { isValidEmail } from '../../utils'

const Login = () => {
    const [mode, setMode] = useState('password') // 'password' | 'otp'
    const [form, setForm] = useState({ email: '', password: '', otp: '' })
    const [showPassword, setShowPassword] = useState(false)
    const [errors, setErrors] = useState({})
    const [otpSent, setOtpSent] = useState(false)

    const { login, sendOTP, verifyOTP, isLoading, profile } = useAuthStore()
    const navigate = useNavigate()

    const set = (field) => (e) => setForm(f => ({ ...f, [field]: e.target.value }))

    const validate = () => {
        const errs = {}
        if (!form.email) errs.email = 'Email or Mobile is required'
        else if (form.email.length < 5) errs.email = 'Enter a valid email or mobile number'
        if (mode === 'password' && !form.password) errs.password = 'Password is required'
        setErrors(errs)
        return Object.keys(errs).length === 0
    }

    const handlePasswordLogin = async (e) => {
        e.preventDefault()
        if (!validate()) return
        const result = await login(form.email, form.password)
        if (result.success) {
            const p = result.profile
            if (!p?.onboardingCompleted) return navigate('/onboarding')
            const routes = { student: '/student/dashboard', mentor: '/mentor/dashboard', parent: '/parent/dashboard', admin: '/admin/dashboard' }
            navigate(routes[p?.role] || '/student/dashboard')
        }
    }

    const handleSendOTP = async () => {
        if (!form.email || form.email.length < 5) {
            setErrors({ email: 'Please enter a valid email or mobile number first' })
            return
        }
        const result = await sendOTP(form.email)
        if (result.success) setOtpSent(true)
    }

    const handleOTPLogin = async (e) => {
        e.preventDefault()
        if (!form.otp) return setErrors({ otp: 'Please enter the OTP' })
        const result = await verifyOTP(form.otp)
        if (result.success) {
            // After OTP verified, attempt login with stored session
            navigate('/student/dashboard')
        } else {
            setErrors({ otp: result.error })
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
                        className="text-5xl font-bold text-text-primary tracking-tight mb-6 leading-tight"
                    >
                        Adapt your <br />
                        <span className="text-[var(--accent-green)]">intelligence.</span>
                    </motion.h1>
                    <motion.p
                        initial={{ y: 20, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        transition={{ delay: 0.2 }}
                        className="text-text-secondary text-lg font-medium tracking-tight leading-relaxed mb-10"
                    >
                        The intelligent learning environment that seamlessly evolves with you.
                    </motion.p>

                    <motion.div
                        initial={{ y: 20, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        transition={{ delay: 0.3 }}
                        className="grid grid-cols-2 gap-4"
                    >
                        {[
                            { value: 'XP-DRIVEN', label: 'Ecosystem' },
                            { value: 'NEURAL', label: 'Adaptation' },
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
            <div className="flex-1 flex items-center justify-center p-8 z-10">
                <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ type: 'spring', damping: 25 }}
                    className="w-full max-w-md bg-glass border border-white/5 p-8 rounded-3xl shadow-2xl backdrop-blur-3xl"
                >
                    {/* Logo mobile */}
                    <div className="flex items-center gap-3 mb-10 lg:hidden">
                        <div className="w-10 h-10 bg-[var(--accent-green)] rounded-xl flex items-center justify-center shadow-glow-green">
                            <Zap className="w-6 h-6 text-bg-primary fill-bg-primary" />
                        </div>
                        <span className="font-poppins font-black text-2xl text-text-primary tracking-tighter">AdaptEd</span>
                    </div>

                    <div className="mb-10 text-center lg:text-left">
                        <h2 className="text-3xl font-bold text-text-primary tracking-tight mb-2">Authorize Access</h2>
                        <p className="text-text-secondary font-medium text-[15px] tracking-tight">Initialize security protocol</p>
                    </div>

                    {/* Mode toggle */}
                    <div className="flex bg-black/[0.04] p-1 rounded-full mb-8">
                        <button
                            className={`flex-1 py-2.5 rounded-full text-sm font-semibold tracking-tight transition-all ${mode === 'password' ? 'bg-white text-text-primary shadow-sm' : 'text-text-secondary hover:text-text-primary'}`}
                            onClick={() => { setMode('password'); setOtpSent(false); setErrors({}) }}
                        >
                            Terminal
                        </button>
                        <button
                            className={`flex-1 py-2.5 rounded-full text-sm font-semibold tracking-tight transition-all ${mode === 'otp' ? 'bg-white text-text-primary shadow-sm' : 'text-text-secondary hover:text-text-primary'}`}
                            onClick={() => { setMode('otp'); setErrors({}) }}
                        >
                            Neural OTP
                        </button>
                    </div>

                    <form onSubmit={mode === 'password' ? handlePasswordLogin : handleOTPLogin}
                        className="space-y-5"
                    >
                        <Input
                            id="login-email"
                            label="System Identification (Email or Mobile)"
                            type="text"
                            placeholder="agent@adapted.ai or Mobile No."
                            value={form.email}
                            onChange={set('email')}
                            error={errors.email}
                            icon={Mail}
                            required
                        />

                        {mode === 'password' && (
                            <div className="relative">
                                <Input
                                    id="login-password"
                                    label="Security Cipher (Password)"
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
                        )}

                        {mode === 'otp' && !otpSent && (
                            <Button
                                type="button"
                                onClick={handleSendOTP}
                                isLoading={isLoading}
                                className="w-full btn-primary"
                            >
                                TRANSMIT OTP
                            </Button>
                        )}

                        {mode === 'otp' && otpSent && (
                            <>
                                <div className="bg-[var(--accent-green)]/5 border border-accent-green/20 p-4 rounded-xl text-[10px] font-black uppercase tracking-widest text-[var(--accent-green)]">
                                    <p>⚡ SIGNAL TRANSMITTED. VERIFY CONSOLE.</p>
                                </div>
                                <Input
                                    id="login-otp"
                                    label="Verification Code"
                                    type="text"
                                    placeholder="000000"
                                    value={form.otp}
                                    onChange={set('otp')}
                                    error={errors.otp}
                                    maxLength={6}
                                    className="bg-white/5 border-white/10 text-[var(--accent-green)] font-black text-center text-xl tracking-[0.5em]"
                                />
                            </>
                        )}

                        {(mode === 'password' || (mode === 'otp' && otpSent)) && (
                            <Button
                                type="submit"
                                isLoading={isLoading}
                                className="w-full mt-6 btn-primary"
                                icon={ArrowRight}
                                iconPosition="right"
                            >
                                {mode === 'password' ? 'Access System' : 'Identity Verified'}
                            </Button>
                        )}
                    </form>

                    <div className="mt-8 text-center">
                        <p className="text-[13px] font-medium text-text-secondary tracking-tight">
                            New to AdaptEd?{' '}
                            <Link to="/register" className="text-[var(--focus-color)] hover:text-black font-semibold transition-colors">
                                Create an account
                            </Link>
                        </p>
                    </div>

                    {/* Quick Demo Redirects */}
                    <div className="mt-12 pt-8 border-t border-black/5">
                        <p className="text-center text-[11px] font-semibold text-text-muted uppercase tracking-wider mb-6">Demo Access</p>
                        <div className="grid grid-cols-2 gap-3">
                            {[
                                { role: 'student', label: 'Student' },
                                { role: 'mentor', label: 'Mentor' },
                                { role: 'parent', label: 'Parent' },
                                { role: 'admin', label: 'Admin' },
                            ].map(({ role, label }) => (
                                <button
                                    key={role}
                                    type="button"
                                    onClick={async () => {
                                        const { demoLogin } = useAuthStore.getState()
                                        const result = await demoLogin(role)
                                        if (result.success) {
                                            const routes = { student: '/student/dashboard', mentor: '/mentor/dashboard', parent: '/parent/dashboard', admin: '/admin/dashboard' }
                                            navigate(routes[role])
                                        }
                                    }}
                                    className="px-4 py-2.5 rounded-full bg-black/[0.03] hover:bg-black/[0.06] transition-all text-sm font-medium tracking-tight text-text-secondary hover:text-text-primary active:scale-95"
                                >
                                    {label}
                                </button>
                            ))}
                        </div>
                    </div>

                </motion.div>
            </div>
        </div>
    )
}

export default Login
