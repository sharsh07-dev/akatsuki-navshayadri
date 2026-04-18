import { useState, useCallback } from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
    BookOpen, Target, Zap, ChevronRight, ChevronDown, CheckCircle2,
    RotateCcw, AlertCircle, Play, Map, PlusCircle, LayoutDashboard
} from 'lucide-react'
import useLearningStore from '../../store/useLearningStore'
import useAuthStore from '../../store/useAuthStore'
import { MOCK_COURSES } from '../../constants'
import UnitCompletionModal from '../../components/ui/UnitCompletionModal'
import Badge from '../../components/ui/Badge'
import toast from 'react-hot-toast'

// ── Full Adaptive Course Data ─────────────────────────────────────────────────
const ALL_COURSES = [
    ...MOCK_COURSES,
    {
        id: 'dsa201', title: 'Data Structures & Algorithms',
        domain: 'Computer Science', description: 'Arrays, Two Pointers, Sorting — master the foundations of DSA',
        units: 3, estimatedHours: 20, difficulty: 'intermediate',
        tags: ['arrays', 'sorting', 'recursion'], instructor: 'AdaptEd Academy', rating: 4.9, enrolled: 3200,
    },
    {
        id: 'os301', title: 'Operating Systems',
        domain: 'Computer Science', description: 'Processes, Threads, Scheduling and memory management',
        units: 4, estimatedHours: 22, difficulty: 'intermediate',
        tags: ['processes', 'threads', 'scheduling'], instructor: 'AdaptEd Academy', rating: 4.7, enrolled: 980,
    },
    {
        id: 'db201', title: 'Database Systems',
        domain: 'Computer Science', description: 'SQL Queries, Joins, Indexing for backend development',
        units: 3, estimatedHours: 16, difficulty: 'beginner',
        tags: ['sql', 'joins', 'indexing'], instructor: 'AdaptEd Academy', rating: 4.8, enrolled: 1450,
    },
]

