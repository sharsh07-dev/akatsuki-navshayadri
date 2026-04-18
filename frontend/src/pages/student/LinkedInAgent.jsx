/**
 * LinkedInAgent.jsx — Full OAuth 2.0 + Real Post Integration
 * Flow: Connect LinkedIn → Generate AI Post → Edit → Post Directly OR Open LinkedIn Web
 */
import { useState, useCallback, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
    Linkedin, Sparkles, Copy, Check, Edit3, Send, Clock,
    Brain, Zap, BookOpen, Trophy, RefreshCw, Hash, Shield,
    LogOut, UserCheck, AlertCircle, ExternalLink, CheckCircle2
} from 'lucide-react'
import useAuthStore from '../../store/useAuthStore'
import useLearningStore from '../../store/useLearningStore'
import { generateLinkedInPost, generateDailySummary } from '../../services/aiService'
import { timeAgo } from '../../utils'
import {
    getLinkedInAuthUrl,
    postToLinkedIn,
    getLinkedInShareIntent,
    getStoredToken,
    clearToken,
} from '../../services/linkedinService'
import toast from 'react-hot-toast'

// ── Constants ─────────────────────────────────────────────────────────────────
const TONES = [
    { value: 'professional', label: '💼 Professional', desc: 'Clean and polished' },
    { value: 'casual',       label: '😊 Casual',       desc: 'Friendly and simple' },
    { value: 'storytelling', label: '📖 Storytelling',  desc: 'Narrative & reflective' },
]

const TRIGGERS = [
    { id: 'unit',    label: '📦 Unit Completion',  desc: "Just finished a learning unit",    icon: BookOpen },
    { id: 'session', label: '🏁 Daily Session',     desc: "End of today's learning session",  icon: Trophy },
    { id: 'manual',  label: '✍️ Custom Topic',      desc: 'Write about any achievement',     icon: Edit3 },
]

// ── Local fallback post generators ───────────────────────────────────────────
const generateLocalPost = (name, course, unit, concepts, goal, tone) => {
    const conceptList = concepts?.slice(0, 3).join(', ') || 'core concepts'
    const templates = {
        professional: `Just completed the "${unit}" unit on ${course} — incredibly eye-opening.\n\nHere's what I learned:\n✅ ${concepts?.[0] || 'Key concept 1'} — foundational for real-world applications\n✅ ${concepts?.[1] || 'Key concept 2'} — directly applicable\n✅ ${concepts?.[2] || 'Key concept 3'} — the depth that matters in interviews\n\nAs someone working toward ${goal || 'a career in tech'}, this kind of structured learning is exactly what I need.\n\nWhat's one thing YOU'RE learning this week? 👇`,
        casual: `Okay, just finished "${unit}" on ${course} and wow — things are clicking! 🔥\n\n• ${concepts?.[0] || 'Concept 1'} (finally makes sense!)\n• ${concepts?.[1] || 'Concept 2'} (had to revisit but got it ✅)\n• ${concepts?.[2] || 'Concept 3'} (mind blown)\n\nWhat are YOU studying? Let's grow together 🚀`,
        storytelling: `A few weeks ago, "${unit}" felt like a wall I couldn't climb.\n\nToday? I scaled it.\n\nAfter working through ${course} — specifically ${conceptList} — something shifted. It wasn't just memorising, it was understanding *why*.\n\nMy goal: ${goal || "a career I'm proud of"}. One step closer.\n\nWhat's your "wall" right now?`,
    }
    return templates[tone] || templates.professional
}

const generateLocalDailyPost = (name, stats, domain, goal) =>
    `Day complete. Here's my learning recap 📊\n\n📚 Domain: ${domain}\n⏱️ Sessions today: ${stats.sessions}\n🎯 Focus average: ${stats.avgFocus}%\n⚡ XP gained: ${stats.xpGained}\n✅ Topics mastered: ${stats.topicsMastered}\n\nConsistency beats intensity every time.\n\nHeading toward ${goal || 'my dream career'} one session at a time. 💪\n\nWhat did YOU learn today?`

