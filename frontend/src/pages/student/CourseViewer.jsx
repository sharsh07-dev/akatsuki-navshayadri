import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useParams, useNavigate, useLocation } from 'react-router-dom'
import { BookOpen, Play, CheckCircle, Lock, Brain, Activity, Clock, ChevronRight, X, Globe } from 'lucide-react'
import { useAttention } from '../../attention/AttentionContext'
import useAI from '../../hooks/useAI'
import useAuthStore from '../../store/useAuthStore'
import useLearningStore from '../../store/useLearningStore'
import { MOCK_COURSES, QUIZ_THRESHOLDS, ACHIEVEMENT_DEFINITIONS } from '../../constants'
import Button from '../../components/ui/Button'
import Badge from '../../components/ui/Badge'
import ProgressBar from '../../components/ui/ProgressBar'
import { AIThinking } from '../../components/ui/Loader'
import AttentionIndicator from '../../attention/AttentionIndicator'
import toast from 'react-hot-toast'

const CourseViewer = () => {
    const { courseId } = useParams()
    const location = useLocation()
    const navigate = useNavigate()
    const node = location.state?.node

    const course = node ? {
        id: node.id,
        title: node.title,
        description: node.description,
        difficulty: node.difficulty <= 2 ? 'beginner' : node.difficulty >= 4 ? 'advanced' : 'intermediate',
        xpReward: node.xpReward,
    } : MOCK_COURSES.find(c => c.id === courseId) || MOCK_COURSES[0]

    const MOCK_UNITS = node ? [
        { id: `u_${node.id}_1`, title: `${node.title}: Theory`, desc: 'Core concept breakdown', duration: `${Math.floor((node.estimatedHours || 1) * 30)}m`, type: 'lesson' },
        { id: `u_${node.id}_2`, title: `${node.title}: Application`, desc: 'Real-world usage', duration: `${Math.floor((node.estimatedHours || 1) * 20)}m`, type: 'project' },
        { id: `u_${node.id}_3`, title: `${node.title}: Challenge`, desc: 'Test mastery', duration: `10m`, type: 'quiz' }
    ] : [
        { id: 'u1', title: 'Introduction & Fundamentals', desc: 'Core concepts and overview', duration: '45m', type: 'lesson' },
        { id: 'u2', title: 'Deep Dive — Core Principles', desc: 'Building your foundation', duration: '60m', type: 'lesson' },
        { id: 'u3', title: 'Unit 1 Quiz', desc: 'Test your understanding', duration: '15m', type: 'quiz' },
        { id: 'u4', title: 'Practical Application', desc: 'Hands-on exercises', duration: '90m', type: 'project' },
        { id: 'u5', title: 'Advanced Concepts', desc: 'Level up your expertise', duration: '75m', type: 'lesson' },
        { id: 'u6', title: 'Final Assessment', desc: 'Full chapter evaluation', duration: '30m', type: 'quiz' },
    ]

    const [activeUnit, setActiveUnit] = useState(0)
    const [completedUnits, setCompletedUnits] = useState([0])
    const [showQuiz, setShowQuiz] = useState(false)
    const [quiz, setQuiz] = useState(null)
    const [selectedAnswers, setSelectedAnswers] = useState({})
    const [quizResult, setQuizResult] = useState(null)
    const [lessonConfig, setLessonConfig] = useState(null)
    const [lessonNotes, setLessonNotes] = useState('')
    const [showNotes, setShowNotes] = useState(false)

    const { attentionScore, focusLevel, distractionCount, startAttentionTracking, stopAttentionTracking } = useAttention()
    const { generateLesson, generateQuiz, generateNotes, isGenerating } = useAI()
    const { profile, addXP } = useAuthStore()
    const { masteryMap, updateMastery, submitQuiz, unlockAchievement, addNote, startSession, endSession } = useLearningStore()

    const unit = MOCK_UNITS[activeUnit]

    useEffect(() => {
        // Start AI attention tracking only while in the course viewer
        startAttentionTracking()
        
        // AI background tracking is already running from DashboardLayout
        // We just ensure we have a session started for this specific unit
        startSession(course, unit)
        // Generate lesson config
        generateLesson(profile, masteryMap, attentionScore).then(config => {
            if (config) setLessonConfig(config)
        })
        return () => { 
            stopAttentionTracking()
            endSession(profile?.uid).then(finalSession => {
                if (finalSession) {
                    toast.success('📊 Intelligence Session Saved', {
                        style: { background: '#1A1C1E', color: '#fff', fontSize: '12px', fontWeight: 'bold' }
                    })
                }
            })
        }
    }, [activeUnit, startAttentionTracking, stopAttentionTracking, endSession, profile?.uid])

    const handleGenerateQuiz = async () => {
        const questions = await generateQuiz(unit.title, lessonConfig?.difficultyLevel || 'intermediate', 5)
        if (questions) {
            setQuiz({ id: `quiz_${Date.now()}`, topic: unit.title, questions })
            setShowQuiz(true)
            setSelectedAnswers({})
            setQuizResult(null)
        }
    }

    const handleSubmitQuiz = async () => {
        const result = await submitQuiz(selectedAnswers, quiz, profile?.uid)
        setQuizResult(result)
        const score = result.score

        await updateMastery(unit.id, score, profile?.uid)
        await addXP(score >= 80 ? 150 : score >= 50 ? 75 : 25, `Quiz: ${unit.title}`)

        if (score >= 80) {
            toast.success('🎉 Excellent! Difficulty will increase next session.')
            await unlockAchievement(ACHIEVEMENT_DEFINITIONS.find(a => a.id === 'quiz_perfect') || { id: 'quiz_perfect', ...ACHIEVEMENT_DEFINITIONS[1] }, profile?.uid)
        } else if (score < 50) {
            toast('💡 Let\'s review this topic with a simpler approach.', { icon: '📚' })
        }
    }

    const handleGenerateNotes = async () => {
        const notes = await generateNotes(unit.title, course.description, profile)
        if (notes) {
            setLessonNotes(notes)
            setShowNotes(true)
            await addNote({ topic: unit.title, content: notes, courseId: course.id }, profile?.uid)
            toast.success('Notes saved to your library!')
        }
    }

    const handleCompleteUnit = async () => {
        if (!completedUnits.includes(activeUnit)) {
            setCompletedUnits(prev => [...prev, activeUnit])
            addXP(50, 'Unit completed')
        }
        if (activeUnit < MOCK_UNITS.length - 1) {
            setActiveUnit(prev => prev + 1)
        } else {
            toast.success('🏆 Course completed! Amazing work!')
            if (node) {
                const { completeTopic } = useLearningStore.getState()
                await completeTopic(String(node.id), profile?.uid)
                await addXP(node.xpReward || 500, `Completed Node: ${node.title}`)
                navigate('/student/courses')
            }
        }
        stopAttentionTracking()
    }

    return (
        <div className="flex gap-6 h-full">
            {/* Sidebar: unit list */}
            <div className="w-72 flex-shrink-0 space-y-3">
                <div className="card p-4">
                    <h3 className="font-poppins font-semibold text-sm text-gray-900 dark:text-white mb-1">{course.title}</h3>
                    <Badge variant={DIFFICULTY_BADGE[course.difficulty || 'intermediate']} size="sm">{course.difficulty}</Badge>
                    <ProgressBar
                        value={completedUnits.length}
                        max={MOCK_UNITS.length}
                        className="mt-3"
                        showLabel
                        label={`${completedUnits.length}/${MOCK_UNITS.length} units`}
                    />
                </div>

                <div className="card p-2 space-y-1">
                    {MOCK_UNITS.map((u, i) => {
                        const isComplete = completedUnits.includes(i)
                        const isActive = activeUnit === i
                        const isLocked = i > Math.max(...completedUnits) + 1
                        return (
                            <button
                                key={u.id}
                                onClick={() => !isLocked && setActiveUnit(i)}
                                disabled={isLocked}
                                className={`w-full flex items-center gap-3 p-3 rounded-xl text-left transition-all duration-200
                  ${isActive ? 'bg-primary-50 dark:bg-primary-900/30' : 'hover:bg-gray-50 dark:hover:bg-dark-muted'}
                  ${isLocked ? 'opacity-40 cursor-not-allowed' : ''}`}
                            >
                                <div className={`w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 ${isComplete ? 'bg-primary-500' : isActive ? 'bg-primary-100 dark:bg-primary-900/30 border-2 border-primary-500' : 'bg-gray-100 dark:bg-dark-muted'}`}>
                                    {isComplete ? <CheckCircle className="w-4 h-4 text-white" /> :
                                        isLocked ? <Lock className="w-3 h-3 text-gray-400" /> :
                                            <span className="text-xs font-bold text-gray-500">{i + 1}</span>}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className={`text-xs font-medium truncate ${isActive ? 'text-primary-700 dark:text-primary-400' : 'text-gray-700 dark:text-gray-300'}`}>{u.title}</p>
                                    <p className="text-[10px] text-gray-400 flex items-center gap-1"><Clock className="w-2.5 h-2.5" />{u.duration}</p>
                                </div>
                            </button>
                        )
                    })}
                </div>
            </div>

            {/* Main content */}
            <div className="flex-1 space-y-4 overflow-y-auto">
                {/* Attention bar */}
                <div className={`flex items-center justify-between p-3 rounded-xl border-2 transition-colors ${attentionScore >= 70 ? 'bg-green-50 dark:bg-green-900/10 border-green-200 dark:border-green-800' : attentionScore >= 50 ? 'bg-yellow-50 dark:bg-yellow-900/10 border-yellow-200' : 'bg-red-50 dark:bg-red-900/10 border-red-200'}`}>
                    <div className="flex items-center gap-2">
                        <Activity className="w-4 h-4 text-gray-500" />
                        <span className="text-sm font-inter font-medium text-gray-700 dark:text-gray-300">Focus Score</span>
                        <div className="w-2 h-2 rounded-full animate-pulse" style={{ backgroundColor: attentionScore >= 70 ? '#16a34a' : attentionScore >= 50 ? '#f59e0b' : '#ef4444' }} />
                    </div>
                    <div className="flex items-center gap-4">
                        <ProgressBar value={attentionScore} size="sm" variant={attentionScore >= 70 ? 'green' : attentionScore >= 50 ? 'yellow' : 'red'} className="w-32" />
                        <Badge variant={attentionScore >= 70 ? 'green' : attentionScore >= 50 ? 'yellow' : 'red'}>
                            {focusLevel.emoji} {attentionScore}%
                        </Badge>
                        <Badge variant="blue" size="sm">{distractionCount} distraction{distractionCount !== 1 ? 's' : ''}</Badge>
                    </div>
                </div>

                {/* Lesson content */}
                <div className="card p-6">
                    <div className="flex items-center gap-3 mb-4">
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${unit.type === 'quiz' ? 'bg-blue-100 dark:bg-blue-900/30' : unit.type === 'project' ? 'bg-yellow-100 dark:bg-yellow-900/30' : 'bg-primary-100 dark:bg-primary-900/30'}`}>
                            {unit.type === 'quiz' ? <Brain className="w-5 h-5 text-blue-600" /> :
                                unit.type === 'project' ? <BookOpen className="w-5 h-5 text-yellow-600" /> :
                                    <Play className="w-5 h-5 text-primary-600" />}
                        </div>
                        <div>
                            <h2 className="font-poppins font-bold text-gray-900 dark:text-white">{unit.title}</h2>
                            <p className="text-sm text-gray-400 font-inter">{unit.desc} • {unit.duration}</p>
                        </div>
                        {lessonConfig && (
                            <div className="ml-auto flex gap-2">
                                <Badge variant="blue" size="sm">⚡ {lessonConfig.difficultyLevel}</Badge>
                                <Badge variant="green" size="sm">🎯 {lessonConfig.explanationType}</Badge>
                            </div>
                        )}
                    </div>

                    {/* Simulated lesson content */}
                    <div className="prose dark:prose-invert max-w-none">
                        <div className="ai-highlight p-4 mb-4 text-sm text-gray-600 dark:text-gray-300">
                            <p className="font-medium text-gray-900 dark:text-white mb-1">💡 AdaptEd Insights:</p>
                            <p>{lessonConfig?.adaptationReason || 'Analyzing your learning profile to personalize this session...'}</p>
                        </div>

                        <div className="space-y-4 text-sm text-gray-700 dark:text-gray-300 font-inter leading-relaxed">
                            <h3 className="text-base font-poppins font-semibold text-gray-900 dark:text-white">📌 Core Concept</h3>
                            <p>
                                Welcome to <strong>{unit.title}</strong> for {course.title}. This session is dynamically adapted based on your learning profile and current mastery level.
                            </p>
                            <p>Based on your learning DNA, this content uses <strong>{lessonConfig?.explanationType || 'balanced'}</strong> explanations with a <strong>{lessonConfig?.pacing || 'normal'}</strong> pacing approach.</p>

                            {/* Real Generated Content Blocks - Visual Analogies */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 my-8">
                                {(lessonConfig?.contentBlocks || []).map((block, idx) => (
                                    <div key={idx} className="p-6 border-2 border-primary-100 dark:border-primary-900/30 bg-white dark:bg-dark-card rounded-2xl shadow-sm transition-all hover:shadow-md hover:border-primary-300">
                                        <div className="flex items-center gap-3 mb-3">
                                            <span className="text-3xl p-2 bg-primary-100 dark:bg-primary-900/40 rounded-xl">{block.emoji || '💡'}</span>
                                            <h4 className="font-poppins font-bold text-gray-900 dark:text-white">{block.title}</h4>
                                        </div>
                                        <p className="text-sm leading-relaxed text-gray-600 dark:text-gray-400 font-inter bg-gray-50 dark:bg-dark-muted/50 p-3 rounded-lg border-l-4 border-primary-500 italic">
                                            {block.content}
                                        </p>
                                    </div>
                                ))}
                            </div>

                            {/* Recommended YouTube Videos */}
                            {lessonConfig?.recommendedVideos && lessonConfig.recommendedVideos.length > 0 && (
                                <div className="mt-8 pt-6 border-t border-gray-100 dark:border-dark-border">
                                    <div className="flex items-center justify-between mb-4">
                                        <h3 className="text-sm font-poppins font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                                            <Play className="w-4 h-4 text-red-500 fill-red-500" /> Best Free Video Lectures
                                        </h3>
                                        <Badge variant="blue" size="sm" className="bg-blue-500/10 text-blue-500 border-blue-500/20 animate-pulse">
                                            <Globe className="w-3 h-3 mr-1" /> Discovered via AI Browser Search
                                        </Badge>
                                    </div>
                                    <p className="text-[10px] text-gray-400 font-inter mb-4">
                                        Our AI analyzed trending tutorials across the web for <strong>{course.title}</strong> in 2025.
                                    </p>
                                    <div className="grid grid-cols-1 gap-3">
                                        {lessonConfig.recommendedVideos.map((video, idx) => (
                                            <div key={idx} className="flex flex-col gap-3 card-hover p-3 border border-gray-200 dark:border-dark-border bg-white dark:bg-dark-card rounded-xl">
                                                <div className="w-full aspect-video rounded-lg overflow-hidden bg-black relative shadow-inner">
                                                    <iframe
                                                        className="absolute inset-0 w-full h-full"
                                                        src={`https://www.youtube.com/embed?listType=search&list=${encodeURIComponent(video.urlSearchQuery)}`}
                                                        title={video.title}
                                                        frameBorder="0"
                                                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                                        allowFullScreen
                                                    />
                                                </div>
                                                <div className="px-1">
                                                    <p className="text-sm font-poppins font-semibold text-gray-900 dark:text-white line-clamp-1">{video.title}</p>
                                                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{video.channel}</p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    {isGenerating && <AIThinking message="AI is personalizing your lesson..." />}

                    {/* Actions */}
                    <div className="flex flex-wrap gap-3 mt-6 pt-4 border-t border-gray-100 dark:border-dark-border">
                        {unit.type === 'quiz' ? (
                            <Button onClick={handleGenerateQuiz} isLoading={isGenerating} variant="ai" icon={Brain}>
                                Start AI Quiz
                            </Button>
                        ) : (
                            <Button onClick={handleCompleteUnit} icon={CheckCircle}>
                                Mark Complete & Continue
                            </Button>
                        )}
                        <Button onClick={handleGenerateNotes} isLoading={isGenerating} variant="secondary">
                            📝 Generate Notes
                        </Button>
                    </div>
                </div>

                {/* Quiz Modal */}
                {showQuiz && quiz && (
                    <div className="modal-backdrop" onClick={() => !quizResult && setShowQuiz(false)}>
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="w-full max-w-2xl modal-content max-h-[90vh] overflow-y-auto"
                            onClick={e => e.stopPropagation()}
                        >
                            <div className="flex items-center justify-between mb-5">
                                <h3 className="text-lg font-poppins font-semibold">Quiz: {quiz.topic}</h3>
                                {!quizResult && <button onClick={() => setShowQuiz(false)} className="btn-ghost p-2 rounded-xl"><X className="w-5 h-5" /></button>}
                            </div>

                            {!quizResult ? (
                                <div className="space-y-6">
                                    {quiz.questions.map((q, qi) => (
                                        <div key={q.id} className="space-y-3">
                                            <p className="font-inter font-medium text-gray-900 dark:text-white text-sm">
                                                {qi + 1}. {q.question}
                                            </p>
                                            <div className="space-y-2">
                                                {q.options.map((opt, oi) => (
                                                    <button
                                                        key={oi}
                                                        onClick={() => setSelectedAnswers(prev => ({ ...prev, [qi]: oi }))}
                                                        className={`w-full text-left p-3 rounded-xl border-2 text-sm font-inter transition-all
                              ${selectedAnswers[qi] === oi ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-400' : 'border-gray-200 dark:border-dark-border hover:border-gray-300'}`}
                                                    >
                                                        <span className="font-semibold mr-2">{['A', 'B', 'C', 'D'][oi]}.</span>{opt}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                    ))}
                                    <Button
                                        onClick={handleSubmitQuiz}
                                        className="w-full"
                                        disabled={Object.keys(selectedAnswers).length < quiz.questions.length}
                                        isLoading={isGenerating}
                                    >
                                        Submit Quiz
                                    </Button>
                                </div>
                            ) : (
                                <div className="text-center py-6">
                                    <div className="text-6xl mb-4">{quizResult.score >= 80 ? '🏆' : quizResult.score >= 50 ? '📚' : '💪'}</div>
                                    <h3 className="text-3xl font-poppins font-bold mb-2">{quizResult.score}%</h3>
                                    <p className="text-gray-500 mb-4">{quizResult.correct}/{quizResult.total} correct</p>
                                    <Badge
                                        variant={quizResult.score >= 80 ? 'green' : quizResult.score >= 50 ? 'yellow' : 'red'}
                                        size="lg"
                                    >
                                        {quizResult.score >= 80 ? '🚀 Excellent! Advancing level' : quizResult.score >= 50 ? '📖 Changing teaching style' : '🔁 Reducing difficulty'}
                                    </Badge>
                                    <Button onClick={() => { setShowQuiz(false); handleCompleteUnit() }} className="mt-6 mx-auto">
                                        Continue
                                    </Button>
                                </div>
                            )}
                        </motion.div>
                    </div>
                )}

                {/* Notes Modal */}
                {showNotes && lessonNotes && (
                    <div className="modal-backdrop" onClick={() => setShowNotes(false)}>
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="w-full max-w-2xl modal-content max-h-[85vh] overflow-y-auto"
                            onClick={e => e.stopPropagation()}
                        >
                            <div className="flex items-center justify-between mb-4">
                                <h3 className="text-lg font-poppins font-semibold">📝 AI Notes: {unit.title}</h3>
                                <button onClick={() => setShowNotes(false)} className="btn-ghost p-2 rounded-xl"><X className="w-5 h-5" /></button>
                            </div>
                            <div className="prose dark:prose-invert max-w-none text-sm">
                                <pre className="whitespace-pre-wrap font-inter text-gray-700 dark:text-gray-300 text-sm leading-relaxed">{lessonNotes}</pre>
                            </div>
                        </motion.div>
                    </div>
            </div>
        </div>
    )
}

const DIFFICULTY_BADGE = { beginner: 'green', intermediate: 'yellow', advanced: 'red' }

export default CourseViewer
