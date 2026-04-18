import { motion } from 'framer-motion'
import { Users, Star, Calendar, MessageSquare, BookOpen, TrendingUp, ChevronRight } from 'lucide-react'
import { MOCK_MENTORS } from '../../constants'
import Badge from '../../components/ui/Badge'
import ProgressBar from '../../components/ui/ProgressBar'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'

const MOCK_STUDENTS = [
    { id: 1, name: 'Arjun Sharma', domain: 'Data Science', progress: 72, lastSeen: '2h ago', focus: 85, status: 'FOCUSED', trend: 'up' },
    { id: 2, name: 'Priya Mehta', domain: 'Web Dev', progress: 45, lastSeen: '5m ago', focus: 62, status: 'DISTRACTED', trend: 'down' },
    { id: 3, name: 'Rahul Kumar', domain: 'CS', progress: 88, lastSeen: '1d ago', focus: 90, status: 'FOCUSED', trend: 'up' },
    { id: 4, name: 'Sneha Singh', domain: 'AI/ML', progress: 30, lastSeen: '3h ago', focus: 40, status: 'SLEEPY', trend: 'down' },
]

const weeklyData = [
    { day: 'Mon', sessions: 5, avgFocus: 75 },
    { day: 'Tue', sessions: 8, avgFocus: 82 },
    { day: 'Wed', sessions: 6, avgFocus: 68 },
    { day: 'Thu', sessions: 10, avgFocus: 88 },
    { day: 'Fri', sessions: 7, avgFocus: 71 },
    { day: 'Sat', sessions: 4, avgFocus: 60 },
    { day: 'Sun', sessions: 3, avgFocus: 55 },
]

