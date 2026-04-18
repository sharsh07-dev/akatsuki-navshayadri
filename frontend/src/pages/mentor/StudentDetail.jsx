import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { 
    ChevronLeft, Brain, Activity, Target, MessageSquare, 
    ChevronRight, CheckCircle2, XCircle, Clock, Award,
    Video, Calendar, AlertCircle
} from 'lucide-react'
import Badge from '../../components/ui/Badge'

// Dummy data for the drill-down view
const STUDENT_DATA = {
    id: 1,
    name: 'Arjun Sharma',
    domain: 'Data Science',
    focus: 85,
    progress: 72,
    mastery: 68,
    streak: 5,
    recentQuizzes: [
        {
            id: 'q1',
            topic: 'Neural Networks Architecture',
            date: 'Today, 2:15 PM',
            score: 60,
            total: 10,
            correct: 6,
            breakdown: [
                { q: "What is the primary role of an activation function?", status: 'correct', explanation: "Correctly identified non-linearity introduction." },
                { q: "Why is SGD preferred over Batch Gradient Descent for large datasets?", status: 'wrong', selected: "More accurate gradient", correct: "Lower memory footprint and faster updates", reason: "Student confused accuracy with computational efficiency." },
                { q: "Explain the Vanishing Gradient problem.", status: 'wrong', selected: "Gradients become infinite", correct: "Gradients become near zero during backprop", reason: "Student reversed the concept of vanishing vs exploding gradients." }
            ]
        },
        {
            id: 'q2',
            topic: 'Python for Data Science',
            date: 'Yesterday',
            score: 90,
            total: 10,
            correct: 9,
            breakdown: []
        }
    ],
    doubts: [
        { id: 'd1', title: 'Calculus in Backpropagation', text: 'I don\'t understand how the chain rule applies to the bias weight updates specifically.', status: 'pending', date: '1h ago' },
        { id: 'd2', title: 'Numpy Broadcasing', text: 'Struggling with 3D array broadcasting rules.', status: 'resolved', date: '3d ago' }
    ]
}

