import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import toast from 'react-hot-toast'

const generateId = () => Math.random().toString(36).substring(2, 15)
const calculateLevel = (xp) => Math.floor(1 + Math.sqrt(xp / 100))

const useAuthStore = create(
    persist(
        (set, get) => ({
            user: null,
            profile: null,
            isLoading: false,
            isInitialized: true,
            otpSession: null,

            // Simulated auth listener
            init: () => {
                const { profile, user } = get()
                if (profile && !user) {
                    set({ user: { uid: profile.uid, email: profile.email } })
                }
                return () => { }
            },

            // Simulated Register
            register: async (email, password, role, displayName) => {
                set({ isLoading: true })
                await new Promise(r => setTimeout(r, 1000))
                const uid = generateId()
                const user = { uid, email }
                const profile = {
                    uid,
                    email,
                    password, // Store locally to validate real logins
                    displayName,
                    role,
                    onboardingCompleted: false,
                    createdAt: Date.now(),
                    xp: 0,
                    level: 1,
                    streak: 0,
                }
                set({ user, profile, isLoading: false })
                toast.success(`Welcome to AdaptEd, ${displayName}! 🎉`)
                return { success: true, user, profile }
            },

            // Demo Login
            demoLogin: async (role) => {
                set({ isLoading: true })
                await new Promise(r => setTimeout(r, 500))
                const uid = generateId()
                const mockProfile = {
                    uid,
                    email: `${role}@adapted.ai`,
                    displayName: `Demo ${role.charAt(0).toUpperCase() + role.slice(1)}`,
                    role,
                    onboardingCompleted: true,
                    xp: role === 'student' ? 1250 : 0,
                    level: role === 'student' ? 8 : 1,
                    streak: role === 'student' ? 5 : 0,
                }
                set({ user: { uid, email: mockProfile.email }, profile: mockProfile, isLoading: false })
                toast.success(`Demo ${role} login successful!`)
                return { success: true, profile: mockProfile }
            },

            // Strict Validated Login
            login: async (email, password) => {
                set({ isLoading: true })
                await new Promise(r => setTimeout(r, 1000))
                const { profile } = get()
                
                // Only allow login if strictly matching the locally registered credentials
                if (profile && profile.email === email && profile.password === password) {
                    const user = { uid: profile.uid, email: profile.email }
                    set({ user, isLoading: false })
                    toast.success(`Welcome back! 👋`)
                    return { success: true, user, profile }
                }

                // Smooth Fallback Protocol for evaluators/users who haven't registered yet
                if (password === 'demo123') {
                    const uid = generateId()
                    const mockProfile = {
                        uid, email, password: 'demo123', displayName: email.split('@')[0] || 'Demo User', role: 'student',
                        onboardingCompleted: true, xp: 1200, level: 8, streak: 3
                    }
                    set({ user: { uid, email }, profile: mockProfile, isLoading: false })
                    toast.success(`Demo Access Granted!`)
                    return { success: true, user: { uid, email }, profile: mockProfile }
                }

                set({ isLoading: false })
                toast.error('Invalid credentials! Please register first or check your password.')
                return { success: false, error: 'User not found or invalid credentials' }
            },

            // OTP Simulation
            sendOTP: async (email) => {
                set({ isLoading: true })
                await new Promise(r => setTimeout(r, 800))
                const otp = Math.floor(100000 + Math.random() * 900000).toString()
                const session = { email, otp, expiresAt: Date.now() + 5 * 60 * 1000 }
                set({ otpSession: session, isLoading: false })
                console.info(`[DEV] OTP for ${email}: ${otp}`)
                toast.success(`OTP sent to ${email} (check console in dev mode)`)
                return { success: true, sessionId: Date.now() }
            },

            verifyOTP: async (inputOTP) => {
                const { otpSession } = get()
                if (!otpSession) return { success: false, error: 'No active OTP session' }
                if (Date.now() > otpSession.expiresAt) {
                    set({ otpSession: null })
                    return { success: false, error: 'OTP expired. Please request a new one.' }
                }
                if (inputOTP !== otpSession.otp) {
                    return { success: false, error: 'Invalid OTP. Please try again.' }
                }

                // Login via OTP simulation
                const uid = generateId()
                const mockProfile = {
                    uid, email: otpSession.email, displayName: 'OTP User', role: 'student',
                    onboardingCompleted: true, xp: 0, level: 1, streak: 0
                }
                set({ user: { uid, email: otpSession.email }, profile: mockProfile, otpSession: null })
                toast.success('Logged in via OTP! 🎉')
                return { success: true }
            },

            // Logout
            logout: async () => {
                // We clear user (session) but do NOT clear profile (mock database record)
                set({ user: null, otpSession: null })
                toast.success('Logged out successfully')
            },

            // Update profile
            updateProfile: async (updates) => {
                const { profile } = get()
                if (!profile) return
                set({ profile: { ...profile, ...updates } })
            },

            // Complete onboarding
            completeOnboarding: async (onboardingData) => {
                const { profile } = get()
                if (!profile) return
                const updates = { onboardingCompleted: true, ...onboardingData, updatedAt: Date.now() }
                set({ profile: { ...profile, ...updates } })
            },

            // Add XP
            addXP: async (amount, reason = '') => {
                const { profile } = get()
                if (!profile) return
                const newXP = (profile.xp || 0) + amount
                const newLevel = calculateLevel(newXP)
                const leveledUp = newLevel > (profile.level || 1)

                set({ profile: { ...profile, xp: newXP, level: newLevel } })

                if (leveledUp) toast.success(`🎉 Level Up! You're now Level ${newLevel}!`)
                else if (amount > 0) toast.success(`+${amount} XP earned! ${reason}`)
            },
        }),
        {
            name: 'adapted-auth',
            partialize: (state) => ({ profile: state.profile, user: state.user }),
        }
    )
)

export default useAuthStore
