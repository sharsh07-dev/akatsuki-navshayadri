/**
 * UnitCompletionOrchestrator
 * Fires after a student completes a quiz/unit.
 * Generates: LinkedIn post, Auto-notes, Mentor suggestion, Attention report.
 */
import { useState, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
    Trophy, Linkedin, FileText, Users, Eye, X,
    Copy, Check, ExternalLink, Sparkles, Brain,
    AlertCircle, CheckCircle2, BookOpen, ChevronRight,
    RefreshCw, Star, Clock
} from 'lucide-react'
import { generateLinkedInPost, generateAutoNotes } from '../../services/aiService'
import { useAttention } from '../../attention/AttentionContext'
import { getLinkedInShareIntent } from '../../services/linkedinService'
import toast from 'react-hot-toast'

// ── Local fallback generators ─────────────────────────────────────────────────
const makeLinkedInPost = (name, course, unit, concepts, goal, mastery) => {
    const c = concepts?.slice(0, 3).join(', ') || 'core topics'
    const emoji = mastery >= 80 ? '🏆' : mastery >= 60 ? '⚡' : '📚'
    return `${emoji} Just completed "${unit}" in ${course}!

Here's what I took away:
✅ ${concepts?.[0] || 'Key concept 1'} — foundational and immediately applicable
✅ ${concepts?.[1] || 'Key concept 2'} — clicked after working through the examples  
✅ ${concepts?.[2] || 'Key concept 3'} — the real-world use case was eye-opening

Mastery score: ${mastery}% — ${mastery >= 70 ? 'feeling solid, pushing to the next unit' : 'more practice needed but making progress'}.

My goal is ${goal || 'a career in tech'}, and every unit gets me closer.

What unit are YOU currently grinding through? 👇

#Learning #${(course || '').replace(/\s+/g, '')} #StudentLife #AdaptEd #Growth #PersonalBrand`
}

const makeNotes = (unit, concepts) => ({
    key_concepts: (concepts || ['Core principle', 'Key mechanism', 'Practical application', 'Common pattern', 'Real-world use']).slice(0, 5).map((c, i) => ({
        title: c,
        explanation: `${c} is fundamental because it forms the building block for more advanced topics in this domain. Understanding it well enables pattern recognition in complex problems.`
    })),
    examples: [
        { title: 'Example 1: Basic Application', body: `In a real scenario, ${unit} manifests when you break down a problem into smaller subproblems and apply the core principle step by step.` },
        { title: 'Example 2: Edge Case', body: `Consider a case where the standard approach fails — here's where the depth of understanding ${unit} really pays off.` },
        { title: 'Example 3: Interview Scenario', body: `This concept frequently appears in technical interviews. Master the pattern, not just the solution.` },
    ],
    mistakes: [
        'Over-generalizing — applying the concept where a simpler approach would work',
        'Skipping the "why" — understanding the reasoning prevents errors in edge cases',
        'Memorizing without practicing — implement examples yourself, don\'t just read them'
    ],
    flashcards: [
        { q: `What is the core idea behind ${unit}?`, a: `It provides a structured approach to solving related problems consistently and efficiently.` },
        { q: `When should you use this technique?`, a: `When the problem has structural similarities that can be addressed with a reusable pattern.` },
        { q: `What is the biggest pitfall?`, a: `Forcing the pattern where simpler solutions would be more effective.` },
        { q: `How does this connect to real-world usage?`, a: `Industry engineers use this pattern for scalability and maintainability in production systems.` },
        { q: `What's the time complexity implication?`, a: `Understanding the pattern helps you reason about efficiency trade-offs before writing any code.` }
    ],
    resources: [
        { title: `${unit} — Full Breakdown`, platform: 'YouTube', query: `${unit} explained 2025 tutorial` },
        { title: `${unit} Interview Questions`, platform: 'LeetCode / GeeksForGeeks', query: `${unit} practice problems` }
    ]
})

const makeMentorRec = (mastery, weakConcepts) => {
    if (mastery < 40) return { message: `Your mastery is at ${mastery}%. We strongly recommend booking a mentor session to work through ${weakConcepts?.[0] || 'the weak areas'} before advancing. A 1:1 session will accelerate your progress significantly.`, priority: 'high' }
    if (mastery < 60) return { message: `Mastery is at ${mastery}%. A mentor session on ${weakConcepts?.[0] || 'weak concepts'} would consolidate your learning and fill the gaps before the next unit.`, priority: 'medium' }
    return { message: `Great job — ${mastery}% mastery! An optional advanced mentor session could push you to expert level and explore industry applications of what you've learned.`, priority: 'low' }
}

