import { lazy, Suspense, useEffect } from 'react'
// Modular Parent Dashboard Refresh
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { PageLoader } from './components/ui/Loader'
import ErrorBoundary from './components/ui/ErrorBoundary'
import DashboardLayout from './components/dashboard/DashboardLayout'
import { AttentionProvider } from './attention/AttentionContext'
import { LanguageProvider } from './context/LanguageContext'
import useAuthStore from './store/useAuthStore'

// Lazy loaded pages
const Login = lazy(() => import('./pages/auth/Login'))
const Register = lazy(() => import('./pages/auth/Register'))
const Onboarding = lazy(() => import('./pages/onboarding/Onboarding'))

// Student pages
const StudentDashboard = lazy(() => import('./pages/student/StudentDashboard'))
import AdapterQuiz from './pages/student/AdapterQuiz'
const Notes = lazy(() => import('./pages/student/Notes'))
const LinkedInAgent = lazy(() => import('./pages/student/LinkedInAgent'))
const LinkedInCallback = lazy(() => import('./pages/student/LinkedInCallback'))
const Community = lazy(() => import('./pages/student/Community'))
const Leaderboard = lazy(() => import('./pages/student/Leaderboard'))


// Mentor pages
const MentorDashboard = lazy(() => import('./pages/mentor/MentorDashboard'))
const MentorStudents = lazy(() => import('./pages/mentor/Students'))
const MentorSessions = lazy(() => import('./pages/mentor/Sessions'))
const StudentDetail = lazy(() => import('./pages/mentor/StudentDetail'))

// Parent pages
import ParentOverview from './pages/parent/ParentOverview'
import FocusAnalytics from './pages/parent/FocusAnalytics'
import ParentAlerts from './pages/parent/ParentAlerts'

// Admin pages
const AdminDashboard = lazy(() => import('./pages/admin/AdminDashboard'))

// Protected route guard
const ProtectedRoute = ({ children, allowedRoles }) => {
    const { user, profile, isInitialized, init } = useAuthStore()

    useEffect(() => {
        if (!isInitialized) {
            init()
        }
    }, [isInitialized, init])

    if (!isInitialized) return <PageLoader />
    if (!user) return <Navigate to="/login" replace />
    if (!profile?.onboardingCompleted) return <Navigate to="/onboarding" replace />
    if (allowedRoles && !allowedRoles.includes(profile?.role)) {
        const roleRoutes = {
            student: '/student/dashboard',
            mentor: '/mentor/dashboard',
            parent: '/parent/dashboard',
            admin: '/admin/dashboard',
        }
        return <Navigate to={roleRoutes[profile?.role] || '/login'} replace />
    }
    return children
}

const App = () => {
    return (
        <ErrorBoundary>
            <BrowserRouter>
                <LanguageProvider>
                    <AttentionProvider>
                        <Suspense fallback={<PageLoader />}>
                    <Routes>
                        {/* Public routes */}
                        <Route path="/login" element={<Login />} />
                        <Route path="/register" element={<Register />} />
                        <Route path="/onboarding" element={<Onboarding />} />
                        <Route path="/linkedin-callback" element={<LinkedInCallback />} />
                        <Route path="/" element={<Navigate to="/login" replace />} />

                        {/* Student routes */}
                        <Route
                            path="/student"
                            element={
                                <ProtectedRoute allowedRoles={['student']}>
                                    <DashboardLayout />
                                </ProtectedRoute>
                            }
                        >
                            <Route path="dashboard" element={<StudentDashboard />} />
                            <Route path="adapterquiz" element={<AdapterQuiz />} />

                            <Route path="notes" element={<Notes />} />
                            <Route path="linkedin" element={<LinkedInAgent />} />
                            <Route path="community" element={<Community />} />
                            <Route path="leaderboard" element={<Leaderboard />} />

                            <Route path="settings" element={<StudentDashboard />} />
                            <Route index element={<Navigate to="dashboard" replace />} />
                        </Route>

                        {/* Mentor routes */}
                        <Route
                            path="/mentor"
                            element={
                                <ProtectedRoute allowedRoles={['mentor']}>
                                    <DashboardLayout />
                                </ProtectedRoute>
                            }
                        >
                            <Route path="dashboard" element={<MentorDashboard />} />
                            <Route path="students" element={<MentorStudents />} />
                            <Route path="students/:studentId" element={<StudentDetail />} />
                            <Route path="sessions" element={<MentorSessions />} />
                            <Route path="community" element={<Community />} />
                            <Route path="settings" element={<MentorDashboard />} />
                            <Route index element={<Navigate to="dashboard" replace />} />
                        </Route>

                        <Route
                            path="/parent"
                            element={
                                <ProtectedRoute allowedRoles={['parent']}>
                                    <DashboardLayout />
                                </ProtectedRoute>
                            }
                        >
                            <Route path="dashboard" element={<ParentOverview />} />
                            <Route path="focus" element={<FocusAnalytics />} />
                            <Route path="alerts" element={<ParentAlerts />} />
                            <Route path="settings" element={<ParentOverview />} />
                            <Route index element={<Navigate to="dashboard" replace />} />
                        </Route>

                        {/* Admin routes */}
                        <Route
                            path="/admin"
                            element={
                                <ProtectedRoute allowedRoles={['admin']}>
                                    <DashboardLayout />
                                </ProtectedRoute>
                            }
                        >
                            <Route path="dashboard" element={<AdminDashboard />} />
                            <Route path="users" element={<AdminDashboard />} />
                            <Route path="ai-logs" element={<AdminDashboard />} />
                            <Route path="courses" element={<AdminDashboard />} />
                            <Route path="settings" element={<AdminDashboard />} />
                            <Route index element={<Navigate to="dashboard" replace />} />
                        </Route>

                        {/* Fallback */}
                        <Route path="*" element={<Navigate to="/login" replace />} />
                    </Routes>
                </Suspense>
                </AttentionProvider>
                </LanguageProvider>

                <Toaster
                    position="top-right"
                    toastOptions={{
                        className: 'font-inter !text-sm !rounded-2xl',
                        success: { iconTheme: { primary: '#16a34a', secondary: '#fff' } },
                        error: { iconTheme: { primary: '#ef4444', secondary: '#fff' } },
                    }}
                />
            </BrowserRouter>
        </ErrorBoundary>
    )
}

export default App
