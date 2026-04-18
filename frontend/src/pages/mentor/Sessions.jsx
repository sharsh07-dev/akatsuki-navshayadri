import { motion } from 'framer-motion'
import { Calendar as CalendarIcon, Clock, Users, Plus, CheckCircle2, AlertCircle, ChevronLeft, ChevronRight } from 'lucide-react'
import toast from 'react-hot-toast'

const MOCK_SESSIONS = [
    { id: 1, student: 'Arjun Sharma', topic: 'ML Linear Regression', time: 'Today, 3:00 PM', duration: '60m', status: 'upcoming', type: '1-on-1' },
    { id: 2, student: 'Priya Mehta', topic: 'React State Management', time: 'Today, 5:30 PM', duration: '45m', status: 'upcoming', type: 'Review' },
    { id: 3, student: 'Rahul Kumar', topic: 'DSA: Graphs & BFS', time: 'Tomorrow, 10:00 AM', duration: '90m', status: 'pending', type: 'Intensive' },
    { id: 4, student: 'Sneha Singh', domain: 'Data Viz', topic: 'D3.js Basics', time: 'Yesterday', duration: '60m', status: 'completed', type: 'Review' },
]

const Sessions = () => {
    return (
        <div className="space-y-8 relative z-10">
            <div className="flex items-start justify-between flex-wrap gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-text-primary tracking-tight mb-2">Sessions & Scheduling</h1>
                    <p className="text-text-secondary font-medium text-[16px]">Manage your active bookings, review historical focus data, and host live mentor sessions.</p>
                </div>
                <button className="flex items-center gap-2 bg-[#FF8A5B] text-white px-6 py-3 rounded-xl font-bold hover:bg-[#FF9E75] transition-all shadow-lg shadow-[#FF8A5B]/20">
                    <Plus className="w-5 h-5" /> Host New Session
                </button>
            </div>

            <div className="grid lg:grid-cols-3 gap-8">
                {/* Upcoming sessions */}
                <div className="lg:col-span-2 space-y-6">
                    <div className="flex items-center justify-between">
                         <h3 className="text-xl font-bold text-text-primary tracking-tight">Today's Schedule</h3>
                         <div className="flex gap-2">
                             <button className="p-2 bg-white border border-border-main rounded-lg hover:bg-gray-50"><ChevronLeft className="w-4 h-4" /></button>
                             <button className="p-2 bg-white border border-border-main rounded-lg hover:bg-gray-50"><ChevronRight className="w-4 h-4" /></button>
                         </div>
                    </div>

                    <div className="space-y-4">
                        {MOCK_SESSIONS.filter(s => s.status !== 'completed').map((s, i) => (
                            <motion.div 
                                key={s.id}
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: i * 0.1 }}
                                className="bg-white border border-border-main rounded-xl p-6 shadow-soft hover:shadow-md transition-all flex items-center justify-between group"
                            >
                                <div className="flex gap-6 items-center">
                                    <div className="w-14 h-14 rounded-xl bg-bg-secondary flex flex-col items-center justify-center border border-border-main">
                                        <CalendarIcon className="w-5 h-5 text-[#FF8A5B]" />
                                        <span className="text-[10px] font-bold text-text-muted mt-1 uppercase">SESS</span>
                                    </div>
                                    <div>
                                        <div className="flex items-center gap-2 mb-1">
                                             <h4 className="text-[16px] font-bold text-text-primary">{s.topic}</h4>
                                             <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full border uppercase ${s.status === 'upcoming' ? 'border-[#22C55E]/30 text-[#22C55E] bg-[#22C55E]/5' : 'border-[#F59E0B]/30 text-[#F59E0B] bg-[#F59E0B]/5'}`}>
                                                {s.status}
                                             </span>
                                        </div>
                                        <div className="flex items-center gap-4 text-sm text-text-secondary font-medium">
                                            <div className="flex items-center gap-1.5"><Users className="w-4 h-4 text-[#FF8A5B]" /> {s.student}</div>
                                            <div className="flex items-center gap-1.5"><Clock className="w-4 h-4 text-text-muted" /> {s.time} ({s.duration})</div>
                                            <div className="flex items-center gap-1.5 bg-bg-secondary px-2 py-0.5 rounded text-[11px] font-bold text-text-muted uppercase tracking-wider">{s.type}</div>
                                        </div>
                                    </div>
                                </div>
                                <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <button 
                                        onClick={() => window.open('https://zoom.us/j/mock-meeting-id', '_blank')}
                                        className="px-4 py-2 bg-[#FF8A5B] text-white text-[12px] font-bold rounded-lg shadow-sm"
                                    >
                                        Start Zoom
                                    </button>
                                    <button 
                                        onClick={() => toast.success(`Reschedule requested for ${s.student}`)}
                                        className="px-4 py-2 bg-white border border-border-main text-text-primary text-[12px] font-bold rounded-lg shadow-sm"
                                    >
                                        Reschedule
                                    </button>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </div>

                {/* mini calendar/notes */}
                <div className="space-y-6">
                    <div className="bg-white border border-border-main rounded-xl p-6 shadow-soft">
                        <h3 className="text-[15px] font-bold text-text-primary tracking-tight mb-4 flex items-center gap-2">
                            <Clock className="w-4 h-4 text-[#FF8A5B]" /> Session History
                        </h3>
                        <div className="space-y-4">
                            {MOCK_SESSIONS.filter(s => s.status === 'completed').map(s => (
                                <div key={s.id} className="p-3 border-l-2 border-[#FF8A5B] bg-bg-secondary/30 rounded-r-lg">
                                    <p className="text-[13px] font-bold text-text-primary">{s.student}</p>
                                    <p className="text-[11px] text-text-muted mt-1">{s.topic} — Completed Yesterday</p>
                                </div>
                            ))}
                        </div>
                        <button className="w-full mt-6 py-2.5 bg-bg-secondary text-[11px] font-bold text-text-muted uppercase tracking-widest rounded-lg border border-border-main hover:bg-gray-100 transition-all">
                             View Full Logs
                        </button>
                    </div>

                    <div className="bg-[#FF8A5B]/5 border border-[#FF8A5B]/10 rounded-xl p-6 shadow-soft relative overflow-hidden">
                        <div className="relative z-10">
                            <h3 className="text-[15px] font-bold text-[#FF8A5B] tracking-tight mb-2">Host Group Classes?</h3>
                            <p className="text-[12px] text-text-secondary font-medium leading-relaxed mb-4">You can now host up to 50 students in a single adaptive session. Enable group intelligence tracking.</p>
                            <button className="text-[11px] font-bold text-white bg-[#FF8A5B] px-4 py-2 rounded-lg">Upgrade Now</button>
                        </div>
                        <CheckCircle2 className="absolute -right-4 -bottom-4 w-24 h-24 text-[#FF8A5B] opacity-10" />
                    </div>
                </div>
            </div>
        </div>
    )
}

export default Sessions