const ADAPTIVE_COURSES = {

    ml201: {
        units: [
            {
                id: 'u1', title: 'Supervised Learning', emoji: '🎓',
                concepts: [
                    { id: 'c1', name: 'Regression', questions: [
                        { q: 'What does Linear Regression minimize?', opts: ['Cross-entropy', 'Mean Squared Error', 'Hinge loss', 'KL-divergence'], ans: 'Mean Squared Error', concept: 'Regression', diff: 'easy', exp: 'Linear Regression minimizes sum of squared differences.' },
                        { q: 'Best metric for regression problems?', opts: ['Accuracy', 'F1-Score', 'RMSE', 'ROC-AUC'], ans: 'RMSE', concept: 'Regression', diff: 'easy', exp: 'RMSE measures average prediction error in the same unit as the target.' },
                        { q: 'What is overfitting?', opts: ['Well on train, poor on test', 'Well on test, poor on train', 'High bias', 'Cannot converge'], ans: 'Well on train, poor on test', concept: 'Regression', diff: 'medium', exp: 'Overfitting: model memorizes training data including noise, generalizes poorly.' },
                    ]},
                    { id: 'c2', name: 'Classification', questions: [
                        { q: 'Logistic Regression output range?', opts: ['0 and ∞', '−1 and 1', '0 and 1', '−∞ and ∞'], ans: '0 and 1', concept: 'Classification', diff: 'easy', exp: 'Sigmoid squashes output to (0, 1), interpretable as probability.' },
                        { q: 'What does a confusion matrix show?', opts: ['Loss over epochs', 'TP, FP, TN, FN', 'Feature importance', 'Learning rate'], ans: 'TP, FP, TN, FN', concept: 'Classification', diff: 'medium', exp: 'Confusion matrix breaks down predictions to evaluate classifier quality.' },
                    ]},
                ],
            },
        ],
    },
    web301: {
        units: [
            {
                id: 'u1', title: 'HTML & CSS Foundations', emoji: '🌐',
                concepts: [
                    { id: 'c1', name: 'HTML Basics', questions: [
                        { q: 'Which HTML tag defines the browser tab title?', opts: ['<head>', '<title>', '<h1>', '<meta>'], ans: '<title>', concept: 'HTML', diff: 'easy', exp: '<title> inside <head> sets the title shown in the browser tab.' },
                        { q: 'What does "semantic HTML" mean?', opts: ['HTML with inline styles', 'HTML tags that convey meaning', 'Minified HTML', 'HTML with JS'], ans: 'HTML tags that convey meaning', concept: 'HTML', diff: 'easy', exp: 'Semantic tags like <article>, <nav> describe role of content.' },
                    ]},
                    { id: 'c2', name: 'CSS Fundamentals', questions: [
                        { q: 'What does Flexbox primarily control?', opts: ['Grid layout', 'One-dimensional layout', 'Font styles', 'Animations'], ans: 'One-dimensional layout', concept: 'CSS', diff: 'easy', exp: 'Flexbox manages layout along a single axis — row or column.' },
                        { q: 'Which property controls space OUTSIDE an element?', opts: ['padding', 'border', 'margin', 'outline'], ans: 'margin', concept: 'CSS', diff: 'easy', exp: 'Margin = outside; padding = inside.' },
                    ]},
                ],
            },
            {
                id: 'u2', title: 'JavaScript Basics', emoji: '⚡',
                concepts: [
                    { id: 'c3', name: 'JS Fundamentals', questions: [
                        { q: 'Output of: typeof null?', opts: ['"null"', '"undefined"', '"object"', '"number"'], ans: '"object"', concept: 'JS Basics', diff: 'medium', exp: '"typeof null" returns "object" — a historical JS bug.' },
                        { q: 'What does === check in JavaScript?', opts: ['Value only', 'Type only', 'Value AND type', 'Reference'], ans: 'Value AND type', concept: 'JS Basics', diff: 'easy', exp: 'Strict equality checks both value and type without coercion.' },
                    ]},
                ],
            },
        ],
    },
    ds101: {
        units: [
            {
                id: 'u1', title: 'Python & Pandas', emoji: '🐍',
                concepts: [
                    { id: 'c1', name: 'Python Basics', questions: [
                        { q: 'What does range(5) produce?', opts: ['[1,2,3,4,5]', '[0,1,2,3,4]', '[0,1,2,3,4,5]', '[1,2,3,4]'], ans: '[0,1,2,3,4]', concept: 'Python', diff: 'easy', exp: 'range(5) generates 0 to 4 — 5 elements, 0-indexed.' },
                        { q: 'Which Python data type is immutable?', opts: ['List', 'Dictionary', 'Set', 'Tuple'], ans: 'Tuple', concept: 'Python', diff: 'easy', exp: 'Tuples cannot be modified after creation.' },
                    ]},
                ],
            },
        ],
    },
    sec401: {
        units: [
            {
                id: 'u1', title: 'Security Fundamentals', emoji: '🔐',
                concepts: [
                    { id: 'c1', name: 'Web Security', questions: [
                        { q: 'What does SQL Injection attack?', opts: ['Web server files', 'Database queries', 'Network packets', 'CSS styles'], ans: 'Database queries', concept: 'Security', diff: 'easy', exp: 'SQL injection manipulates database queries to bypass auth or extract data.' },
                        { q: 'Protocol for secure HTTP?', opts: ['FTP', 'SSH', 'HTTPS', 'SMTP'], ans: 'HTTPS', concept: 'Security', diff: 'easy', exp: 'HTTPS uses TLS/SSL to encrypt client-server communication.' },
                    ]},
                ],
            },
        ],
    },
    dsa201: {
        units: [
            {
                id: 'u1', title: 'Recursion & Backtracking', emoji: '🔄',
                concepts: [
                    { id: 'c1', name: 'Recursion', questions: [
                        { q: 'What is the base case in recursion?', opts: ['The first call', 'The condition that stops recursion', 'The return value', 'The recursive call'], ans: 'The condition that stops recursion', concept: 'Recursion', diff: 'easy', exp: 'Base case prevents infinite recursion — it\'s the simplest solvable subproblem.' },
                        { q: 'What problem does a missing base case cause?', opts: ['Slow performance', 'Stack overflow', 'Wrong output', 'Compilation error'], ans: 'Stack overflow', concept: 'Recursion', diff: 'easy', exp: 'Without a base case, calls stack up infinitely, causing a stack overflow.' },
                    ]},
                ],
            },
        ],
    },
    os301: {
        units: [
            {
                id: 'u1', title: 'Process Scheduling', emoji: '⚙️',
                concepts: [
                    { 
                        id: 'c1', name: 'Starving and Aging', 
                        content: [
                            { type: 'header', text: 'Starvation in Process Scheduling' },
                            { type: 'text', text: 'Starvation in process scheduling occurs when a process is repeatedly denied the resources it requires because other processes are prioritized. This typically happens in priority-based scheduling systems, where processes with higher priority keep arriving, causing lower-priority processes to be delayed indefinitely.' },
                            { type: 'image', url: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=800&q=80', caption: 'Visual representation of high-priority tasks bypassing lower-priority ones in the CPU queue.' },
                            { type: 'header', text: 'Starvation as a Problem' },
                            { type: 'text', text: 'Starvation can be a critical issue in scheduling because it leads to inefficient system performance. When certain processes are never executed, it can make the system unstable and leave tasks unfinished. This can disrupt the operation of time-sensitive tasks and compromise the fairness of resource allocation.' },
                            { type: 'header', text: 'Ageing as a Solution to the Starvation Problem' },
                            { type: 'text', text: 'Ageing is a method used to combat starvation by gradually increasing the priority of a process the longer it waits in the queue. This ensures that processes with lower priority will eventually gain a higher priority, allowing them to execute after a reasonable amount of time. Ageing helps maintain balance within the system by making sure that no process waits indefinitely for resources.' },
                            { type: 'image', url: 'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=800&q=80', caption: 'How processes "age" into higher priority tiers over time.' },
                        ],
                        questions: [
                            { q: 'What is a process?', opts: ['A program file on disk', 'A program in execution', 'A CPU core', 'A memory block'], ans: 'A program in execution', concept: 'OS', diff: 'easy', exp: 'A process is an instance of a running program with its own memory space.' },
                            { q: 'What do threads share within a process?', opts: ['Stack', 'Registers', 'Memory (heap)', 'Program counter'], ans: 'Memory (heap)', concept: 'OS', diff: 'medium', exp: 'Threads share the heap but each has its own stack and registers.' },
                            { q: 'How does Ageing solve Starvation?', opts: ['By deleting old processes', 'By increasing priority over time', 'By reducing CPU clock speed', 'By adding more memory'], ans: 'By increasing priority over time', concept: 'OS', diff: 'medium', exp: 'Ageing gradually bumps up the priority of waiting tasks.' }
                        ]
                    },
                ],
            },
        ],
    },
    db201: {
        units: [
            {
                id: 'u1', title: 'SQL Queries', emoji: '🗄️',
                concepts: [
                    { id: 'c1', name: 'SQL Basics', questions: [
                        { q: 'Which SQL keyword retrieves data?', opts: ['INSERT', 'UPDATE', 'SELECT', 'DELETE'], ans: 'SELECT', concept: 'SQL', diff: 'easy', exp: 'SELECT is the primary SQL statement for querying and retrieving data.' },
                        { q: 'What does JOIN do in SQL?', opts: ['Deletes rows', 'Combines rows from two tables', 'Sorts results', 'Groups data'], ans: 'Combines rows from two tables', concept: 'SQL', diff: 'easy', exp: 'JOIN merges related rows from multiple tables based on a condition.' },
                        { q: 'What is a PRIMARY KEY?', opts: ['Any column', 'Unique identifier for each row', 'Foreign reference', 'Auto-increment only'], ans: 'Unique identifier for each row', concept: 'SQL', diff: 'easy', exp: 'Primary key uniquely identifies each row and cannot be NULL.' },
                    ]},
                ],
            },
        ],
    },
}

// ── Adaptive Engine ───────────────────────────────────────────────────────────
const getMasteryColor = (s) => '#FF8A5B'
const getMasteryLabel = (s) => 'COMPLETED'
const COURSE_EMOJIS = { cs101: '💻', ml201: '🤖', web301: '🌐', ds101: '📊', sec401: '🔐', dsa201: '🔄', os301: '⚙️', db201: '🗄️' }

// ── Main Component ────────────────────────────────────────────────────────────
const CourseCatalog = () => {
    const { enrolledCourses, courseProgress, updateCourseProgress } = useLearningStore()
    const { profile } = useAuthStore()
    const enrolledList = ALL_COURSES.filter(c => enrolledCourses.includes(c.id))

    const [selectedCourse, setSelectedCourse] = useState(null)
    const [expandedUnit, setExpandedUnit] = useState(null)
    const [learningState, setLearningState] = useState(null)
    const [quizState, setQuizState] = useState(null)
    const [completionData, setCompletionData] = useState(null)
    const [showCompletion, setShowCompletion] = useState(false)
    const [masteryMap, setMasteryMap] = useState({})
    const [showExplanation, setShowExplanation] = useState(false)
    const [lastAnswer, setLastAnswer] = useState(null)

    const courseData = selectedCourse ? ADAPTIVE_COURSES[selectedCourse.id] : null

    const startLearning = useCallback((concept) => {
        setLearningState(concept)
        setQuizState(null)
    }, [])

    const startQuiz = useCallback((concept) => {
        const questions = concept.questions.slice(0, 5)
        setQuizState({ concept: concept.name, conceptRef: concept, questions, currentIdx: 0, score: 0, answers: [], done: false, message: `Knowledge Check — All the best!` })
        setShowExplanation(false)
        setLastAnswer(null)
    }, [])

    const handleAnswer = useCallback((selectedOpt) => {
        if (!quizState || showExplanation) return
        const q = quizState.questions[quizState.currentIdx]
        const correct = selectedOpt === q.ans

        const message = correct ? '✅ Correct! Great job.' : '❌ Incorrect. Study the explanation.'

        setLastAnswer({ correct, selectedOpt, explanation: q.exp, correctAns: q.ans })
        setShowExplanation(true)
        setQuizState(prev => ({ ...prev, score: prev.score + (correct ? 1 : 0), message }))
    }, [quizState, showExplanation])

    const nextQuestion = useCallback(() => {
        if (!quizState) return
        const next = quizState.currentIdx + 1
        if (next >= quizState.questions.length) {
            const currentPct = Math.round((quizState.score / quizState.questions.length) * 100)



            const finalPct = Math.round((quizState.score / quizState.questions.length) * 100)
            setQuizState(prev => ({ ...prev, done: true, finalPct }))
            if (selectedCourse) updateCourseProgress(selectedCourse.id, Math.min(100, (courseProgress[selectedCourse.id] || 0) + 10))

            // ── Fire the Unit Completion Orchestrator ──────────────────
            const unit = quizState.concept
            const courseUnits = selectedCourse ? ADAPTIVE_COURSES[selectedCourse.id]?.units || [] : []
            const unitObj = courseUnits.flatMap(u => u.concepts).find(c => c.name === unit)
            const concepts = unitObj?.questions?.map(q => q.concept).filter((v, i, a) => a.indexOf(v) === i) || [unit]
            setCompletionData({
                name: profile?.displayName || 'Student',
                course: selectedCourse?.title || '',
                unit,
                concepts,
                mastery: finalPct,
                goal: profile?.careerGoal || 'a career in tech',
                quizScore: quizState.score,
                quizTotal: quizState.questions.length,
            })
            setTimeout(() => setShowCompletion(true), 600)
        } else {
            setQuizState(prev => ({ ...prev, currentIdx: next }))
        }
        setShowExplanation(false)
        setLastAnswer(null)
    }, [quizState, selectedCourse, courseProgress, updateCourseProgress, profile])

    // ── Empty state ───────────────────────────────────────────────────
    if (!selectedCourse && enrolledList.length === 0) {
        return (
            <div className="space-y-8 relative z-10">
                <div>
                    <h1 className="text-[28px] font-bold text-text-primary tracking-tight mb-1">My Courses</h1>
                    <p className="text-text-secondary text-[15px] font-medium tracking-tight">Your active learning modules and curriculums</p>
                </div>
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-20 bg-white rounded-xl border border-border-main shadow-soft">
                    <div className="text-6xl mb-6">📚</div>
                    <h2 className="text-[19px] font-semibold text-text-primary tracking-tight mb-2">No Courses Enrolled</h2>
                    <p className="text-text-secondary text-[15px] font-medium mb-8">Discover your next learning adventure in the catalog.</p>
                    <Link to="/student/dashboard" className="inline-flex items-center gap-2 bg-[#FF8A5B] text-white px-6 py-3 rounded-xl text-[15px] font-bold tracking-tight hover:bg-[#FF9E75] transition-all shadow-md active:scale-95">
                        <LayoutDashboard className="w-[18px] h-[18px]" /> Go to Dashboard
                    </Link>
                </motion.div>
            </div>
        )
    }

    // ── Course grid (no course selected) ─────────────────────────────
    if (!selectedCourse) {
        return (
            <div className="space-y-8 relative z-10">
                <div className="flex items-start justify-between flex-wrap gap-4">
                    <div>
                        <h1 className="text-[28px] font-bold text-text-primary tracking-tight mb-1">My Courses</h1>
                        <p className="text-text-secondary text-[15px] font-medium tracking-tight">Your adaptive learning portfolio</p>
                    </div>
                    <Link to="/student/dashboard" className="flex items-center gap-2 bg-white border border-black/[0.08] text-text-primary px-5 py-2.5 rounded-full text-[13px] font-semibold tracking-tight hover:bg-[#F5F5F7] transition-all shadow-sm active:scale-95">
                        <LayoutDashboard className="w-[18px] h-[18px]" /> Dashboard
                    </Link>
                </div>

                <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-6">
                    {enrolledList.map((course, i) => {
                        const progress = courseProgress[course.id] || 0
                        const adaptData = ADAPTIVE_COURSES[course.id]
                        const conceptCount = adaptData ? adaptData.units.reduce((a, u) => a + u.concepts.length, 0) : 0
                        
                        // Categories pastel mapping
                        const pastelMap = {
                            'Computer Science': 'var(--pastel-lavender)',
                            'Data Science': 'var(--pastel-blue)',
                            'Interview Prep': 'var(--pastel-mint)',
                            'default': 'var(--pastel-peach)'
                        }
                        const cardBg = pastelMap[course.domain] || pastelMap.default

                        return (
                            <motion.div key={course.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }}
                                className="group bg-white border border-border-main rounded-xl overflow-hidden hover:shadow-lg transition-all duration-300 cursor-pointer shadow-soft"
                                onClick={() => { setSelectedCourse(course); setExpandedUnit(null); setQuizState(null) }}
                            >
                                <div className="h-[140px] relative flex items-center justify-center text-[56px] transition-colors" style={{ backgroundColor: cardBg }}>
                                    <div className="absolute inset-0 bg-white/40 backdrop-blur-[2px]" />
                                    <span className="z-10 drop-shadow-sm group-hover:scale-105 transition-transform">{COURSE_EMOJIS[course.id] || '📚'}</span>
                                    <div className="absolute top-4 right-4 z-10 flex items-center gap-1.5 bg-white shadow-sm text-text-primary text-[10px] font-bold px-2.5 py-1 rounded-lg tracking-wider uppercase">
                                        <BookOpen className="w-3.5 h-3.5 text-[#FF8A5B]" /> Course Module
                                    </div>
                                </div>
                                <div className="p-6 space-y-5">
                                    <div>
                                        <h3 className="text-[17px] font-bold text-text-primary tracking-tight leading-snug">{course.title}</h3>
                                        <p className="text-[13px] text-text-secondary font-medium tracking-tight mt-1">{conceptCount} Concepts · {course.units} Modules</p>
                                    </div>
                                    <div className="space-y-2">
                                        <div className="flex justify-between text-xs font-bold tracking-tight">
                                            <span className="text-text-muted uppercase">Progress</span>
                                            <span className="text-[#FF8A5B]">{progress}%</span>
                                        </div>
                                        <div className="progress-bar">
                                            <div className="progress-fill" style={{ width: `${progress}%` }} />
                                        </div>
                                    </div>
                                    <button className="w-full bg-bg-secondary text-text-primary border border-border-main py-3 rounded-xl font-bold text-[14px] tracking-tight flex items-center justify-center gap-2 group-hover:bg-[#FF8A5B] group-hover:text-white group-hover:border-transparent transition-all">
                                        <Play className="w-[18px] h-[18px] transition-transform group-hover:scale-110" /> Resume Journey
                                    </button>
                                </div>
                            </motion.div>
                        )
                    })}
                </div>
            </div>
        )
    }

    // ── Course Detail + Adaptive Quiz ─────────────────────────────────
    return (
        <>
            <div className="space-y-6 relative z-10">
                {/* Breadcrumb */}
                <div className="flex items-center gap-2 text-[13px] font-medium text-text-secondary">
                    <button onClick={() => { setSelectedCourse(null); setQuizState(null) }} className="hover:text-text-primary transition-colors flex items-center gap-1.5">
                        <Map className="w-4 h-4" /> Portfolio
                    </button>
                    <ChevronRight className="w-3.5 h-3.5 opacity-40" />
                    <span className="text-text-primary font-semibold">{selectedCourse.title}</span>
                </div>

            <div className="relative overflow-hidden rounded-[16px] p-8 border border-border-main bg-white shadow-soft">
                <div className="absolute top-0 right-0 w-64 h-64 opacity-5 pointer-events-none">
                    <div className="w-full h-full rounded-full bg-[#FF8A5B] blur-[80px] transform translate-x-20 -translate-y-20" />
                </div>
                <div className="relative flex items-center justify-between flex-wrap gap-6">
                    <div>
                        <div className="flex items-center gap-2 mb-3">
                            <Badge variant="blue" size="sm">
                                <BookOpen className="w-3.5 h-3.5 mr-1.5" /> Standard Curriculum
                            </Badge>
                        </div>
                        <h2 className="text-4xl font-bold text-text-primary tracking-tight mb-2">{selectedCourse.title}</h2>
                        <p className="text-text-secondary text-[16px] font-medium leading-relaxed max-w-2xl">{selectedCourse.description}</p>
                    </div>
                    <div className="bg-bg-secondary px-6 py-4 rounded-xl text-center border border-border-main">
                        <div className="text-3xl font-bold text-[#FF8A5B] leading-none mb-1">{courseProgress[selectedCourse.id] || 0}%</div>
                        <div className="text-[11px] text-text-secondary font-bold uppercase tracking-wider">Completion</div>
                    </div>
                </div>
                {/* Mastery metrics removed */}
            </div>

            {/* Learning View */}
            <AnimatePresence mode="wait">
                {learningState && !quizState && (
                    <motion.div
                        key="learning"
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                        className="bg-white rounded-[32px] border border-black/[0.08] shadow-sm overflow-hidden min-h-[600px] flex flex-col"
                    >
                        <div className="px-8 pt-8 pb-6 flex items-center justify-between border-b border-border-main">
                            <div>
                                <h3 className="text-2xl font-bold text-text-primary tracking-tight">{learningState.name}</h3>
                                <p className="text-text-secondary font-medium text-sm mt-1">Conceptual Deep Dive</p>
                            </div>
                            <button onClick={() => setLearningState(null)} className="p-2 hover:bg-bg-secondary rounded-full transition-colors">
                                <RotateCcw className="w-5 h-5 text-text-secondary" />
                            </button>
                        </div>

                        {/* Learning Content */}
                        <div className="flex-1 overflow-y-auto px-8 md:px-16 py-10 space-y-10 scrollbar-hide bg-white">
                            {(learningState.content || [
                                { type: 'header', text: `Core Concept: ${learningState.name}` },
                                { type: 'text', text: 'Prepare yourself for an in-depth exploration. This module has been synthesized by our AI to provide the most efficient cognitive path to mastery.' },
                                { type: 'image', url: 'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?auto=format&fit=crop&w=1000&q=80', caption: 'The journey to intelligence starts with a single foundational block.' },
                            ]).map((item, idx) => (
                                <div key={idx} className="max-w-[800px] mx-auto">
                                    {item.type === 'header' && (
                                        <h4 className="text-[28px] md:text-[34px] font-bold text-text-primary tracking-tight mb-8 mt-4 leading-tight border-b border-black/[0.04] pb-4">{item.text}</h4>
                                    )}
                                    {item.type === 'text' && (
                                        <p className="text-[18px] md:text-[20px] leading-[1.6] text-text-secondary font-medium tracking-tight mb-8">
                                            {item.text}
                                        </p>
                                    )}
                                    {item.type === 'image' && (
                                        <div className="my-12 group">
                                            <div className="overflow-hidden rounded-3xl border border-black/[0.08] shadow-md transition-shadow hover:shadow-lg">
                                                <img src={item.url} alt="Concept Illustration" className="w-full h-auto object-cover transform transition-transform duration-700 group-hover:scale-[1.02]" />
                                            </div>
                                            {item.caption && (
                                                <div className="mt-4 flex items-center justify-center gap-2">
                                                    <div className="w-1 h-1 rounded-full bg-text-muted" />
                                                    <p className="text-[13px] text-text-muted font-medium italic">
                                                        {item.caption}
                                                    </p>
                                                    <div className="w-1 h-1 rounded-full bg-text-muted" />
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>

                        {/* Footer Action */}
                        <div className="px-8 py-8 bg-bg-secondary border-t border-border-main flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-full bg-[#FF8A5B]/[0.06] flex items-center justify-center text-[#FF8A5B]">
                                    <Brain className="w-5 h-5" />
                                </div>
                                <div>
                                    <p className="text-sm font-semibold text-text-primary">Ready for Assessment?</p>
                                    <p className="text-xs text-text-secondary font-medium">Test your knowledge to gain XP</p>
                                </div>
                            </div>
                            <button
                                onClick={() => startQuiz(learningState)}
                                className="bg-[#FF8A5B] text-white px-8 py-3 rounded-xl font-bold tracking-tight hover:bg-[#FF9E75] transition-all shadow-md active:scale-95 flex items-center gap-2"
                            >
                                Start Assessment <ChevronRight className="w-4 h-4" />
                            </button>
                        </div>
                    </motion.div>
                )}

                {/* Quiz Modal */}
                {quizState && (
                    <motion.div
                        key="quiz"
                        initial={{ opacity: 0, scale: 0.98 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.98 }}
                        className="bg-white border border-border-main rounded-xl p-8 shadow-soft"
                    >
                        {quizState.done ? (
                            <div className="text-center py-10">
                                <div className="text-7xl mb-6">{quizState.finalPct >= 80 ? '🏆' : quizState.finalPct >= 50 ? '⚡' : '🔄'}</div>
                                <h3 className="text-3xl font-bold text-text-primary tracking-tight mb-2">Assessment Complete</h3>
                                <div className="text-6xl font-bold mb-4" style={{ color: getMasteryColor(quizState.finalPct) }}>{quizState.finalPct}%</div>
                                <p className="text-text-secondary font-medium text-lg mb-8">{quizState.score}/{quizState.questions.length} Concepts Mastered</p>
                                
                                <div className="flex items-center justify-center gap-4">
                                    <button onClick={() => { setQuizState(null); setLearningState(null) }} className="px-8 py-3 rounded-xl bg-bg-secondary text-text-primary font-bold tracking-tight hover:bg-gray-200 transition-all">Back to Home</button>
                                    <button onClick={() => startQuiz(learningState)} className="flex items-center gap-2 px-8 py-3 rounded-xl bg-[#FF8A5B] text-white font-bold tracking-tight hover:bg-[#FF9E75] transition-all shadow-md">
                                        <RotateCcw className="w-4 h-4" /> Retry
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <>
                                <div className="flex items-center justify-between mb-8">
                                    <div>
                                        <div className="flex items-center gap-2 mb-1">
                                            <span className="text-xs font-bold text-[#FF8A5B] uppercase tracking-wider">{quizState.concept}</span>
                                            <span className="text-[10px] px-2 py-0.5 rounded-full bg-bg-secondary text-text-secondary font-bold uppercase">{getDifficulty(quizState.mastery ?? 50)}</span>
                                        </div>
                                        <p className="text-sm font-semibold text-text-secondary">Step {quizState.currentIdx + 1} of {quizState.questions.length}</p>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-xs font-bold text-text-muted uppercase tracking-widest mb-1">Mastery Index</p>
                                        <p className="text-2xl font-bold" style={{ color: getMasteryColor(quizState.mastery ?? 50) }}>{quizState.mastery ?? 50}%</p>
                                    </div>
                                </div>

                                <div className="h-1.5 w-full bg-bg-secondary rounded-full mb-8 overflow-hidden">
                                    <div className="h-full bg-[#FF8A5B] transition-all duration-700 rounded-full" style={{ width: `${(quizState.currentIdx / quizState.questions.length) * 100}%` }} />
                                </div>

                                <div className="bg-bg-secondary rounded-xl px-5 py-3 mb-8 flex items-center gap-3">
                                    <Brain className="w-5 h-5 text-[#FF8A5B]" />
                                    <p className="text-[13px] font-medium text-text-secondary leading-tight">{quizState.message}</p>
                                </div>

                                <p className="text-xl font-bold text-text-primary mb-8 leading-snug">{quizState.questions[quizState.currentIdx]?.q}</p>

                                <div className="grid grid-cols-1 gap-3 mb-8">
                                    {quizState.questions[quizState.currentIdx]?.opts.map((opt, oi) => {
                                        let cls = 'bg-white border-border-main text-text-primary hover:border-[#FF8A5B]/40 hover:bg-[#FF8A5B]/[0.02]'
                                        if (showExplanation) {
                                            if (opt === lastAnswer?.correctAns) cls = 'bg-green-50 border-[#22C55E] text-[#22C55E]'
                                            else if (opt === lastAnswer?.selectedOpt && !lastAnswer?.correct) cls = 'bg-red-50 border-[#EF4444] text-[#EF4444]'
                                            else cls = 'bg-gray-50 border-transparent text-text-muted opacity-50'
                                        }
                                        return (
                                            <button key={oi} disabled={showExplanation}
                                                onClick={() => handleAnswer(opt)}
                                                className={`w-full text-left px-5 py-4 rounded-2xl border font-semibold text-[15px] transition-all ${cls} shadow-sm`}
                                            >
                                                <span className="font-bold text-xs opacity-40 mr-4">{['A', 'B', 'C', 'D'][oi]}</span>{opt}
                                            </button>
                                        )
                                    })}
                                </div>

                                <AnimatePresence>
                                    {showExplanation && lastAnswer && (
                                        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                                            className={`p-6 rounded-2xl border ${lastAnswer.correct ? 'bg-[#22C55E]/5 border-[#22C55E]/20' : 'bg-[#F59E0B]/5 border-[#F59E0B]/20'}`}
                                        >
                                            <div className="flex items-center gap-2 mb-3">
                                                {lastAnswer.correct ? <CheckCircle2 className="w-5 h-5 text-[#22C55E]" /> : <AlertCircle className="w-5 h-5 text-[#F59E0B]" />}
                                                <span className="text-sm font-bold tracking-tight" style={{ color: lastAnswer.correct ? '#22C55E' : '#F59E0B' }}>
                                                    {lastAnswer.correct ? 'Fantastic!' : 'Needs Review'}
                                                </span>
                                            </div>
                                            <p className="text-[15px] text-text-secondary font-medium leading-relaxed mb-6">{lastAnswer.explanation}</p>
                                            <button onClick={nextQuestion} className="w-full bg-[#FF8A5B] text-white py-3.5 rounded-2xl font-bold text-[15px] tracking-tight hover:bg-[#FF9E75] transition-all shadow-sm">
                                                {quizState.currentIdx + 1 >= quizState.questions.length ? 'Finalize Assessment' : 'Next Concept'}
                                            </button>
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </>
                        )}
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Units Accordion */}
            {!quizState && !learningState && courseData && (
                <div className="space-y-4">
                    {courseData.units.map((unit, ui) => {
                        const isOpen = expandedUnit === unit.id
                        return (
                            <div key={unit.id} className="bg-white border border-black/[0.08] rounded-[24px] overflow-hidden shadow-sm">
                                <button className="w-full flex items-center justify-between p-6 hover:bg-[#F5F5F7] transition-all text-left" onClick={() => setExpandedUnit(isOpen ? null : unit.id)}>
                                    <div className="flex items-center gap-5">
                                        <div className="w-14 h-14 rounded-2xl bg-[#F5F5F7] border border-black/[0.05] flex items-center justify-center text-3xl shadow-sm">{unit.emoji}</div>
                                        <div>
                                            <div className="text-xs font-bold text-[#FF8A5B] uppercase tracking-wider mb-1">Unit {ui + 1}</div>
                                            <div className="font-bold text-text-primary text-lg tracking-tight">{unit.title}</div>
                                            <div className="text-sm text-text-secondary font-medium mt-0.5">{unit.concepts.length} Concept Modules</div>
                                        </div>
                                    </div>
                                    <ChevronDown className={`w-6 h-6 text-text-secondary transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} />
                                </button>

                                <AnimatePresence>
                                    {isOpen && (
                                        <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.25 }}>
                                            <div className="border-t border-black/[0.04] bg-white">
                                                {unit.concepts.map((concept) => {
                                                    const mastery = masteryMap[concept.name] ?? 50
                                                    const masteryColor = getMasteryColor(mastery)
                                                    const masteryLabel = getMasteryLabel(mastery)
                                                    const diff = getDifficulty(mastery)
                                                    return (
                                                        <div key={concept.id} className="p-6 flex items-center justify-between gap-6 hover:bg-black/[0.01] transition-all border-b last:border-0 border-black/[0.04]">
                                                            <div className="flex-1 min-w-0">
                                                                <div className="flex items-center gap-3 mb-3">
                                                                    <h4 className="font-bold text-text-primary text-[15px] tracking-tight">{concept.name}</h4>
                                                                    <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full border uppercase tracking-widest ${diff === 'hard' ? 'border-[#EF4444]/30 text-[#EF4444] bg-[#EF4444]/5' : diff === 'medium' ? 'border-[#F59E0B]/30 text-[#F59E0B] bg-[#F59E0B]/5' : 'border-[#22C55E]/30 text-[#22C55E] bg-[#22C55E]/5'}`}>{diff}</span>
                                                                </div>
                                                                <div className="flex items-center gap-4">
                                                                    <span className="text-xs font-semibold tracking-tight text-[#FF8A5B]">Ready to Check Knowledge</span>
                                                                </div>
                                                            </div>
                                                            <button
                                                                onClick={() => startLearning(concept)}
                                                                className="flex items-center gap-2 bg-white border border-black/[0.08] text-text-primary px-5 py-2.5 rounded-full font-semibold text-xs tracking-tight hover:bg-[#F5F5F7] transition-all shadow-sm active:scale-95 flex-shrink-0"
                                                            >
                                                                <Play className="w-4 h-4 text-[#FF8A5B]" /> Study Concept
                                                            </button>
                                                        </div>
                                                    )
                                                })}
                                            </div>
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </div>
                        )
                    })}

                    {!courseData && (
                        <div className="text-center py-16 bg-white/5 rounded-3xl border border-dashed border-white/10">
                            <div className="text-5xl mb-4">🚧</div>
                            <p className="text-text-muted font-black uppercase tracking-widest">Adaptive content coming soon!</p>
                        </div>
                    )}
                </div>
            )}
        </div>

            <UnitCompletionModal
                isOpen={showCompletion}
                onClose={() => setShowCompletion(false)}
                data={completionData}
            />
        </>
    )
}

export default CourseCatalog