// ── Main Component ────────────────────────────────────────────────────────────
const LinkedInAgent = () => {
    const { profile } = useAuthStore()
    const { linkedinPosts, addLinkedInPost, sessions, quizHistory } = useLearningStore()

    // Auth state
    const [isConnected, setIsConnected]   = useState(false)
    const [liProfile,   setLiProfile]     = useState(null)

    // Form state
    const [trigger,     setTrigger]       = useState('unit')
    const [tone,        setTone]          = useState('professional')
    const [courseName,  setCourseName]    = useState('')
    const [unitName,    setUnitName]      = useState('')
    const [concepts,    setConcepts]      = useState('')
    const [customTopic, setCustomTopic]   = useState('')

    // Output state
    const [output,       setOutput]       = useState(null)
    const [editedPost,   setEditedPost]   = useState('')
    const [isEditing,    setIsEditing]    = useState(false)
    const [isGenerating, setIsGenerating] = useState(false)
    const [isPosting,    setIsPosting]    = useState(false)
    const [copied,       setCopied]       = useState(false)
    const [postSuccess,  setPostSuccess]  = useState(false)

    // ── Check token on mount ──────────────────────────────────────────────────
    useEffect(() => {
        const token = getStoredToken()
        if (token) {
            setIsConnected(true)
            const cached = localStorage.getItem('linkedin_profile')
            if (cached) {
                try { setLiProfile(JSON.parse(cached)) } catch { /* ignore */ }
            }
        }
    }, [])

    // ── Connect LinkedIn (OAuth redirect) ─────────────────────────────────────
    const handleConnect = useCallback(() => {
        const url = getLinkedInAuthUrl()
        if (!url) {
            toast.error('LinkedIn Client ID not configured — check your .env file')
            return
        }
        toast('Redirecting to LinkedIn...', { icon: '🔗' })
        window.location.href = url
    }, [])

    // ── Disconnect ────────────────────────────────────────────────────────────
    const handleDisconnect = useCallback(() => {
        clearToken()
        localStorage.removeItem('linkedin_profile')
        setIsConnected(false)
        setLiProfile(null)
        setOutput(null)
        toast.success('LinkedIn disconnected.')
    }, [])

    // ── Generate post ─────────────────────────────────────────────────────────
    const handleGenerate = useCallback(async () => {
        if (trigger === 'manual' && !customTopic.trim()) return toast.error('Enter a topic first.')
        if (trigger === 'unit'   && !unitName.trim())   return toast.error('Enter the unit name.')
        setIsGenerating(true)
        setPostSuccess(false)

        try {
            const name       = profile?.displayName || 'Student'
            const goal       = profile?.careerGoal  || 'a successful tech career'
            const course     = courseName || profile?.domain || 'my course'
            const unit       = unitName   || customTopic
            const conceptList = concepts.split(',').map(c => c.trim()).filter(Boolean)

            const aiInput = trigger === 'unit'
                ? `I just completed the "${unit}" unit on ${course}. I learned: ${conceptList.join(', ')}. My goal is ${goal}.`
                : trigger === 'session'
                    ? `I just finished my learning session today on ${course}. Concepts: ${conceptList.join(', ')}. Goal: ${goal}.`
                    : customTopic

            let postText = await generateLinkedInPost(profile, aiInput, tone)
            if (!postText) {
                postText = trigger === 'session'
                    ? generateLocalDailyPost(name, { sessions: sessions.length, avgFocus: 82, xpGained: 150, topicsMastered: 1 }, course, goal)
                    : generateLocalPost(name, course, unit, conceptList, goal, tone)
            }

            const domainTag = (profile?.domain || 'Tech').replace(/\s+/g, '')
            const hashtags  = [
                `#${domainTag}`, '#Learning', '#StudentLife',
                '#AdaptiveEducation', '#AdaptEd', '#Growth',
                ...conceptList.slice(0, 2).map(c => `#${c.replace(/\s+/g, '')}`),
            ].slice(0, 6)

            const hour     = new Date().getHours()
            const bestTime = hour < 9 ? '8:00 AM – 9:00 AM' : hour < 14 ? '12:00 PM – 1:00 PM' : '5:00 PM – 6:00 PM'

            const result = { post: postText, hashtags, best_time_to_post: bestTime }
            setOutput(result)
            setEditedPost(postText)
            setIsEditing(true)

            await addLinkedInPost({
                content:  postText,
                topic:    trigger === 'unit' ? `${course} — ${unit}` : trigger === 'session' ? 'Daily Session Summary' : customTopic,
                tone,
                hashtags,
            }, profile?.uid)

            toast.success('Post generated! Edit it then publish to LinkedIn.')
        } catch (e) {
            console.error(e)
            toast.error('Failed to generate. Please try again.')
        } finally {
            setIsGenerating(false)
        }
    }, [trigger, tone, courseName, unitName, concepts, customTopic, profile, sessions, addLinkedInPost])

    // ── Daily session quick-trigger ───────────────────────────────────────────
    const handleDailySession = useCallback(async () => {
        setTrigger('session')
        setIsGenerating(true)
        setPostSuccess(false)
        try {
            const today        = new Date().toDateString()
            const todaySess    = sessions.filter(s => new Date(s.startTime).toDateString() === today)
            const stats        = {
                sessions:       todaySess.length || 1,
                topicsMastered: quizHistory.filter(q => new Date(q.timestamp).toDateString() === today && q.score >= 80).length,
                xpGained:       Math.max(100, todaySess.length * 50 + 100),
                avgFocus:       todaySess.length > 0
                    ? Math.round(todaySess.reduce((a, b) => a + (b.focusScore || 0), 0) / todaySess.length)
                    : 82,
            }

            let postText = await generateDailySummary(profile, stats)
            if (!postText || postText.length < 50) {
                postText = generateLocalDailyPost(profile?.displayName, stats, profile?.domain, profile?.careerGoal)
            }

            const hashtags = ['#DailyLearning', '#Consistency', '#AdaptEd', '#StudentLife', '#Growth']
            const result   = { post: postText, hashtags, best_time_to_post: '5:00 PM – 7:00 PM' }
            setOutput(result)
            setEditedPost(postText)
            setIsEditing(true)

            await addLinkedInPost({ content: postText, topic: 'Daily Session Summary', tone: 'professional', hashtags }, profile?.uid)
            toast.success('Daily summary generated!')
        } catch {
            toast.error('Failed to generate summary.')
        } finally {
            setIsGenerating(false)
        }
    }, [sessions, quizHistory, profile, addLinkedInPost])

    // ── Direct post to LinkedIn via backend ───────────────────────────────────
    const handleDirectPost = useCallback(async () => {
        const token   = getStoredToken()
        const content = editedPost + '\n\n' + (output?.hashtags?.join(' ') || '')

        if (!token) {
            // Fall back to OAuth connect flow
            handleConnect()
            return
        }

        setIsPosting(true)
        try {
            await postToLinkedIn(content, token)
            setPostSuccess(true)
            toast.success('🚀 Posted to your LinkedIn feed!', { duration: 4000 })
        } catch (err) {
            console.error(err)
            if (err.message.includes('401') || err.message.toLowerCase().includes('token')) {
                clearToken()
                setIsConnected(false)
                toast.error('LinkedIn session expired — please reconnect.')
            } else {
                toast.error(`Post failed: ${err.message}`)
            }
        } finally {
            setIsPosting(false)
        }
    }, [editedPost, output, handleConnect])

    // ── Open LinkedIn share intent (fallback) ─────────────────────────────────
    const handleOpenLinkedIn = useCallback((e) => {
        e.preventDefault()
        e.stopPropagation()
        const text = editedPost + '\n\n' + (output?.hashtags?.join(' ') || '')
        const url  = getLinkedInShareIntent(text, [])
        window.open(url, '_blank', 'noopener,noreferrer')
    }, [editedPost, output])

    // ── Copy ──────────────────────────────────────────────────────────────────
    const handleCopy = useCallback(async () => {
        const text = editedPost + '\n\n' + (output?.hashtags?.join(' ') || '')
        await navigator.clipboard.writeText(text).catch(() => {})
        setCopied(true)
        toast.success('Copied to clipboard!')
        setTimeout(() => setCopied(false), 2000)
    }, [editedPost, output])

    // ─────────────────────────────────────────────────────────────────────────
    return (
        <div className="space-y-8 relative z-10 max-w-6xl mx-auto">

            {/* ── Header ──────────────────────────────────────────────────── */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-4">
                <div>
                    <div className="flex items-center gap-3 mb-3">
            {/* ── Header ──────────────────────────────────────────────────── */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6">
                <div>
                    <div className="flex items-center gap-3 mb-3">
                        <div className="w-12 h-12 rounded-2xl bg-[#FF8A5B]/10 flex items-center justify-center shadow-sm">
                            <Linkedin className="w-6 h-6 text-[#FF8A5B]" />
                        </div>
                        <div>
                            <span className="text-[11px] font-black text-[#FF8A5B] uppercase tracking-[0.2em]">Creator Engine</span>
                            <h1 className="text-3xl font-black text-text-primary tracking-tight leading-none mt-1 uppercase">LinkedIn Agent</h1>
                        </div>
                    </div>
                    <p className="text-text-secondary font-medium text-[15px] leading-relaxed max-w-xl">
                        AI-powered storytelling that turns your learning milestones into high-impact LinkedIn content.
                    </p>
                </div>
                <div className="flex items-center gap-3">
                    {isConnected ? (
                        <div className="flex items-center gap-3">
                            <div className="flex items-center gap-2.5 bg-[#F8FAFC] border border-border-main px-5 py-2.5 rounded-full shadow-soft">
                                <div className="w-2 h-2 rounded-full bg-[#22C55E] animate-pulse" />
                                <span className="text-[13px] font-bold text-text-primary">LinkedIn Connected</span>
                            </div>
                            <button
                                onClick={handleDisconnect}
                                className="flex items-center gap-2 px-4 py-2 rounded-full border border-border-main bg-white text-text-muted text-[13px] font-bold hover:bg-red-50 hover:text-red-500 hover:border-red-200 transition-all"
                            >
                                <LogOut className="w-4 h-4" /> Disconnect
                            </button>
                        </div>
                    ) : (
                        <button
                            onClick={handleConnect}
                            className="btn-primary"
                        >
                            <Linkedin className="w-5 h-5" /> Connect Profile
                        </button>
                    )}
                </div>
            </div>

            {/* ── Connection Banner (when not connected) ───────────────────── */}
            <AnimatePresence>
                {!isConnected && (
                    <motion.div
                        initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
                        className="bg-white border border-border-main rounded-[24px] p-8 flex items-center gap-8 flex-wrap shadow-soft"
                    >
                        <div className="w-16 h-16 rounded-[20px] bg-[#FF8A5B]/05 flex items-center justify-center flex-shrink-0 border border-[#FF8A5B]/10">
                            <Linkedin className="w-8 h-8 text-[#FF8A5B]" />
                        </div>
                        <div className="flex-1 min-w-[300px]">
                            <h3 className="text-xl font-black text-text-primary mb-1 uppercase tracking-tight">Direct Publishing Flow</h3>
                            <p className="text-[14px] text-text-secondary font-medium">Generate posts using AI, then post them to your feed with one click. No copy-paste needed.</p>
                            <div className="flex items-center gap-2 mt-3">
                                <Shield className="w-4 h-4 text-green-500" />
                                <span className="text-[12px] text-text-muted font-bold uppercase tracking-wider">Secure OAuth 2.0 Encryption</span>
                            </div>
                        </div>
                        <button
                            onClick={handleConnect}
                            className="flex items-center gap-3 bg-[#FF8A5B] text-white px-8 py-4 rounded-xl font-black text-[15px] uppercase tracking-wider hover:bg-[#FF7A45] transition-all shadow-lg active:scale-95 flex-shrink-0"
                        >
                            Connect LinkedIn
                        </button>
                    </motion.div>
                )}
            </AnimatePresence>

            <div className="grid lg:grid-cols-2 gap-8">
                {/* ── LEFT: Generator ───────────────────────────────────── */}
                <div className="space-y-6">

                    {/* Milestone type */}
                    <div className="bg-white border border-border-main rounded-xl p-6 shadow-soft space-y-5">
                        <h3 className="text-xs font-bold text-text-muted uppercase tracking-widest">Milestone Type</h3>
                        <div className="grid gap-3">
                            {TRIGGERS.map(t => {
                                const Icon     = t.icon
                                const isActive = trigger === t.id
                                return (
                                    <button key={t.id} onClick={() => setTrigger(t.id)}
                                        className={`flex items-center gap-4 p-4 rounded-xl border transition-all text-left ${isActive ? 'border-[#FF8A5B] bg-[#FF8A5B]/[0.03]' : 'border-border-main bg-bg-secondary/30 hover:bg-bg-secondary'}`}
                                    >
                                        <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${isActive ? 'bg-[#FF8A5B] text-white' : 'bg-gray-100 text-text-secondary'}`}>
                                            <Icon className="w-5 h-5" />
                                        </div>
                                        <div>
                                            <div className="font-bold text-text-primary tracking-tight">{t.label}</div>
                                            <div className="text-[13px] text-text-secondary font-medium mt-0.5">{t.desc}</div>
                                        </div>
                                    </button>
                                )
                            })}
                        </div>
                    </div>

                    {/* Input fields */}
                    <div className="bg-white border border-border-main rounded-xl p-8 shadow-soft space-y-6">
                        <h3 className="text-xs font-bold text-text-muted uppercase tracking-widest">Content Context</h3>

                        {trigger !== 'session' && (
                            <>
                                <div className="space-y-1.5">
                                    <label className="text-[10px] font-black uppercase tracking-widest text-text-muted">Course Name</label>
                                    <input className="w-full bg-white border border-black/10 rounded-xl px-4 py-2.5 text-sm font-bold text-text-primary focus:outline-none focus:ring-2 focus:ring-[#FF8A5B]/20" placeholder="e.g. Machine Learning A-Z" value={courseName} onChange={e => setCourseName(e.target.value)} />
                                </div>
                                {trigger === 'unit' && (
                                    <div className="space-y-1.5">
                                        <label className="text-[10px] font-black uppercase tracking-widest text-text-muted">Unit Completed</label>
                                        <input className="w-full bg-white border border-black/10 rounded-xl px-4 py-2.5 text-sm font-bold text-text-primary focus:outline-none focus:ring-2 focus:ring-[#FF8A5B]/20" placeholder="e.g. Supervised Learning" value={unitName} onChange={e => setUnitName(e.target.value)} />
                                    </div>
                                )}
                                {trigger === 'manual' && (
                                    <div className="space-y-1.5">
                                        <label className="text-[10px] font-black uppercase tracking-widest text-text-muted">Achievement / Topic</label>
                                        <textarea className="w-full bg-white border border-black/10 rounded-xl px-4 py-3 text-sm font-medium text-text-primary focus:outline-none focus:ring-2 focus:ring-[#FF8A5B]/20 resize-none" rows={2} placeholder="e.g. Built my first neural network..." value={customTopic} onChange={e => setCustomTopic(e.target.value)} />
                                    </div>
                                )}
                                <div className="space-y-1.5">
                                    <label className="text-[10px] font-black uppercase tracking-widest text-text-muted">Key Concepts <span className="text-text-muted/60 font-medium normal-case">(comma separated)</span></label>
                                    <input className="w-full bg-white border border-black/10 rounded-xl px-4 py-2.5 text-sm font-medium text-text-primary focus:outline-none focus:ring-2 focus:ring-[#FF8A5B]/20" placeholder="e.g. Regression, Classification, Overfitting" value={concepts} onChange={e => setConcepts(e.target.value)} />
                                </div>
                            </>
                        )}

                        {/* Tone */}
                        <div className="space-y-3">
                            <label className="text-[13px] font-semibold text-text-secondary">Voice & Tone</label>
                            <div className="grid grid-cols-3 gap-3">
                                {TONES.map(t => (
                                    <button key={t.value} onClick={() => setTone(t.value)}
                                        className={`p-4 rounded-2xl border text-left transition-all ${tone === t.value ? 'border-[#FF8A5B] bg-[#FF8A5B]/[0.03] shadow-sm' : 'border-black/[0.06] bg-[#F5F5F7]/30 hover:bg-[#F5F5F7]'}`}
                                    >
                                        <div className={`font-bold text-[13px] ${tone === t.value ? 'text-[#FF8A5B]' : 'text-text-primary'}`}>{t.label}</div>
                                        <div className="text-[11px] text-text-secondary font-medium mt-1 leading-tight">{t.desc}</div>
                                    </button>
                                ))}
                            </div>
                        </div>

                        <button onClick={handleGenerate} disabled={isGenerating}
                            className="w-full flex items-center justify-center gap-2 bg-[#FF8A5B] text-white py-4 rounded-2xl font-bold text-[16px] tracking-tight hover:bg-[#FF7A45] transition-all shadow-md active:scale-95 disabled:opacity-50 mt-4"
                        >
                            {isGenerating ? (
                                <><RefreshCw className="w-5 h-5 animate-spin" /> Generating Post...</>
                            ) : (
                                <><Sparkles className="w-5 h-5" /> Generate Post Content</>
                            )}
                        </button>
                    </div>

                    {/* Post History */}
                    {linkedinPosts.length > 0 && (
                        <div className="bg-white border border-black/[0.08] rounded-[28px] p-6 shadow-sm space-y-4">
                            <h3 className="text-xs font-bold text-text-muted uppercase tracking-widest">Recent Activity</h3>
                            <div className="space-y-2.5">
                                {linkedinPosts.slice(0, 5).map(post => (
                                    <button key={post.id}
                                        onClick={() => { setOutput({ post: post.content, hashtags: post.hashtags || [], best_time_to_post: '5:00 PM – 6:00 PM' }); setEditedPost(post.content); setIsEditing(false) }}
                                        className="w-full flex items-center justify-between p-4 rounded-2xl bg-[#F5F5F7]/50 border border-black/[0.04] hover:bg-white hover:border-[#FF8A5B]/20 hover:shadow-sm transition-all text-left group"
                                    >
                                        <div className="flex-1 min-w-0">
                                            <p className="text-[14px] font-bold text-text-primary truncate group-hover:text-[#FF8A5B]">{post.topic}</p>
                                            <p className="text-[12px] text-text-secondary font-medium mt-0.5">{timeAgo(post.createdAt)}</p>
                                        </div>
                                        <div className="text-[10px] font-bold uppercase tracking-wider text-[#FF8A5B] bg-[#FF8A5B]/[0.06] px-3 py-1 rounded-full ml-3">{post.tone}</div>
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}
                </div>

                {/* ── RIGHT: Preview + Publish Panel ────────────────────── */}
                <div>
                    <AnimatePresence mode="wait">
                        {output ? (
                            <motion.div key="preview" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-4">

                                {/* Success banner */}
                                <AnimatePresence>
                                    {postSuccess && (
                                        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                                            className="flex items-center gap-3 bg-green-50 border border-green-200 rounded-2xl px-5 py-4"
                                        >
                                            <CheckCircle2 className="w-5 h-5 text-green-600 flex-shrink-0" />
                                            <div>
                                                <p className="text-[14px] font-bold text-green-800">Posted to LinkedIn successfully! 🚀</p>
                                                <p className="text-[12px] text-green-600">Your post is now live on your LinkedIn feed.</p>
                                            </div>
                                        </motion.div>
                                    )}
                                </AnimatePresence>

                                {/* Action bar */}
                                <div className="flex items-center justify-between flex-wrap gap-3 mb-2 px-1">
                                    <div className="flex items-center gap-2">
                                        <button onClick={() => setIsEditing(!isEditing)}
                                            className={`flex items-center gap-2 px-4 py-2 rounded-full border font-bold text-xs tracking-tight transition-all ${isEditing ? 'border-[#FF8A5B] bg-[#FF8A5B]/[0.06] text-[#FF8A5B]' : 'border-black/[0.08] bg-white text-text-secondary hover:bg-[#F5F5F7]'}`}
                                        >
                                            <Edit3 className="w-3.5 h-3.5" /> {isEditing ? 'Preview' : 'Edit Post'}
                                        </button>
                                        <button onClick={handleCopy}
                                            className="flex items-center gap-2 px-4 py-2 rounded-full border border-black/[0.08] bg-white text-text-secondary hover:bg-[#F5F5F7] font-bold text-xs tracking-tight transition-all active:scale-95 shadow-sm"
                                        >
                                            {copied ? <Check className="w-3.5 h-3.5 text-green-500" /> : <Copy className="w-3.5 h-3.5" />}
                                            {copied ? 'Copied!' : 'Copy'}
                                        </button>
                                    </div>

                                    {/* Publish buttons */}
                                    <div className="flex items-center gap-2">
                                        {/* Direct post (requires connection) */}
                                        <button
                                            onClick={handleDirectPost}
                                            disabled={isPosting}
                                            className={`flex items-center gap-2 px-5 py-2.5 rounded-full font-bold text-[13px] tracking-tight transition-all shadow-md active:scale-95 disabled:opacity-60 ${isConnected ? 'bg-[#FF8A5B] text-white hover:bg-[#FF7A45]' : 'bg-gray-100 text-text-secondary hover:bg-gray-200 border border-border-main'}`}
                                        >
                                            {isPosting ? (
                                                <><RefreshCw className="w-3.5 h-3.5 animate-spin" /> Posting...</>
                                            ) : isConnected ? (
                                                <><Send className="w-3.5 h-3.5" /> Publish Now</>
                                            ) : (
                                                <><Linkedin className="w-3.5 h-3.5" /> Connect & Post</>
                                            )}
                                        </button>

                                        {/* Open LinkedIn fallback */}
                                        <button
                                            onClick={handleOpenLinkedIn}
                                            title="Open LinkedIn with pre-filled text"
                                            className="flex items-center gap-2 px-4 py-2.5 rounded-full border border-black/[0.08] bg-white text-text-secondary hover:bg-[#F5F5F7] font-bold text-xs tracking-tight transition-all active:scale-95"
                                        >
                                            <ExternalLink className="w-3.5 h-3.5" /> Open LinkedIn
                                        </button>
                                    </div>
                                </div>

                                {/* Not connected hint */}
                                {!isConnected && (
                                    <div className="flex items-center gap-2.5 bg-amber-50 border border-amber-200 rounded-xl px-4 py-3">
                                        <AlertCircle className="w-4 h-4 text-amber-600 flex-shrink-0" />
                                        <p className="text-[13px] text-amber-800 font-semibold">
                                            Connect LinkedIn above to publish directly. Or use <span className="underline cursor-pointer" onClick={handleOpenLinkedIn}>"Open LinkedIn"</span> to post manually.
                                        </p>
                                    </div>
                                )}

                                {/* LinkedIn Card Preview */}
                                <div className="bg-white border border-black/[0.08] rounded-[28px] overflow-hidden shadow-sm">
                                    {/* Profile strip */}
                                    <div className="flex items-center gap-4 p-6 border-b border-black/[0.04]">
                                        <div className="w-12 h-12 rounded-full bg-[#FF8A5B] flex items-center justify-center text-white font-bold text-xl flex-shrink-0">
                                            {profile?.displayName?.[0]?.toUpperCase() || 'S'}
                                        </div>
                                        <div>
                                            <p className="text-[15px] font-bold text-text-primary">{profile?.displayName || 'Student Name'}</p>
                                            <p className="text-[12px] text-text-secondary font-medium opacity-70">{profile?.domain || 'Technology'} · {profile?.college || 'University'}</p>
                                            <p className="text-[12px] text-text-secondary font-medium opacity-50">Just now · 🌐</p>
                                        </div>
                                    </div>

                                    {/* Post content */}
                                    <div className="p-6">
                                        {isEditing ? (
                                            <textarea
                                                className="w-full bg-[#F5F5F7]/30 border border-[#FF8A5B]/20 rounded-2xl p-5 text-[15px] text-text-primary font-medium leading-[1.6] resize-none focus:outline-none focus:ring-2 focus:ring-[#FF8A5B]/10 focus:bg-white min-h-[250px] transition-all"
                                                value={editedPost}
                                                onChange={e => setEditedPost(e.target.value)}
                                            />
                                        ) : (
                                            <p className="text-[15px] text-text-primary font-medium leading-[1.6] whitespace-pre-wrap">
                                                {editedPost || output.post}
                                            </p>
                                        )}
                                    </div>

                                    {/* Hashtags */}
                                    {output.hashtags?.length > 0 && (
                                        <div className="px-6 pb-6 flex flex-wrap gap-2">
                                            {output.hashtags.map(tag => (
                                                <span key={tag} className="text-[13px] font-bold text-[#FF8A5B] hover:underline cursor-pointer">{tag}</span>
                                            ))}
                                        </div>
                                    )}

                                    {/* Engagement bar */}
                                    <div className="px-6 py-4 border-t border-black/[0.04] flex gap-6">
                                        {['👍 Like', '💬 Comment', '🔁 Repost', '📤 Send'].map(a => (
                                            <span key={a} className="text-[13px] font-bold text-text-secondary opacity-40 cursor-not-allowed">{a}</span>
                                        ))}
                                    </div>
                                </div>

                                {/* Meta info */}
                                <div className="grid grid-cols-3 gap-4">
                                    <div className="bg-white border border-black/[0.08] rounded-2xl p-4 shadow-sm">
                                        <div className="flex items-center gap-2 mb-1.5">
                                            <Clock className="w-4 h-4 text-[#F59E0B]" />
                                            <span className="text-[10px] font-bold text-text-muted uppercase tracking-wider">Best Time</span>
                                        </div>
                                        <p className="text-[13px] font-bold text-text-primary">{output.best_time_to_post}</p>
                                    </div>
                                    <div className="bg-white border border-black/[0.08] rounded-2xl p-4 shadow-sm">
                                        <div className="flex items-center gap-2 mb-1.5">
                                            <UserCheck className="w-4 h-4 text-[#22C55E]" />
                                            <span className="text-[10px] font-bold text-text-muted uppercase tracking-wider">Status</span>
                                        </div>
                                        <p className="text-[13px] font-bold text-text-primary">{isConnected ? 'Ready to Post' : 'Not Connected'}</p>
                                    </div>
                                    <div className="bg-white border border-black/[0.08] rounded-2xl p-4 shadow-sm">
                                        <div className="flex items-center gap-2 mb-1.5">
                                            <Brain className="w-4 h-4 text-[#AF52DE]" />
                                            <span className="text-[10px] font-bold text-text-muted uppercase tracking-wider">Words</span>
                                        </div>
                                        <p className="text-[13px] font-bold text-text-primary">{(editedPost || output.post || '').split(' ').filter(Boolean).length} words</p>
                                    </div>
                                </div>

                                {/* Regenerate */}
                                <button onClick={handleGenerate} disabled={isGenerating}
                                    className="w-full flex items-center justify-center gap-2 py-3 rounded-2xl text-text-secondary font-bold text-[13px] tracking-tight hover:bg-black/[0.03] transition-all"
                                >
                                    <RefreshCw className={`w-4 h-4 ${isGenerating ? 'animate-spin' : ''}`} /> Regenerate variation
                                </button>
                            </motion.div>
                        ) : (
                            <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                                className="h-full min-h-[500px] bg-[#F5F5F7] border border-dashed border-black/[0.08] rounded-[32px] flex flex-col items-center justify-center text-center p-12"
                            >
                                <div className="w-20 h-20 rounded-3xl bg-white shadow-xl flex items-center justify-center mb-6 relative">
                                    <Linkedin className="w-10 h-10 text-[#FF8A5B] relative z-10" />
                                </div>
                                <h3 className="text-xl font-bold text-text-primary tracking-tight mb-3">Professional Storytelling</h3>
                                <p className="text-text-secondary font-medium text-[15px] mb-8 max-w-sm">
                                    {isConnected
                                        ? 'Fill out the context on the left and generate your AI-crafted post.'
                                        : 'Connect your LinkedIn account above to publish posts directly. Or generate and copy manually.'}
                                </p>
                                <div className="grid gap-3 text-left w-full max-w-[280px]">
                                    {['Unit Completion Posts', 'Daily Session Summaries', 'Direct LinkedIn Publishing', 'AI-Driven Hashtag Research'].map(item => (
                                        <div key={item} className="flex items-center gap-3">
                                            <div className="w-5 h-5 rounded-full bg-[#22C55E]/10 flex items-center justify-center">
                                                <Check className="w-3.5 h-3.5 text-[#22C55E]" />
                                            </div>
                                            <span className="text-xs font-bold text-text-secondary uppercase tracking-tight">{item}</span>
                                        </div>
                                    ))}
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </div>
        </div>
    )
}

export default LinkedInAgent
