import { useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import useAuthStore from '../store/useAuthStore'

export const useAuth = () => {
    const store = useAuthStore()
    const navigate = useNavigate()

    useEffect(() => {
        const unsubscribe = store.init()
        return () => unsubscribe?.()
    }, [])

    const redirectByRole = useCallback((profile) => {
        if (!profile) return navigate('/login')
        if (!profile.onboardingCompleted) return navigate('/onboarding')
        const routes = {
            student: '/student/dashboard',
            mentor: '/mentor/dashboard',
            parent: '/parent/dashboard',
            admin: '/admin/dashboard',
        }
        navigate(routes[profile.role] || '/student/dashboard')
    }, [navigate])

    return {
        ...store,
        redirectByRole,
        isAuthenticated: !!store.user,
        isStudent: store.profile?.role === 'student',
        isMentor: store.profile?.role === 'mentor',
        isParent: store.profile?.role === 'parent',
        isAdmin: store.profile?.role === 'admin',
    }
}

export default useAuth
