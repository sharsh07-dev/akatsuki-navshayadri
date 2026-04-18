import { useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
    LayoutDashboard, BookOpen, Map, FileText, Linkedin, Users,
    Trophy, ChevronLeft, ChevronRight, LogOut, Settings,
    GraduationCap, Calendar, Activity, Bell, Terminal, Zap,
    User, ShieldAlert
} from 'lucide-react'
import useAuthStore from '../../store/useAuthStore'
import ThemeToggle from '../ui/ThemeToggle'
import { getInitials, getRankByLevel } from '../../utils'
import { STUDENT_NAV, MENTOR_NAV, PARENT_NAV, ADMIN_NAV, getRankByLevel as getRank } from '../../constants'
import ProgressBar from '../ui/ProgressBar'
import { xpForLevel } from '../../utils'
import { useLanguage } from '../../context/LanguageContext'

const ICON_MAP = {
    LayoutDashboard, BookOpen, Map, FileText, Linkedin, Users,
    Trophy, GraduationCap, Calendar, Activity, Bell, Terminal, Zap, ShieldAlert
}

const NAV_BY_ROLE = {
    student: STUDENT_NAV,
    mentor: MENTOR_NAV,
    parent: PARENT_NAV,
    admin: ADMIN_NAV,
}

const Sidebar = () => {
    const [collapsed, setCollapsed] = useState(false)
    const { profile, logout } = useAuthStore()
    const { t, ln } = useLanguage()
    const navigate = useNavigate()

    const role = profile?.role || 'student'
    const navItems = NAV_BY_ROLE[role] || STUDENT_NAV
    const xp = profile?.xp || 0
    const level = profile?.level || 1
    const rank = getRankByLevel(level)
    const xpNeeded = xpForLevel(level + 1)
    const xpProgress = Math.min(100, Math.round((xp / xpNeeded) * 100))

    const handleLogout = async () => {
        await logout()
        navigate('/login')
    }

    return (
        <motion.aside
            animate={{ width: collapsed ? 72 : 260 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="flex flex-col h-full bg-white border-r border-border-main overflow-hidden relative z-20"
        >
            {/* Logo area */}
            <div className={`flex items-center gap-3 p-5 ${collapsed ? 'justify-center' : ''}`}>
                <div className="w-10 h-10 rounded-xl bg-[#FF8A5B] flex items-center justify-center flex-shrink-0 shadow-lg shadow-[#FF8A5B]/20">
                    <Zap className="w-6 h-6 text-white fill-white" />
                </div>
                <AnimatePresence>
                    {!collapsed && (
                        <motion.div
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -10 }}
                            className="overflow-hidden"
                        >
                            <span className="font-poppins font-bold text-text-primary text-xl tracking-tight">AdaptEd</span>
                            <span className="text-[10px] text-[#FF8A5B] font-bold uppercase tracking-widest block -mt-1">Premium AI</span>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            {/* Profile compact */}
            <div className={`flex items-center gap-3 px-3 py-3 mx-3 rounded-xl bg-[#F5F5F7] border border-black/[0.05] mb-4 ${collapsed ? 'justify-center' : ''}`}>
                <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center text-sm font-bold text-white flex-shrink-0 shadow-md"
                    style={{ background: `linear-gradient(135deg, ${rank.color}, #FF8A5B)` }}
                >
                    {getInitials(profile?.displayName)}
                </div>
                <AnimatePresence>
                    {!collapsed && (
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="flex-1 overflow-hidden"
                        >
                            <p className="text-sm font-bold text-text-primary truncate">
                                {profile?.displayName || 'Student'}
                            </p>
                            <div className="flex items-center gap-1.5">
                                <span className="text-[10px] font-bold uppercase" style={{ color: rank.color }}>
                                    {rank.rank}
                                </span>
                                <span className="text-[10px] text-text-secondary truncate">{t.level}.{ln(level)}</span>
                            </div>
                            <div className="h-1 w-full bg-black/[0.1] rounded-full mt-2 overflow-hidden">
                                <div 
                                    className="h-full bg-[#FF8A5B]" 
                                    style={{ width: `${xpProgress}%` }}
                                />
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            {/* Navigation */}
            <nav className="flex-1 px-3 space-y-1 overflow-y-auto scrollbar-hide">
                {navItems.map((item) => {
                    const Icon = ICON_MAP[item.icon] || LayoutDashboard
                    const localizedLabel = t[item.key] || item.label
                    return (
                        <NavLink
                            key={item.path}
                            to={item.path}
                            className={({ isActive }) =>
                                `flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all font-bold tracking-tight ${isActive ? 'bg-[#FF8A5B]/10 text-[#FF8A5B]' : 'text-text-secondary hover:bg-black/[0.02] hover:text-text-primary'} ${collapsed ? 'justify-center px-0' : ''}`
                            }
                            title={collapsed ? localizedLabel : undefined}
                        >
                            <Icon className="w-5 h-5 flex-shrink-0" />
                            <AnimatePresence>
                                {!collapsed && (
                                    <motion.span
                                        initial={{ opacity: 0, x: -5 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        exit={{ opacity: 0, x: -5 }}
                                        className="text-sm"
                                    >
                                        {localizedLabel}
                                    </motion.span>
                                )}
                            </AnimatePresence>
                        </NavLink>
                    )
                })}
            </nav>

            {/* Bottom actions */}
            <div className={`px-4 pb-6 flex ${collapsed ? 'flex-col items-center' : 'flex-row items-center justify-between'} gap-2`}>
                {!collapsed ? (
                    <>
                        <button
                            onClick={() => navigate(`/${role}/settings`)}
                            className="flex items-center gap-2 text-sm font-bold text-text-secondary hover:text-text-primary transition-all"
                        >
                            <Settings className="w-4 h-4" /> {t.settings}
                        </button>
                        <button
                            onClick={handleLogout}
                            className="flex items-center gap-2 text-sm font-bold text-red-500 hover:text-red-600 transition-all"
                        >
                            <LogOut className="w-4 h-4" /> {t.logout}
                        </button>
                    </>
                ) : (
                    <div className="flex flex-col gap-4">
                        <Settings className="w-5 h-5 text-text-secondary cursor-pointer" onClick={() => navigate(`/${role}/settings`)} />
                        <LogOut className="w-5 h-5 text-red-500 cursor-pointer" onClick={handleLogout} />
                    </div>
                )}
            </div>

            {/* Collapse toggle */}
            <button
                onClick={() => setCollapsed(c => !c)}
                className="absolute -right-3 top-24 w-7 h-7 bg-white border border-border-main rounded-lg flex items-center justify-center shadow-sm hover:border-[#FF8A5B] transition-all z-30"
                aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            >
                {collapsed ? <ChevronRight className="w-4 h-4 text-[#FF8A5B]" /> : <ChevronLeft className="w-4 h-4 text-[#FF8A5B]" />}
            </button>
        </motion.aside>
    )
}

export default Sidebar
