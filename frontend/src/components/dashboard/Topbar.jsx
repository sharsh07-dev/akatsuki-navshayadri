import { Bell, Search, User } from 'lucide-react'
import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import useAuthStore from '../../store/useAuthStore'
import { getInitials } from '../../utils'
import Badge from '../ui/Badge'
import { useLanguage } from '../../context/LanguageContext'

const Topbar = ({ title = '' }) => {
    const { profile } = useAuthStore()
    const { t } = useLanguage()
    const [search, setSearch] = useState('')
    const [showNotifications, setShowNotifications] = useState(false)

    const mockNotifications = [
        { id: 1, msg: 'Your attention score dropped below 50%', type: 'warning', time: '2m ago' },
        { id: 2, msg: 'Quiz results available for "React Hooks"', type: 'info', time: '15m ago' },
        { id: 3, msg: 'New mentor session booked!', type: 'success', time: '1h ago' },
    ]

    return (
        <header className="h-20 bg-white shadow-sm border-b border-border-main flex items-center px-8 gap-6 sticky top-0 z-40">
            {/* Page title */}
            <div className="flex-1">
                <h1 className="text-xl font-black text-text-primary tracking-tight uppercase">{title}</h1>
            </div>

            {/* Search */}
            <div className="relative hidden md:block">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
                <input
                    type="text"
                    placeholder={t.search}
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                    className="pl-10 pr-4 py-2.5 rounded-xl border border-border-main bg-bg-secondary text-sm font-bold text-text-primary w-64 focus:outline-none focus:border-[#FF8A5B] transition-all duration-300 placeholder:text-text-muted"
                />
            </div>

            {/* Notifications */}
            <div className="relative">
                <button
                    onClick={() => setShowNotifications(s => !s)}
                    className="p-2.5 rounded-xl bg-bg-secondary border border-border-main hover:bg-gray-100 text-text-secondary hover:text-text-primary transition-all relative"
                    aria-label="Notifications"
                >
                    <Bell className="w-5 h-5" />
                    <span className="absolute top-2 right-2 w-2 h-2 bg-[#FF8A5B] rounded-full shadow-md shadow-[#FF8A5B]/40" />
                </button>

                <AnimatePresence>
                    {showNotifications && (
                        <motion.div
                            initial={{ opacity: 0, y: 10, scale: 0.95 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: 10, scale: 0.95 }}
                            className="absolute right-0 top-14 w-80 card border border-border shadow-2xl z-50 p-0 overflow-hidden"
                            onClick={e => e.stopPropagation()}
                        >
                            <div className="p-4 border-b border-border bg-white/5">
                                <h3 className="text-sm font-black text-text-primary uppercase tracking-wider">Intelligence Alerts</h3>
                            </div>
                            <div className="divide-y divide-border/50 max-h-80 overflow-y-auto">
                                {mockNotifications.map(n => (
                                    <div key={n.id} className="p-4 hover:bg-white/5 transition-colors cursor-pointer group">
                                        <p className="text-xs text-text-secondary font-bold group-hover:text-text-primary">{n.msg}</p>
                                        <p className="text-[10px] text-text-muted mt-1.5 uppercase font-black">{n.time}</p>
                                    </div>
                                ))}
                            </div>
                            <div className="p-3 bg-bg-secondary text-center border-t border-border-main">
                                <button className="text-[10px] text-[#FF8A5B] font-bold uppercase tracking-widest hover:text-[#FF9E75] transition-colors">Archive All Notifications</button>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            {/* Avatar */}
            <div className="flex items-center gap-3 pl-4 border-l border-border-main">
                <div className="w-9 h-9 rounded-xl bg-[#FF8A5B] flex items-center justify-center text-sm font-bold text-white shadow-soft">
                    {getInitials(profile?.displayName)}
                </div>
                <div className="hidden lg:block">
                    <p className="text-sm font-bold text-text-primary leading-tight">{profile?.displayName}</p>
                    <p className="text-[10px] text-[#FF8A5B] font-bold uppercase tracking-widest">{profile?.role}</p>
                </div>
            </div>
        </header>
    )
}

export default Topbar
