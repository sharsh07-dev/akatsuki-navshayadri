import { Outlet, useLocation } from 'react-router-dom'
import Sidebar from './Sidebar'
import Topbar from './Topbar'
import { Toaster } from 'react-hot-toast'
import { useAttention } from '../../attention/AttentionContext'
import AttentionIndicator from '../../attention/AttentionIndicator'
import { useEffect } from 'react'

const PAGE_TITLES = {
    '/student/dashboard': 'Dashboard',
    '/student/adapterquiz': 'Adapter Quiz — AI Powered',

    '/student/notes': 'Notes Library',
    '/student/linkedin': 'LinkedIn Agent',
    '/student/community': 'Community',
    '/student/leaderboard': 'Leaderboard',
    '/mentor/dashboard': 'Mentor Dashboard',
    '/mentor/students': 'My Students',
    '/mentor/sessions': 'Sessions',
    '/parent/dashboard': 'Overview',
    '/parent/focus': 'Focus Analytics',
    '/admin/dashboard': 'Admin Panel',
    '/admin/users': 'User Management',
}

const DashboardLayout = () => {
    const location = useLocation()
    const title = PAGE_TITLES[location.pathname] || 'AdaptEd'
    const { startAttentionTracking, stopAttentionTracking } = useAttention()

    return (
        <div className="flex h-screen bg-[#F5F6F8] overflow-hidden relative">
            {/* Subtle Texture */}
            <div className="absolute inset-0 opacity-[0.03] pointer-events-none bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] z-0" />
            
            <div className="relative z-10 flex w-full h-full overflow-hidden">
                <Sidebar />
                <div className="flex-1 flex flex-col overflow-hidden">
                    <Topbar title={title} />
                    <main className="flex-1 overflow-y-auto p-8 scrollbar-thin">
                        <Outlet />
                    </main>
                </div>
            </div>

            <Toaster
                position="top-right"
                toastOptions={{
                    className: 'font-inter !text-sm !bg-white !text-[#1A1A1A] !border !border-border-main !rounded-xl !shadow-lg !font-semibold',
                    success: { 
                        iconTheme: { primary: '#FF8A5B', secondary: '#fff' },
                        style: { color: '#000' }
                    },
                    error: { 
                        iconTheme: { primary: '#ef4444', secondary: '#fff' },
                        style: { background: '#FEF2F2', color: '#991B1B', border: '1px solid #FEE2E2' }
                    },
                }}
            />

            {/* Strictly managed visibility: Only appears when learning starts */}
            <AttentionIndicator />
        </div>
    )
}

export default DashboardLayout