const StudentDetail = () => {
    const { studentId } = useParams()
    const navigate = useNavigate()
    const [activeTab, setActiveTab] = useState('insights') // 'insights', 'quizzes', 'doubts'

    return (
        <div className="space-y-8 relative z-10">
            {/* Header */}
            <div className="flex items-center gap-4">
                <button 
                    onClick={() => navigate('/mentor/students')}
                    className="p-2 rounded-xl bg-white border border-border-main hover:bg-gray-50 transition-all shadow-sm"
                >
                    <ChevronLeft className="w-5 h-5" />
                </button>
                <div>
                    <h1 className="text-2xl font-bold text-text-primary tracking-tight">Student Intelligence Breakdown</h1>
                    <p className="text-text-secondary text-sm font-medium">Detailed performance profile for {STUDENT_DATA.name}</p>
                </div>
            </div>

            {/* Quick Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                {[
                    { label: 'Current Focus', value: `${STUDENT_DATA.focus}%`, icon: Activity, color: 'text-[#22C55E]' },
                    { label: 'Avg Mastery', value: STUDENT_DATA.mastery, icon: Target, color: 'text-[#FF8A5B]' },
                    { label: 'Course Progress', value: `${STUDENT_DATA.progress}%`, icon: Brain, color: 'text-[#A9A0D8]' },
                    { label: 'Active Doubts', value: STUDENT_DATA.doubts.filter(d => d.status === 'pending').length, icon: MessageSquare, color: 'text-[#F59E0B]' }
                ].map((stat, i) => (
                    <div key={i} className="bg-white border border-border-main rounded-xl p-6 shadow-soft">
                        <div className="flex items-center gap-3 mb-3">
                            <stat.icon className={`w-5 h-5 ${stat.color}`} />
                            <span className="text-[11px] font-bold text-text-muted uppercase tracking-widest">{stat.label}</span>
                        </div>
                        <p className="text-2xl font-bold text-text-primary">{stat.value}</p>
                    </div>
                ))}
            </div>

            {/* Tabs */}
            <div className="flex gap-1 bg-white border border-border-main p-1 rounded-xl w-fit shadow-sm">
                {['Insights', 'Quiz Performance', 'Student Doubts'].map((tab) => (
                    <button
                        key={tab}
                        onClick={() => setActiveTab(tab.toLowerCase().split(' ')[0])}
                        className={`px-6 py-2.5 rounded-lg text-sm font-bold transition-all ${
                            activeTab === tab.toLowerCase().split(' ')[0] 
                            ? 'bg-[#FF8A5B] text-white shadow-md' 
                            : 'text-text-muted hover:bg-gray-50'
                        }`}
                    >
                        {tab}
                    </button>
                ))}
            </div>

            {/* Content Area */}
            <div className="grid lg:grid-cols-3 gap-8">
                {/* Main Content Column */}
                <div className="lg:col-span-2 space-y-6">
                    <AnimatePresence mode="wait">
                        {activeTab === 'quiz' ? (
                            <motion.div 
                                initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
                                className="space-y-6"
                            >
                                {STUDENT_DATA.recentQuizzes.map((quiz) => (
                                    <div key={quiz.id} className="bg-white border border-border-main rounded-xl overflow-hidden shadow-soft">
                                        <div className="p-6 border-b border-border-main flex items-center justify-between bg-bg-secondary/30">
                                            <div>
                                                <h3 className="text-[16px] font-bold text-text-primary">{quiz.topic}</h3>
                                                <p className="text-[11px] text-text-muted font-bold uppercase mt-1 tracking-wider">{quiz.date}</p>
                                            </div>
                                            <div className="text-right">
                                                <span className={`text-xl font-bold ${quiz.score >= 80 ? 'text-[#22C55E]' : quiz.score >= 50 ? 'text-[#F59E0B]' : 'text-[#EF4444]'}`}>
                                                    {quiz.score}%
                                                </span>
                                                <p className="text-[10px] font-bold text-text-muted uppercase">{quiz.correct}/{quiz.total} Correct</p>
                                            </div>
                                        </div>
                                        <div className="p-6 space-y-4">
                                            {quiz.breakdown.length > 0 ? (
                                                <>
                                                    <h4 className="text-[11px] font-bold text-text-muted uppercase tracking-widest">Error Analysis — Why they got it wrong</h4>
                                                    <div className="space-y-4">
                                                        {quiz.breakdown.filter(b => b.status === 'wrong').map((err, idx) => (
                                                            <div key={idx} className="p-4 rounded-xl border border-red-100 bg-red-50/50 space-y-3">
                                                                <div className="flex gap-3">
                                                                    <XCircle className="w-5 h-5 text-[#EF4444] flex-shrink-0" />
                                                                    <p className="text-[14px] font-bold text-text-primary">{err.q}</p>
                                                                </div>
                                                                <div className="grid grid-cols-2 gap-4 pl-8">
                                                                    <div>
                                                                        <p className="text-[10px] font-bold text-text-muted uppercase">Student Selected</p>
                                                                        <p className="text-[12px] font-medium text-[#EF4444]">{err.selected}</p>
                                                                    </div>
                                                                    <div>
                                                                        <p className="text-[10px] font-bold text-text-muted uppercase">Correct Answer</p>
                                                                        <p className="text-[12px] font-medium text-[#22C55E]">{err.correct}</p>
                                                                    </div>
                                                                </div>
                                                                <div className="pl-8 pt-2 border-t border-red-100/50">
                                                                    <p className="text-[10px] font-bold text-[#F59E0B] uppercase">Mentor Insight</p>
                                                                    <p className="text-[12px] font-medium text-text-secondary">{err.reason}</p>
                                                                </div>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </>
                                            ) : (
                                                <div className="flex items-center gap-3 text-[#22C55E] bg-[#22C55E]/5 p-4 rounded-xl border border-[#22C55E]/10">
                                                    <CheckCircle2 className="w-5 h-5" />
                                                    <p className="text-[14px] font-bold">Perfect or near-perfect performance. No major misconceptions identified.</p>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </motion.div>
                        ) : activeTab === 'doubts' ? (
                            <motion.div 
                                initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
                                className="space-y-4"
                            >
                                {STUDENT_DATA.doubts.map((doubt) => (
                                    <div key={doubt.id} className="bg-white border border-border-main rounded-xl p-6 shadow-soft relative overflow-hidden group hover:border-[#FF8A5B]/30 transition-all">
                                        <div className="flex items-start justify-between mb-4">
                                            <div className="flex items-center gap-3">
                                                <div className={`p-2 rounded-lg ${doubt.status === 'pending' ? 'bg-[#F59E0B]/10 text-[#F59E0B]' : 'bg-[#22C55E]/10 text-[#22C55E]'}`}>
                                                    <MessageSquare className="w-5 h-5" />
                                                </div>
                                                <div>
                                                    <h4 className="text-[15px] font-bold text-text-primary">{doubt.title}</h4>
                                                    <p className="text-[11px] text-text-muted font-bold uppercase">{doubt.date}</p>
                                                </div>
                                            </div>
                                            <Badge variant={doubt.status === 'pending' ? 'yellow' : 'green'} size="sm">{doubt.status}</Badge>
                                        </div>
                                        <p className="text-[14px] text-text-secondary font-medium leading-relaxed mb-6">"{doubt.text}"</p>
                                        <div className="flex gap-2">
                                            <button className="flex-1 py-2.5 bg-[#FF8A5B] text-white text-[12px] font-bold rounded-lg shadow-md hover:bg-[#FF9E75] transition-all">Reply to Doubt</button>
                                            <button className="px-4 py-2.5 bg-white border border-border-main text-text-primary text-[12px] font-bold rounded-lg hover:bg-gray-50 transition-all">Mark Resolved</button>
                                        </div>
                                    </div>
                                ))}
                            </motion.div>
                        ) : (
                            <motion.div 
                                initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
                                className="space-y-6"
                            >
                                {/* Attention Trends Chart Placeholder */}
                                <div className="bg-white border border-border-main rounded-xl p-8 shadow-soft">
                                    <h3 className="text-xl font-bold text-text-primary tracking-tight mb-8">Attention Persistence</h3>
                                    <div className="h-48 w-full bg-bg-secondary/50 rounded-xl border border-dashed border-border-main flex items-center justify-center">
                                         <p className="text-text-muted font-bold text-sm">Focus Analytics Visualization (Mock)</p>
                                    </div>
                                </div>
                                <div className="grid grid-cols-2 gap-6">
                                    <div className="bg-white border border-border-main rounded-xl p-6 shadow-soft">
                                        <h4 className="text-[11px] font-bold text-text-muted uppercase tracking-widest mb-4">Struggle Topics</h4>
                                        <div className="space-y-3">
                                            {['Backpropagation', 'Recurrent Nets'].map(t => (
                                                <div key={t} className="flex items-center justify-between p-3 rounded-lg bg-red-50 text-[#EF4444] text-[13px] font-bold border border-red-100">
                                                    {t} <AlertCircle className="w-4 h-4" />
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                    <div className="bg-white border border-border-main rounded-xl p-6 shadow-soft">
                                        <h4 className="text-[11px] font-bold text-text-muted uppercase tracking-widest mb-4">Strengths</h4>
                                        <div className="space-y-3">
                                            {['Data Preparation', 'Visualization'].map(t => (
                                                <div key={t} className="flex items-center justify-between p-3 rounded-lg bg-green-50 text-[#22C55E] text-[13px] font-bold border border-green-100">
                                                    {t} <CheckCircle2 className="w-4 h-4" />
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>

                {/* Sidebar Column */}
                <div className="space-y-6">
                    <div className="bg-white border border-border-main rounded-xl p-6 shadow-soft">
                        <h3 className="text-[15px] font-bold text-text-primary mb-6 flex items-center gap-2">
                            <Clock className="w-4 h-4 text-[#FF8A5B]" /> Recent Progress
                        </h3>
                        <div className="space-y-6 relative before:absolute before:left-[11px] before:top-2 before:bottom-2 before:w-[1px] before:bg-border-main">
                            {[
                                { title: 'Studied: CNN Basics', time: '2h ago', icon: Brain },
                                { title: 'Took: Neural Nets Quiz', time: '4h ago', icon: Award },
                                { title: 'Booked: Mentor Session', time: 'Yesterday', icon: Calendar }
                            ].map((item, i) => (
                                <div key={i} className="flex gap-4 relative">
                                    <div className="w-6 h-6 rounded-full bg-white border-2 border-[#FF8A5B] flex-shrink-0 z-10" />
                                    <div>
                                        <p className="text-[13px] font-bold text-text-primary leading-none">{item.title}</p>
                                        <p className="text-[11px] text-text-muted mt-1.5">{item.time}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="bg-[#FF8A5B] rounded-xl p-8 text-white shadow-lg shadow-[#FF8A5B]/20 relative overflow-hidden group cursor-pointer">
                        <div className="relative z-10">
                            <Video className="w-8 h-8 mb-4 opacity-80" />
                            <h3 className="text-xl font-bold leading-tight">Start Direct<br/>Review Session</h3>
                            <p className="text-[12px] opacity-80 font-medium mt-2">Open a real-time collaborative workspace with {STUDENT_DATA.name.split(' ')[0]}.</p>
                            <button className="mt-6 w-full py-3 bg-white text-[#FF8A5B] rounded-xl font-bold group-hover:bg-gray-50 transition-all shadow-sm">
                                Start Zoom Meet
                            </button>
                        </div>
                        <Activity className="absolute -right-4 -bottom-4 w-32 h-32 text-white/10" />
                    </div>
                </div>
            </div>
        </div>
    )
}

export default StudentDetail