const MentorDashboard = () => {
    return (
        <div className="space-y-8 relative z-10">
            <div className="page-header">
                <h1 className="text-3xl font-bold text-text-primary tracking-tight mb-2">Mentor Dashboard</h1>
                <p className="text-text-secondary font-medium">Monitor your students, track real-time focus insights, and schedule intensive sessions.</p>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
                {[
                    { label: 'Active Students', value: '4', icon: Users, color: 'text-[#FF8A5B] bg-[#FF8A5B]/5' },
                    { label: 'Sessions This Month', value: '24', icon: Calendar, color: 'text-[#F59E0B] bg-[#F59E0B]/5' },
                    { label: 'Avg Student Focus', value: '69%', icon: TrendingUp, color: 'text-[#22C55E] bg-[#22C55E]/5' },
                    { label: 'Messages', value: '8', icon: MessageSquare, color: 'text-[#A9A0D8] bg-[#A9A0D8]/5' },
                ].map(({ label, value, icon: Icon, color }) => (
                    <motion.div
                        key={label}
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="bg-white border border-border-main rounded-xl p-6 shadow-soft hover:shadow-md transition-all"
                    >
                        <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${color} shadow-sm`}>
                            <Icon className="w-6 h-6" />
                        </div>
                        <p className="text-3xl font-bold text-text-primary tracking-tight mt-5 leading-none">{value}</p>
                        <p className="text-sm font-medium text-text-secondary mt-2 tracking-tight">{label}</p>
                    </motion.div>
                ))}
            </div>

            <div className="grid lg:grid-cols-2 gap-8">
                {/* Student list preview */}
                <div className="bg-white border border-border-main rounded-xl p-8 shadow-soft">
                    <div className="flex items-center justify-between mb-8">
                        <div>
                            <h3 className="text-xl font-bold text-text-primary tracking-tight">Student Engagement</h3>
                            <p className="text-[12px] text-text-muted mt-1 uppercase tracking-wider font-bold">Recent focus alerts</p>
                        </div>
                        <button onClick={() => navigate('/mentor/students')} className="text-[13px] font-bold text-[#FF8A5B] hover:text-[#FF9E75] transition-colors flex items-center gap-1">
                            Full Roster <ChevronRight className="w-4 h-4" />
                        </button>
                    </div>
                    <div className="space-y-5">
                        {MOCK_STUDENTS.slice(0, 3).map(student => (
                            <div 
                                key={student.id} 
                                onClick={() => navigate(`/mentor/students/${student.id}`)}
                                className="flex items-center gap-4 p-4 rounded-xl border border-border-main bg-bg-secondary/30 hover:bg-bg-secondary transition-all group cursor-pointer"
                            >
                                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#FF8A5B] to-[#FF9E75] flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                                    {student.name[0]}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="text-[14px] font-bold text-text-primary">{student.name}</p>
                                    <div className="flex items-center gap-2 mt-1">
                                        <div className={`w-2 h-2 rounded-full ${student.focus >= 70 ? 'bg-[#22C55E]' : student.focus >= 50 ? 'text-[#F59E0B]' : 'bg-[#EF4444]'}`} />
                                        <span className="text-[11px] font-bold text-text-muted uppercase tracking-widest">{student.status}</span>
                                    </div>
                                </div>
                                <div className="text-right flex-shrink-0">
                                    <p className={`text-[14px] font-bold ${student.focus >= 70 ? 'text-[#22C55E]' : 'text-[#EF4444]'}`}>{student.focus}%</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Live Intelligence Preview */}
                <div className="bg-white border border-border-main rounded-xl p-8 shadow-soft">
                    <div className="flex items-center justify-between mb-8">
                        <h3 className="text-xl font-bold text-text-primary tracking-tight">Intelligence Activity</h3>
                        <div className="flex items-center gap-2">
                             <div className="w-2 h-2 rounded-full bg-[#22C55E] animate-pulse" />
                             <span className="text-[10px] font-bold text-[#22C55E] uppercase tracking-widest">REAL-TIME</span>
                        </div>
                    </div>
                    
                    <div className="space-y-5">
                        {MOCK_STUDENTS.filter(s => s.status !== 'FOCUSED').slice(0, 2).map(s => (
                            <div key={s.id} className="flex gap-4 p-4 rounded-xl bg-red-50/50 border border-red-100">
                                <div className="p-2 rounded-lg bg-white shadow-sm h-fit">
                                    {s.status === 'DISTRACTED' ? '👀' : '😴'}
                                </div>
                                <div>
                                    <p className="text-[13px] font-bold text-text-primary">{s.name}</p>
                                    <p className="text-[11px] text-text-secondary mt-0.5">{s.status.toLowerCase()} alert triggered.</p>
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="mt-8 pt-8 border-t border-border-main">
                        <h4 className="text-[11px] font-bold text-text-muted uppercase tracking-widest mb-4">Engagement Trends</h4>
                        <ResponsiveContainer width="100%" height={100}>
                            <BarChart data={weeklyData}>
                                <Bar dataKey="sessions" fill="#FF8A5B" radius={[4, 4, 0, 0]} barSize={20} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>

            {/* Upcoming sessions horizontal */}
            <div className="bg-white border border-border-main rounded-xl p-8 shadow-soft">
                <div className="flex items-center justify-between mb-6">
                    <h3 className="text-xl font-bold text-text-primary tracking-tight">Upcoming Sessions</h3>
                    <button onClick={() => navigate('/mentor/sessions')} className="text-[13px] font-bold text-[#FF8A5B] hover:text-[#FF9E75] transition-colors flex items-center gap-1">
                        View Calendar <ChevronRight className="w-4 h-4" />
                    </button>
                </div>
                <div className="grid md:grid-cols-3 gap-4">
                    {['Today, 3:00 PM', 'Today, 5:30 PM', 'Tomorrow, 10:00 AM'].map((time, i) => (
                        <div key={i} className="p-4 rounded-xl border border-border-main bg-bg-secondary/30">
                            <div className="flex items-center gap-2 mb-2">
                                <Calendar className="w-4 h-4 text-[#FF8A5B]" />
                                <span className="text-[12px] font-bold text-text-primary">{time}</span>
                            </div>
                            <p className="text-[13px] font-medium text-text-secondary">Session with {MOCK_STUDENTS[i].name}</p>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    )
}

export default MentorDashboard