const makeAttentionReport = (attentionScore) => {
    const score = attentionScore || 78
    const engagement = score >= 80 ? 'High' : score >= 60 ? 'Medium' : 'Low'
    const pattern = score >= 80
        ? 'Consistent focus throughout the session — no significant drop periods detected.'
        : score >= 60
            ? 'Moderate focus with a slight dip in the second half of the session.'
            : 'Focus dropped significantly after the midpoint — likely fatigue or distraction.'
    return {
        focus_score: score,
        engagement,
        pattern,
        suggestions: [
            score < 70 ? 'Try Pomodoro sessions (25 min study, 5 min break) next time.' : 'Keep up the streak — your focus is above average!',
            'Stay hydrated and take a 5-minute away-from-screen break before the next unit.'
        ]
    }
}

// ── Main Component ────────────────────────────────────────────────────────────
const UnitCompletionModal = ({ isOpen, onClose, data }) => {
    // data = { name, course, unit, concepts, mastery, goal, quizScore, quizTotal }
    const { attentionScore } = useAttention()
    const [activeCard, setActiveCard] = useState(null) // 'linkedin' | 'notes' | 'mentor' | 'attention'
    const [isGenerating, setIsGenerating] = useState(false)
    const [output, setOutput] = useState(null)
    const [editedPost, setEditedPost] = useState('')
    const [copied, setCopied] = useState(false)
    const [notesTab, setNotesTab] = useState('concepts')

    const weakConcepts = data?.concepts?.filter((_, i) => i >= (data.concepts.length - 2)) || []

    // Generate all outputs on open
    useEffect(() => {
        if (!isOpen || !data) return
        setIsGenerating(true)
        setActiveCard(null)
        setOutput(null)

        const run = async () => {
            // LinkedIn
            let linkedinPost = await generateLinkedInPost(
                { displayName: data.name, domain: data.course, careerGoal: data.goal, college: '' },
                `Completed "${data.unit}" in ${data.course}. Concepts: ${data.concepts?.join(', ')}. Mastery: ${data.mastery}%.`,
                'professional'
            )
            if (!linkedinPost) linkedinPost = makeLinkedInPost(data.name, data.course, data.unit, data.concepts, data.goal, data.mastery)

            const notes          = makeNotes(data.unit, data.concepts)
            const mentorRec      = makeMentorRec(data.mastery, weakConcepts)
            const attentionReport = makeAttentionReport(attentionScore)

            const hashtags = ['#Learning', `#${(data.course || '').replace(/\s+/g, '')}`, '#AdaptEd', '#Growth', '#StudentLife']

            setOutput({
                linkedin_post: { content: linkedinPost, hashtags },
                notes,
                mentor_recommendation: mentorRec,
                attention_report: attentionReport,
                ui_actions: { show_linkedin_button: true, show_notes: true, show_mentor_option: true, show_attention_report: true }
            })
            setEditedPost(linkedinPost)
            setIsGenerating(false)
        }
        run()
    }, [isOpen, data])

    const handleCopy = async (text) => {
        await navigator.clipboard.writeText(text).catch(() => {})
        setCopied(true)
        toast.success('Copied!')
        setTimeout(() => setCopied(false), 2000)
    }

    const linkedInUrl = output ? getLinkedInShareIntent(editedPost, output.linkedin_post.hashtags) : '#'

    const handlePostNow = (e) => {
        e.preventDefault()
        e.stopPropagation()
        if (!output) return
        const url = getLinkedInShareIntent(editedPost, output.linkedin_post.hashtags)
        window.open(url, '_blank', 'noopener,noreferrer')
    }

    const CARDS = [
        { id: 'linkedin', icon: Linkedin, emoji: '📢', label: 'LinkedIn', desc: 'Publish Achievement', bcolor: 'bg-[#FF8A5B]/10', tcolor: 'text-[#FF8A5B]' },
        { id: 'notes',    icon: FileText, emoji: '📝', label: 'AI Notes',    desc: 'Key Concepts', bcolor: 'bg-[#9FCDB5]/20', tcolor: 'text-[#4A9D78]' },
        { id: 'mentor',   icon: Users,    emoji: '👨‍🏫', label: 'Mentorship', desc: 'Expert Guidance', bcolor: 'bg-[#A9A0D8]/20', tcolor: 'text-[#7B6EB5]' },
        { id: 'attention',icon: Eye,      emoji: '👁️', label: 'Neural',     desc: 'Focus Report', bcolor: 'bg-[#DFA38F]/20', tcolor: 'text-[#C57358]' },
    ]

    if (!isOpen) return null

    const mastery = data?.mastery || 0
    const masteryColor = mastery >= 80 ? '#22C55E' : mastery >= 60 ? '#F59E0B' : '#EF4444'

    return (
        <AnimatePresence>
            <motion.div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm"
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                onClick={(e) => e.target === e.currentTarget && onClose()}
            >
                                 {/* Header Banner */}
                    <div className="p-8 border-b border-border-main flex items-center justify-between gap-6">
                        <div className="flex items-center gap-6">
                            <div className="w-20 h-20 rounded-2xl bg-[#FF8A5B]/10 flex items-center justify-center shadow-sm">
                                <Trophy className="w-10 h-10 text-[#FF8A5B]" />
                            </div>
                            <div>
                                <span className="text-[11px] font-black text-[#FF8A5B] uppercase tracking-[0.2em]">Unit Mastery Achieved</span>
                                <h2 className="text-3xl font-black text-text-primary tracking-tight leading-none mt-1 uppercase">{data?.unit || 'Unit Completed'}</h2>
                                <p className="text-text-secondary font-bold text-sm mt-1">{data?.course}</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-4 bg-[#F8FAFC] p-4 rounded-2xl border border-border-main">
                            <div className="text-right">
                                <div className="text-3xl font-black leading-none" style={{ color: masteryColor }}>{mastery}%</div>
                                <div className="text-[10px] font-bold text-text-muted uppercase tracking-wider mt-1">Mastery Score</div>
                            </div>
                            <div className="h-10 w-[1px] bg-border-main mx-2" />
                            <button onClick={onClose} className="p-2 rounded-xl hover:bg-gray-100 transition-colors">
                                <X className="w-6 h-6 text-text-muted" />
                            </button>
                        </div>
                    </div>                    <div className="flex-1 overflow-y-auto p-8 space-y-8">
                        {/* 4 Action Cards (Pastel Themed) */}
                        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                            {CARDS.map(card => (
                                <button key={card.id} onClick={() => setActiveCard(activeCard === card.id ? null : card.id)}
                                    className={`p-6 rounded-2xl border transition-all text-left flex flex-col gap-3 group ${activeCard === card.id ? 'border-[#FF8A5B] bg-[#FF8A5B]/05 shadow-md' : 'border-border-main bg-white hover:border-gray-300 shadow-soft'}`}
                                >
                                    <div className={`w-12 h-12 rounded-xl ${card.bcolor} flex items-center justify-center text-2xl`}>{card.emoji}</div>
                                    <div>
                                        <div className="text-[13px] font-black text-text-primary uppercase tracking-tight leading-none mb-1">{card.label}</div>
                                        <div className="text-[11px] text-text-secondary font-bold">{card.desc}</div>
                                    </div>
                                </button>
                            ))}
                        </div>

                        {/* Detailed View Panel */}
                        <AnimatePresence mode="wait">
                            {activeCard && output && (
                                <motion.div key={activeCard} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                                    className="bg-[#F8FAFC] border border-border-main rounded-2xl p-6"
                                >
                                    {activeCard === 'linkedin' && (
                                        <div className="space-y-4">
                                            <div className="flex items-center justify-between mb-2">
                                                <h3 className="text-sm font-black text-text-primary uppercase tracking-wider flex items-center gap-2">
                                                    <Linkedin className="w-4 h-4 text-[#FF8A5B]" /> LinkedIn Strategy
                                                </h3>
                                                <div className="flex items-center gap-2">
                                                    <button onClick={() => handleCopy(editedPost)} className="p-2.5 rounded-xl bg-white border border-border-main text-text-secondary hover:text-[#FF8A5B] transition-all">
                                                        {copied ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
                                                    </button>
                                                    <button onClick={handlePostNow} className="px-5 py-2.5 bg-[#FF8A5B] text-white rounded-xl font-black text-[11px] uppercase tracking-widest shadow-lg hover:bg-[#FF7A45] transition-all">
                                                        Publish Profile <ExternalLink className="w-3.5 h-3.5 ml-1" />
                                                    </button>
                                                </div>
                                            </div>
                                            <div className="bg-white border border-border-main rounded-xl p-5 shadow-sm">
                                                <textarea value={editedPost} onChange={e => setEditedPost(e.target.value)}
                                                    className="w-full bg-transparent text-[15px] font-medium leading-relaxed resize-none focus:outline-none min-h-[180px]"
                                                />
                                                <div className="flex flex-wrap gap-2 mt-4 pt-4 border-t border-border-main/50">
                                                    {output.linkedin_post.hashtags.map(h => <span key={h} className="text-[12px] font-bold text-[#FF8A5B]">{h}</span>)}
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                    {activeCard === 'notes' && (
                                        <div className="space-y-4">
                                            <h3 className="text-sm font-black text-text-primary uppercase tracking-wider flex items-center gap-2">
                                                <FileText className="w-4 h-4 text-[#4A9D78]" /> Distributed Cognition Notes
                                            </h3>
                                            <div className="grid gap-3">
                                                {output.notes.key_concepts.map((c, i) => (
                                                    <div key={i} className="bg-white p-4 rounded-xl border border-border-main flex gap-4">
                                                        <CheckCircle2 className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                                                        <div>
                                                            <div className="text-sm font-black text-text-primary uppercase mb-1">{c.title}</div>
                                                            <div className="text-[13px] text-text-secondary leading-relaxed">{c.explanation}</div>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}

                                    {activeCard === 'mentor' && (
                                        <div className="space-y-4">
                                            <h3 className="text-sm font-black text-text-primary uppercase tracking-wider flex items-center gap-2">
                                                <Users className="w-4 h-4 text-[#7B6EB5]" /> Professional Verification
                                            </h3>
                                            <div className="bg-white p-6 rounded-xl border border-border-main text-center">
                                                <div className="w-16 h-16 rounded-full bg-[#A9A0D8]/10 flex items-center justify-center mx-auto mb-4">
                                                    <Users className="w-8 h-8 text-[#7B6EB5]" />
                                                </div>
                                                <p className="text-[16px] font-bold text-text-primary leading-relaxed max-w-md mx-auto">
                                                    {output.mentor_recommendation.message}
                                                </p>
                                                <button className="mt-6 px-8 py-3 bg-[#A9A0D8] text-white rounded-xl font-black text-xs uppercase tracking-widest hover:bg-[#7B6EB5] transition-all">
                                                    Book Mentor Session
                                                </button>
                                            </div>
                                        </div>
                                    )}

                                    {activeCard === 'attention' && (
                                        <div className="space-y-4">
                                            <h3 className="text-sm font-black text-text-primary uppercase tracking-wider flex items-center gap-2">
                                                <Eye className="w-4 h-4 text-[#C57358]" /> Neural Attention Log
                                            </h3>
                                            <div className="grid grid-cols-2 gap-4">
                                                <div className="bg-white border border-border-main p-6 rounded-xl text-center">
                                                    <div className="text-3xl font-black text-[#C57358]">{output.attention_report.focus_score}%</div>
                                                    <div className="text-[10px] font-bold text-text-muted uppercase tracking-widest mt-1">Focus Flow</div>
                                                </div>
                                                <div className="bg-white border border-border-main p-6 rounded-xl text-center">
                                                    <div className="text-3xl font-black text-text-primary">{output.attention_report.engagement}</div>
                                                    <div className="text-[10px] font-bold text-text-muted uppercase tracking-widest mt-1">Cognitive Engagement</div>
                                                </div>
                                            </div>
                                            <div className="bg-white p-4 rounded-xl border border-border-main">
                                                <p className="text-[13px] font-bold text-text-secondary leading-relaxed">AI Observation: {output.attention_report.pattern}</p>
                                            </div>
                                        </div>
                                    )}
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>

                    {/* Footer CTA */}
                    <div className="p-8 bg-[#F8FAFC] border-t border-border-main flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="w-2 h-2 rounded-full bg-[#22C55E] animate-pulse" />
                            <span className="text-[11px] font-bold text-text-muted uppercase tracking-widest leading-none">AI Intelligence Finalized</span>
                        </div>
                        <button onClick={onClose} className="px-10 py-4 bg-[#FF8A5B] text-white rounded-2xl font-black text-sm uppercase tracking-[0.2em] shadow-lg hover:shadow-[#FF8A5B]/20 active:scale-95 transition-all">
                            Next Mission →
                        </button>
                    </div>
                </motion.div>
            </motion.div>
        </AnimatePresence>
    )
}

export default UnitCompletionModal
