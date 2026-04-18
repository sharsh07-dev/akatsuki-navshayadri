import { useEffect, useState, useCallback } from 'react'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import {
    BookOpen, Trophy, TrendingUp, Zap, Activity,
    ArrowRight, Star, Clock, Target, ChevronRight, Flame,
    FileText, Linkedin, Users, LayoutDashboard, Calendar,
    Phone, AlertTriangle, Send
} from 'lucide-react'
import toast from 'react-hot-toast'
import useAuthStore from '../../store/useAuthStore'
import ProgressBar from '../../components/ui/ProgressBar'
import Badge from '../../components/ui/Badge'


import { formatDate, formatNumber, xpForLevel, getRankByLevel } from '../../utils'
import useLearningStore from '../../store/useLearningStore'
import { ACHIEVEMENT_DEFINITIONS } from '../../constants'
import { ResponsiveContainer, LineChart, Line, Area, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts'
import { useLanguage } from '../../context/LanguageContext'

const fadeUp = { initial: { opacity: 0, y: 24 }, animate: { opacity: 1, y: 0 } }
const stagger = { animate: { transition: { staggerChildren: 0.07 } } }

const StatCard = ({ icon: Icon, label, value, subtext, trend }) => (
    <motion.div variants={fadeUp} className="bg-white border border-border-main rounded-xl p-6 shadow-soft hover:shadow-md transition-shadow">
        <div className="flex items-center justify-between mb-4">
            <div className="w-10 h-10 rounded-full flex items-center justify-center bg-[#FF8A5B]/[0.06] text-[#FF8A5B]">
                <Icon className="w-5 h-5" />
            </div>
            {trend && (
                <div className={`text-xs font-semibold px-2.5 py-1 rounded-full ${trend > 0 ? 'bg-[#22C55E]/10 text-[#22C55E]' : 'bg-[#EF4444]/10 text-[#EF4444]'}`}>
                    {trend > 0 ? 'Up' : 'Down'} {Math.abs(trend)}%
                </div>
            )}
        </div>
        <div>
            <p className="text-3xl font-bold text-text-primary tracking-tight leading-none mb-2">{value}</p>
            <p className="text-sm font-medium text-text-secondary">{label}</p>
            {subtext && <p className="text-xs text-text-secondary mt-1">{subtext}</p>}
        </div>
    </motion.div>
)

const StudentDashboard = () => {
    const { profile } = useAuthStore()
    const { t, ln } = useLanguage()
    const { masteryMap, sessions, quizHistory } = useLearningStore()
    const { masteryProfile, totalXP: adaptiveXP } = {} // Mocked out
    const getNextRecommendation = null
    const [recommendation, setRecommendation] = useState(null)
    const [mobileNumber, setMobileNumber] = useState('')
    const [isSendingSMS, setIsSendingSMS] = useState(false)

    useEffect(() => {
        if (typeof getNextRecommendation === 'function') {
            setRecommendation(getNextRecommendation())
        }
    }, [masteryProfile, getNextRecommendation])

    const focusTrend = []

    const xp = profile?.xp || 0
    const level = profile?.level || 1
    const rank = getRankByLevel(level)
    const xpNeeded = xpForLevel(level + 1)
    const avgMastery = Object.keys(masteryMap).length > 0
        ? Math.round(Object.values(masteryMap).reduce((a, b) => a + b, 0) / Object.keys(masteryMap).length)
        : 0
    const avgFocus = sessions.length > 0
        ? Math.round(sessions.reduce((a, s) => a + (s.focusScore || 0), 0) / sessions.length)
        : 78
    const recentQuiz = quizHistory[0]

    const radarData = [
        { subject: t.mastery_index, A: avgMastery || 45, fullMark: 100 },
        { subject: t.cognitive_focus, A: avgFocus, fullMark: 100 },
        { subject: 'INTEL', A: Math.min(100, (xp / 2000) * 100), fullMark: 100 },
        { subject: t.streak, A: Math.min(100, (profile?.streak || 3) * 10), fullMark: 100 },
        { subject: 'LOGIC', A: quizHistory.length > 0 ? recentQuiz?.score || 60 : 40, fullMark: 100 },
    ]

    const sendFastSMS = async (type) => {
        if (!mobileNumber || mobileNumber.length < 10) {
            toast.error('Please enter a valid 10-digit Indian mobile number')
            return
        }

        let message = ''
        if (type === 'progress') {
            message = `AdaptEd Progress: ${profile?.displayName || 'Student'} has ${avgFocus}% focus and ${formatNumber(xp)} XP on rank ${rank.rank}. Keep it up!`
        } else if (type === 'security') {
            message = `सुरक्षा अलर्ट: ${profile?.displayName || 'Student'} के अकाउंट पर संदिग्ध गतिविधि देखी गई है। कृपया AdaptEd डैशबोर्ड चेक करें।`
        }

        setIsSendingSMS(true)
        try {
            const payload = {
                numbers: mobileNumber,
                message: message,
                language: type === 'security' ? 'unicode' : 'english'
            }
            
            const response = await fetch('http://localhost:4000/api/sms', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            })
            
            const data = await response.json()
            if (!response.ok) throw new Error(data.detail?.details?.message || 'API error')
            
            toast.success(type === 'progress' ? 'Progress report sent to parent!' : 'Security alert sent!')
            setMobileNumber('')
        } catch (error) {
            toast.error(`Failed to send SMS: ${error.message}`)
        } finally {
            setIsSendingSMS(false)
        }
    }

    return (
        <div className="space-y-8 relative z-10">
            {/* --- Section 1: Welcome Banner --- */}
            <motion.div
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                className="relative overflow-hidden rounded-2xl p-8 border border-border-main bg-white shadow-soft"
            >
                <div className="absolute top-0 right-0 w-96 h-96 opacity-10 pointer-events-none">
                    <div className="w-full h-full rounded-full bg-[#FF8A5B] blur-[120px] transform translate-x-32 -translate-y-32" />
                </div>
                
                <div className="relative flex items-center justify-between flex-wrap gap-8">
                    <div className="flex-1 min-w-[300px]">
                        <div className="flex items-center gap-3 mb-4">
                            <Badge variant="blue" size="sm" className="bg-[#FF8A5B]/5 text-[#FF8A5B] border border-[#FF8A5B]/20 font-medium font-black uppercase tracking-widest">
                                <Activity className="w-3.5 h-3.5 mr-1" /> {t.student_dashboard}
                            </Badge>
                            <span className="text-sm font-bold text-text-secondary uppercase tracking-tight">{formatDate(new Date())}</span>
                        </div>
                        <h2 className="text-4xl font-black text-text-primary tracking-tight mb-2 uppercase">
                            {t.welcome_back}, <span className="text-text-primary">{profile?.displayName || 'Student'}</span>
                        </h2>
                        <p className="text-text-secondary font-bold text-[15px] tracking-tight mb-8 max-w-xl">
                            Overview of your current courses and achievements.
                        </p>
                        
                        <div className="flex items-center gap-4 flex-wrap">
                            <div className="flex items-center gap-3 bg-black/[0.02] border border-black/[0.05] rounded-2xl px-5 py-3 hover:bg-black/[0.04] transition-colors cursor-default">
                                <Flame className="w-6 h-6 text-[#F59E0B] fill-[#F59E0B]/20" />
                                <div>
                                    <p className="text-xs font-black text-text-muted uppercase tracking-wider mb-0.5">{t.current_streak}</p>
                                    <p className="text-[17px] font-black text-text-primary leading-none">{profile?.streak || 3} {t.streak}</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-3 bg-black/[0.02] border border-black/[0.05] rounded-2xl px-5 py-3 hover:bg-black/[0.04] transition-colors cursor-default">
                                <Star className="w-6 h-6 text-[#FF8A5B] fill-[#FF8A5B]/20" />
                                <div>
                                    <p className="text-xs font-black text-text-muted uppercase tracking-wider mb-0.5">{t.learning_rank}</p>
                                    <p className="text-[17px] font-black text-[#FF8A5B] leading-none uppercase tracking-tight">{rank.rank}</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white border-2 border-black/[0.05] p-6 rounded-[32px] flex flex-col items-center justify-center min-w-[220px] shadow-soft">
                        <div className="relative w-32 h-32 mb-4">
                            <svg className="w-full h-full -rotate-90" viewBox="0 0 96 96">
                                <circle cx="48" cy="48" r="42" fill="none" stroke="rgba(0,0,0,0.06)" strokeWidth="8" />
                                <circle
                                    cx="48" cy="48" r="42" fill="none" stroke="#FF8A5B" strokeWidth="8"
                                    strokeDasharray={`${(xp / xpNeeded) * 263.8} 263.8`}
                                    strokeLinecap="round"
                                    className="transition-all duration-1000 shadow-lg"
                                />
                            </svg>
                            <div className="absolute inset-0 flex flex-col items-center justify-center">
                                <span className="text-4xl font-black text-text-primary tracking-tight leading-none">{ln(level)}</span>
                                <span className="text-xs font-black text-text-muted uppercase mt-1 tracking-widest">{t.level}</span>
                            </div>
                        </div>
                        <div className="text-center">
                            <p className="text-xs font-black text-text-muted mb-1 uppercase tracking-widest">{t.xp_progression}</p>
                            <p className="text-sm font-black text-text-primary tracking-tight">{ln(formatNumber(xp))} <span className="text-text-muted">/ {ln(formatNumber(xpNeeded))}</span></p>
                        </div>
                    </div>
                </div>
            </motion.div>

            {/* --- Section 2: Core Metrics --- */}
            <motion.div
                variants={stagger}
                initial="initial"
                animate="animate"
                className="grid grid-cols-2 lg:grid-cols-4 gap-6"
            >
                <StatCard icon={BookOpen} label="Total Lessons" value={ln(sessions.length || 0)} subtext="Across all domains" />
                <StatCard icon={Activity} label="Engagement" value={`${ln(avgFocus)}%`} subtext="Weekly Average" trend={-2} />
                <StatCard icon={Trophy} label={t.total_reputation} value={ln(formatNumber(xp))} subtext="Global Ranking" />
                <StatCard icon={Target} label="Recent Score" value={recentQuiz ? `${ln(recentQuiz.score)}%` : `${ln(0)}%`} subtext="Last Assessment" />
            </motion.div>

            {/* --- Section 3: Deep Insights & Actions --- */}
            <div className="grid lg:grid-cols-3 gap-8">
                {/* Left: Analytics Charts */}
                <div className="lg:col-span-2 space-y-8">
                    {/* Focus trend chart */}
                    <motion.div variants={fadeUp} initial="initial" animate="animate" className="bg-white rounded-[32px] p-8 border border-black/[0.08] shadow-soft relative overflow-hidden">

                    </motion.div>

                    {/* Active Learning Sections */}
                    <div className="grid sm:grid-cols-2 gap-6">
                        <Link to="/student/adapterquiz" className="flex items-center gap-5 p-6 rounded-[28px] bg-white border border-black/[0.08] shadow-soft hover:bg-black/[0.02] transition-all group">
                            <div className="w-14 h-14 rounded-[20px] bg-[#FF8A5B]/10 flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform shadow-sm">
                                <Zap className="w-7 h-7 text-[#FF8A5B]" />
                            </div>
                            <div className="flex-1">
                                <p className="text-lg font-black text-text-primary tracking-tight uppercaseLeading-none mb-1">Adapter Quiz</p>
                                <p className="text-xs text-text-secondary font-bold uppercase tracking-tight">Personalized Assessment</p>
                            </div>
                            <ChevronRight className="w-5 h-5 text-[#FF8A5B] opacity-50 group-hover:opacity-100 transition-all" />
                        </Link>

                    </div>
                </div>

                {/* Right: Radar + Intelligent Actions */}
                <div className="space-y-8">
                    {/* Performance Radar */}


                    {/* AI Reccomendation Block */}


                    {/* Quick Access Grid */}
                    <div className="grid grid-cols-2 gap-4">
                        {[
                            { label: 'Adapter', icon: Zap, path: '/student/adapterquiz', color: 'hover:border-[#FF8A5B]/40 hover:bg-[#FF8A5B]/5' },
                            { label: 'Notes', icon: FileText, path: '/student/notes', color: 'hover:border-[#F59E0B]/40 hover:bg-[#F59E0B]/5' },
                            { label: 'Career', icon: Linkedin, path: '/student/linkedin', color: 'hover:border-[#FF8A5B]/40 hover:bg-[#FF8A5B]/5' },
                            { label: 'Mentors', icon: Users, path: '/student/community', color: 'hover:border-[#22C55E]/40 hover:bg-[#22C55E]/5' },
                        ].map(({ label, icon: Icon, path, color }) => (
                            <Link key={label} to={path}>
                                <div className={`rounded-[24px] p-5 text-center border border-black/[0.05] bg-white shadow-soft transition-all group ${color} hover:-translate-y-1`}>
                                    <div className="w-10 h-10 rounded-xl bg-black/[0.03] flex items-center justify-center mx-auto mb-3 group-hover:bg-white transition-all shadow-sm">
                                        <Icon className="w-5 h-5 text-text-secondary group-hover:text-inherit" />
                                    </div>
                                    <p className="text-[13px] font-black uppercase tracking-widest text-text-muted group-hover:text-text-primary leading-none">{label}</p>
                                </div>
                            </Link>
                        ))}
                    </div>

                    {/* Parent & Guardian SMS Alerts */}
                    <div className="bg-white border text-center border-black/[0.05] p-6 rounded-[32px] shadow-soft">
                        <div className="w-12 h-12 rounded-2xl bg-[#FF8A5B]/10 flex items-center justify-center mx-auto mb-4">
                            <Phone className="w-6 h-6 text-[#FF8A5B]" />
                        </div>
                        <h3 className="text-lg font-black text-text-primary tracking-tight uppercase mb-2">Parent SMS Alerts</h3>
                        <p className="text-xs text-text-secondary font-bold uppercase tracking-tight mb-5">Send progress or security alerts to mobile</p>
                        
                        <div className="flex items-center gap-2 bg-bg-secondary rounded-xl p-1 mb-4 border border-border-main focus-within:border-[#FF8A5B]">
                            <span className="pl-3 text-sm font-bold text-text-secondary">+91</span>
                            <input 
                                type="text"
                                placeholder="Enter 10-digit number"
                                value={mobileNumber}
                                onChange={(e) => setMobileNumber(e.target.value.replace(/[^0-9]/g, '').slice(0, 10))}
                                className="w-full bg-transparent border-none focus:outline-none text-sm font-bold text-text-primary p-2"
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                            <button 
                                onClick={() => sendFastSMS('progress')}
                                disabled={isSendingSMS || mobileNumber.length < 10}
                                className="flex flex-col items-center gap-1.5 p-3 rounded-xl bg-[#22C55E]/10 text-[#22C55E] hover:bg-[#22C55E]/20 transition-all font-bold text-[10px] uppercase tracking-widest disabled:opacity-50"
                            >
                                <Send className="w-4 h-4" /> Send Progress
                            </button>
                            <button 
                                onClick={() => sendFastSMS('security')}
                                disabled={isSendingSMS || mobileNumber.length < 10}
                                className="flex flex-col items-center gap-1.5 p-3 rounded-xl bg-red-100 text-red-600 hover:bg-red-200 transition-all font-bold text-[10px] uppercase tracking-widest disabled:opacity-50"
                            >
                                <AlertTriangle className="w-4 h-4" /> Security (Hindi)
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default StudentDashboard
