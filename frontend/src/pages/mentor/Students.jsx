import { motion } from 'framer-motion'
import { Search, Filter, ChevronRight, UserCheck, Activity, Award } from 'lucide-react'
import Badge from '../../components/ui/Badge'

const MOCK_STUDENTS = [
    { id: 1, name: 'Arjun Sharma', domain: 'Data Science', progress: 72, focus: 85, lastSeen: '2h ago', mastery: 68, streak: 5 },
    { id: 2, name: 'Priya Mehta', domain: 'Web Dev', progress: 45, focus: 62, lastSeen: '5m ago', mastery: 42, streak: 2 },
    { id: 3, name: 'Rahul Kumar', domain: 'CS', progress: 88, focus: 90, lastSeen: '1d ago', mastery: 92, streak: 12 },
    { id: 4, name: 'Sneha Singh', domain: 'AI/ML', progress: 30, focus: 40, lastSeen: '3h ago', mastery: 25, streak: 0 },
    { id: 5, name: 'Kabir Das', domain: 'Mobile Dev', progress: 60, focus: 75, lastSeen: '10m ago', mastery: 58, streak: 4 },
]

const Students = () => {
    return (
        <div className="space-y-8 relative z-10">
            <div className="flex items-start justify-between flex-wrap gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-text-primary tracking-tight mb-2">My Students</h1>
                    <p className="text-text-secondary font-medium text-[16px]">Track individual performance, attention metrics, and mastery trends across your roster.</p>
                </div>
                <div className="flex items-center gap-3">
                     <div className="bg-white border border-border-main px-4 py-2.5 rounded-xl shadow-soft">
                         <span className="text-[11px] font-bold text-text-muted uppercase tracking-widest block">Total Roster</span>
                         <span className="text-xl font-bold text-text-primary">{MOCK_STUDENTS.length} Students</span>
                     </div>
                </div>
            </div>

            {/* Search & Filter */}
            <div className="bg-white border border-border-main p-6 rounded-xl shadow-soft flex flex-col md:flex-row gap-4">
                <div className="relative flex-1">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
                    <input 
                        className="w-full bg-bg-secondary/50 border border-border-main rounded-xl pl-11 pr-4 py-3 text-sm font-medium focus:outline-none focus:border-[#FF8A5B] transition-all"
                        placeholder="Search student names, domains, or IDs..."
                    />
                </div>
                <div className="flex gap-2">
                     <button className="px-4 py-2 bg-white border border-border-main rounded-xl text-sm font-bold text-text-primary flex items-center gap-2 hover:bg-gray-50 transition-all">
                        <Filter className="w-4 h-4" /> Filter By Progress
                     </button>
                     <button className="px-4 py-2 bg-white border border-border-main rounded-xl text-sm font-bold text-text-primary flex items-center gap-2 hover:bg-gray-50 transition-all">
                        <Activity className="w-4 h-4" /> Focus Alert
                     </button>
                </div>
            </div>

            {/* Students Table/Grid */}
            <div className="bg-white border border-border-main rounded-xl shadow-soft overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-bg-secondary/50 border-b border-border-main">
                                <th className="px-6 py-4 text-[11px] font-bold text-text-muted uppercase tracking-wider">Student</th>
                                <th className="px-6 py-4 text-[11px] font-bold text-text-muted uppercase tracking-wider">Current Focus</th>
                                <th className="px-6 py-4 text-[11px] font-bold text-text-muted uppercase tracking-wider">Course Progress</th>
                                <th className="px-6 py-4 text-[11px] font-bold text-text-muted uppercase tracking-wider">Mastery</th>
                                <th className="px-6 py-4 text-[11px] font-bold text-text-muted uppercase tracking-wider">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-border-main">
                            {MOCK_STUDENTS.map((s, i) => (
                                <motion.tr 
                                    key={s.id}
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: i * 0.05 }}
                                    className="hover:bg-bg-secondary/20 transition-colors"
                                >
                                    <td className="px-6 py-5">
                                        <div className="flex items-center gap-4">
                                            <div className="w-10 h-10 rounded-xl bg-[#FF8A5B]/10 text-[#FF8A5B] flex items-center justify-center font-bold">
                                                {s.name[0]}
                                            </div>
                                            <div>
                                                <p className="text-[14px] font-bold text-text-primary">{s.name}</p>
                                                <p className="text-[11px] text-text-muted uppercase tracking-wider">{s.domain}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-5">
                                        <div className="flex items-center gap-2">
                                            <div className={`w-2 h-2 rounded-full ${s.focus >= 80 ? 'bg-[#22C55E]' : s.focus >= 60 ? 'bg-[#F59E0B]' : 'bg-[#EF4444]'}`} />
                                            <span className="text-[14px] font-bold text-text-primary">{s.focus}%</span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-5">
                                        <div className="w-48">
                                            <div className="flex justify-between text-[10px] font-bold text-text-muted mb-1.5 uppercase">
                                                <span>Active Course</span>
                                                <span>{s.progress}%</span>
                                            </div>
                                            <div className="progress-bar">
                                                <div className="progress-fill" style={{ width: `${s.progress}%` }} />
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-5">
                                        <div className="flex items-center gap-1.5 bg-[#F5F6F8] w-fit px-3 py-1 rounded-lg border border-border-main">
                                            <Award className="w-3.5 h-3.5 text-[#FF8A5B]" />
                                            <span className="text-[13px] font-bold text-text-primary">{s.mastery}</span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-5">
                                        <button 
                                            onClick={() => navigate(`/mentor/students/${s.id}`)}
                                            className="p-2 hover:bg-[#FF8A5B]/10 rounded-lg text-[#FF8A5B] transition-colors"
                                        >
                                            <ChevronRight className="w-5 h-5" />
                                        </button>
                                    </td>
                                </motion.tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    )
}

export default Students
