import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { ChevronRight, ChevronLeft, Sparkles, Brain, Target, Youtube, Check } from 'lucide-react'
import useAuthStore from '../../store/useAuthStore'
import useLearningStore from '../../store/useLearningStore'
import useAI from '../../hooks/useAI'
import Input from '../../components/ui/Input'
import Button from '../../components/ui/Button'
import { AIThinking } from '../../components/ui/Loader'
import { DOMAINS, UNIVERSITIES, STUDY_YEARS, CAREER_GOALS } from '../../constants'
import toast from 'react-hot-toast'

const STEPS = [
    { id: 1, title: 'Personal Info', subtitle: 'Tell us about yourself', icon: '👤' },
    { id: 2, title: 'Academic Profile', subtitle: 'Your education details', icon: '🎓' },
    { id: 3, title: 'Goals & Domain', subtitle: 'What you want to achieve', icon: '🎯' },
    { id: 4, title: 'Learning Style', subtitle: 'Personalizing your experience', icon: '🧠' },
    { id: 5, title: 'All Set!', subtitle: 'Your DNA is ready', icon: '✨' },
]

const Onboarding = () => {
    const [step, setStep] = useState(1)
    const [fingerprint, setFingerprint] = useState(null)
    const [isBuildingRoadmap, setIsBuildingRoadmap] = useState(false)
    const [form, setForm] = useState({
        name: '',
        age: '',
        college: '',
        university: '',
        year: '',
        domain: '',
        careerGoal: '',
        pastScore: '',
        youtuber: '',
    })

    const { completeOnboarding, profile } = useAuthStore()
    const { setLearningPath } = useLearningStore()
    const { analyzeStyle, generatePath, isGenerating } = useAI()
    const navigate = useNavigate()

    const set = (field) => (e) => setForm(f => ({ ...f, [field]: e.target.value }))
    const setVal = (field, val) => setForm(f => ({ ...f, [field]: val }))

    const handleNext = async () => {
        if (step === 4) {
            // Analyze teaching style
            const result = await analyzeStyle(form.youtuber)
            setFingerprint(result)
            setStep(5)
            return
        }
        setStep(s => s + 1)
    }

    const handleFinish = async () => {
        setIsBuildingRoadmap(true)
        const newProfileData = {
            ...form,
            age: parseInt(form.age) || 20,
            pastScore: parseFloat(form.pastScore) || 0,
            teachingFingerprint: fingerprint,
            onboardingCompletedAt: Date.now(),
        }

        // Auto-generate the complete tailored roadmap for their first session
        const fakeProfile = { ...profile, ...newProfileData, xp: 0, level: 1 }
        const roadmap = await generatePath(fakeProfile, [], 0)
        if (roadmap && Array.isArray(roadmap)) {
            setLearningPath(roadmap)
        }

        await completeOnboarding(newProfileData)
        setIsBuildingRoadmap(false)
        toast.success('Learning DNA & Roadmap generated! 🚀')

        const routes = { student: '/student/dashboard', mentor: '/mentor/dashboard', parent: '/parent/dashboard', admin: '/admin/dashboard' }
        navigate(routes[profile?.role] || '/student/dashboard')
    }

    const progress = ((step - 1) / (STEPS.length - 1)) * 100

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-dark-bg flex flex-col items-center justify-center p-6">
            <div className="w-full max-w-2xl">
                {/* Header */}
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-center mb-8"
                >
                    <div className="inline-flex items-center gap-2 bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-400 px-4 py-2 rounded-full text-sm font-medium mb-4">
                        <Sparkles className="w-4 h-4" />
                        Adaptive Onboarding — Step {step} of {STEPS.length}
                    </div>
                    <h1 className="text-3xl font-poppins font-bold text-gray-900 dark:text-white mb-2">
                        {STEPS[step - 1].title}
                    </h1>
                    <p className="text-gray-500 dark:text-gray-400 font-inter">{STEPS[step - 1].subtitle}</p>
                </motion.div>

                {/* Progress bar */}
                <div className="progress-bar h-2 mb-8">
                    <motion.div
                        className="progress-fill h-full"
                        animate={{ width: `${progress}%` }}
                        transition={{ duration: 0.5 }}
                    />
                </div>

                {/* Step indicators */}
                <div className="flex justify-center gap-2 mb-8">
                    {STEPS.map((s) => (
                        <div
                            key={s.id}
                            className={`flex items-center justify-center w-8 h-8 rounded-full text-sm font-bold transition-all duration-300
                ${s.id < step ? 'bg-primary-600 text-white' : s.id === step ? 'bg-primary-100 dark:bg-primary-900/30 text-primary-600 border-2 border-primary-500' : 'bg-gray-100 dark:bg-dark-muted text-gray-400'}`}
                        >
                            {s.id < step ? <Check className="w-4 h-4" /> : s.id}
                        </div>
                    ))}
                </div>

                {/* Form cards */}
                <AnimatePresence mode="wait">
                    <motion.div
                        key={step}
                        initial={{ opacity: 0, x: 30 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -30 }}
                        transition={{ duration: 0.3 }}
                        className="card p-8"
                    >
                        {/* STEP 1 */}
                        {step === 1 && (
                            <div className="space-y-4">
                                <Input id="ob-name" label="Full Name" placeholder="Enter your full name" value={form.name} onChange={set('name')} required />
                                <Input id="ob-age" label="Age" type="number" placeholder="21" value={form.age} onChange={set('age')} required />
                            </div>
                        )}

                        {/* STEP 2 */}
                        {step === 2 && (
                            <div className="space-y-4">
                                <Input id="ob-college" label="College Name" placeholder="e.g., Pune Institute of Technology" value={form.college} onChange={set('college')} required />
                                <div>
                                    <label className="input-label">University</label>
                                    <select
                                        className="input-field"
                                        value={form.university}
                                        onChange={(e) => setVal('university', e.target.value)}
                                    >
                                        <option value="">Select University</option>
                                        {UNIVERSITIES.map(u => <option key={u} value={u}>{u}</option>)}
                                    </select>
                                </div>
                                <div>
                                    <label className="input-label">Current Year</label>
                                    <div className="grid grid-cols-3 gap-2">
                                        {STUDY_YEARS.map(y => (
                                            <button
                                                key={y}
                                                type="button"
                                                onClick={() => setVal('year', y)}
                                                className={`py-2 rounded-xl text-sm font-inter font-medium border-2 transition-all duration-200
                          ${form.year === y ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-400' : 'border-gray-200 dark:border-dark-border text-gray-600 dark:text-gray-400 hover:border-gray-300'}`}
                                            >
                                                {y}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                                <Input id="ob-score" label="Previous Academic Score" placeholder="CGPA or %" value={form.pastScore} onChange={set('pastScore')} />
                            </div>
                        )}

                        {/* STEP 3 */}
                        {step === 3 && (
                            <div className="space-y-5">
                                <div>
                                    <label className="input-label mb-2 block">Choose Your Domain</label>
                                    <div className="grid grid-cols-2 gap-2 max-h-48 overflow-y-auto">
                                        {DOMAINS.map(d => (
                                            <button
                                                key={d}
                                                type="button"
                                                onClick={() => setVal('domain', d)}
                                                className={`text-left py-2 px-3 rounded-xl text-sm font-inter border-2 transition-all duration-200
                          ${form.domain === d ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-400' : 'border-gray-200 dark:border-dark-border text-gray-600 dark:text-gray-400 hover:border-gray-300'}`}
                                            >
                                                {d}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                                <div>
                                    <label className="input-label mb-2 block">Career Goal OR Target Role</label>
                                    <select className="input-field mb-2" value={CAREER_GOALS.includes(form.careerGoal) ? form.careerGoal : ''} onChange={(e) => setVal('careerGoal', e.target.value)}>
                                        <option value="">Select a common goal or type below 👇</option>
                                        {CAREER_GOALS.map(g => <option key={g} value={g}>{g}</option>)}
                                    </select>
                                    <Input
                                        id="ob-custom-goal"
                                        placeholder="Or type your specific goal (e.g. Data Engineer at Netflix)"
                                        value={!CAREER_GOALS.includes(form.careerGoal) ? form.careerGoal : ''}
                                        onChange={(e) => setVal('careerGoal', e.target.value)}
                                    />
                                    <p className="text-xs text-gray-400 mt-2">
                                        If your target is specific (like a FAANG company), type it clearly so the AI can analyze real-world hiring requirements for your roadmap.
                                    </p>
                                </div>
                            </div>
                        )}

                        {/* STEP 4 */}
                        {step === 4 && (
                            <div className="space-y-5">
                                <div className="ai-highlight p-5 mb-2">
                                    <div className="flex items-start gap-3">
                                        <Brain className="w-6 h-6 text-primary-600 mt-0.5 flex-shrink-0" />
                                        <div>
                                            <p className="font-poppins font-semibold text-gray-900 dark:text-white mb-1">Learning DNA Analysis</p>
                                            <p className="text-sm text-gray-500 dark:text-gray-400 font-inter">
                                                We'll analyze your favorite educator's teaching style to calibrate your learning pacing, depth, and explanation style — just for you.
                                            </p>
                                        </div>
                                    </div>
                                </div>
                                <div className="relative">
                                    <Youtube className="absolute left-3 top-9 w-4 h-4 text-red-500" />
                                    <Input
                                        id="ob-youtuber"
                                        label="Favorite YouTube Educator"
                                        placeholder="e.g., 3Blue1Brown, Fireship, Khan Academy"
                                        value={form.youtuber}
                                        onChange={set('youtuber')}
                                        className="pl-10"
                                        hint="This helps calibrate your unique learning style"
                                    />
                                </div>
                                {isGenerating && <AIThinking message="Analyzing teaching fingerprint..." />}
                            </div>
                        )}

                        {/* STEP 5 */}
                        {step === 5 && (
                            <div className="text-center py-4">
                                <motion.div
                                    animate={{ scale: [1, 1.2, 1], rotate: [0, 10, -10, 0] }}
                                    transition={{ duration: 1, repeat: 2 }}
                                    className="text-7xl mb-6"
                                >
                                    🧬
                                </motion.div>
                                <h3 className="text-2xl font-poppins font-bold text-gray-900 dark:text-white mb-2">Your Learning DNA is Ready!</h3>
                                <p className="text-gray-500 dark:text-gray-400 font-inter mb-6">
                                    Your learning experience has been calibrated based on your profile and {form.youtuber || 'your educator'}'s style.
                                </p>

                                {fingerprint && (
                                    <div className="grid grid-cols-5 gap-3 mb-6">
                                        {[
                                            { key: 'pacing', label: 'Pacing', emoji: '⚡' },
                                            { key: 'depth', label: 'Depth', emoji: '🔬' },
                                            { key: 'visual_vs_text', label: 'Visual', emoji: '👁️' },
                                            { key: 'energy', label: 'Energy', emoji: '🔋' },
                                            { key: 'analogy_ratio', label: 'Analogy', emoji: '🔗' },
                                        ].map(({ key, label, emoji }) => (
                                            <div key={key} className="ai-card p-3 text-center">
                                                <div className="text-2xl mb-1">{emoji}</div>
                                                <div className="text-lg font-poppins font-bold text-primary-600">{fingerprint[key]}/5</div>
                                                <div className="text-xs text-gray-400 font-inter">{label}</div>
                                            </div>
                                        ))}
                                    </div>
                                )}

                                {isBuildingRoadmap ? (
                                    <div className="flex justify-center mt-6">
                                        <AIThinking message="Building your complete duration-wise AI roadmap..." />
                                    </div>
                                ) : (
                                    <Button onClick={handleFinish} className="mx-auto" icon={Sparkles}>
                                        Generate Roadmap & Enter
                                    </Button>
                                )}
                            </div>
                        )}
                    </motion.div>
                </AnimatePresence>

                {/* Navigation */}
                {step < 5 && (
                    <div className="flex justify-between mt-6">
                        <Button
                            onClick={() => setStep(s => Math.max(1, s - 1))}
                            variant="ghost"
                            icon={ChevronLeft}
                            disabled={step === 1}
                        >
                            Back
                        </Button>
                        <Button
                            onClick={handleNext}
                            isLoading={isGenerating}
                            icon={ChevronRight}
                            iconPosition="right"
                            disabled={
                                (step === 1 && (!form.name || !form.age)) ||
                                (step === 2 && (!form.college || !form.year)) ||
                                (step === 3 && (!form.domain || !form.careerGoal)) ||
                                (step === 4 && !form.youtuber)
                            }
                        >
                            {step === 4 ? 'Analyze My Style' : 'Continue'}
                        </Button>
                    </div>
                )}
            </div>
        </div>
    )
}

export default Onboarding
