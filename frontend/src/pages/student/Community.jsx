import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { MessageSquare, ThumbsUp, Plus, Search, Tag, X, Send, Sparkles } from 'lucide-react'
import useLearningStore from '../../store/useLearningStore'
import useAuthStore from '../../store/useAuthStore'
import Button from '../../components/ui/Button'
import Badge from '../../components/ui/Badge'
import { timeAgo, getInitials } from '../../utils'
import { DOMAINS } from '../../constants'
import toast from 'react-hot-toast'
import { getWeakestConcepts } from '../../engine/masteryTracker'

const Community = () => {
    const [showAsk, setShowAsk] = useState(false)
    const [newQ, setNewQ] = useState({ title: '', description: '', domain: '' })
    const [search, setSearch] = useState('')
    const [filterDomain, setFilterDomain] = useState('All')
    const [selectedQ, setSelectedQ] = useState(null)
    const [answer, setAnswer] = useState('')

    const { questions, postQuestion, loadQuestions, masteryMap } = useLearningStore()
    const { profile } = useAuthStore()

    const [suggestedQuestions, setSuggestedQuestions] = useState([])

    useEffect(() => {
        loadQuestions()
        const weak = getWeakestConcepts(masteryMap || {}, 2)
        setSuggestedQuestions(weak.map(c => `What are the must-know patterns for ${c} interviews?`))
    }, [masteryMap, loadQuestions])

    const handlePost = async () => {
        if (!newQ.title.trim()) return toast.error('Question title required')
        await postQuestion(newQ, profile?.uid, profile)
        setNewQ({ title: '', description: '', domain: '' })
        setShowAsk(false)
        toast.success('Question posted! +10 XP 🎉')
    }

    const handleUpvote = async (qId) => {
        const qIndex = questions.findIndex(q => q.id === qId)
        if (qIndex === -1) return
        const updatedQuestions = [...questions]
        updatedQuestions[qIndex].upvotes = (updatedQuestions[qIndex].upvotes || 0) + 1
        useLearningStore.setState({ questions: updatedQuestions })
        toast.success('Upvoted!')
    }

    const filtered = questions.filter(q => {
        const matchSearch = q.title?.toLowerCase().includes(search.toLowerCase())
        const matchDomain = filterDomain === 'All' || q.domain === filterDomain
        return matchSearch && matchDomain
    })

    // Mock data if empty
    const displayQuestions = filtered.length > 0 ? filtered : [
        { id: 'm1', title: 'How do I understand backpropagation intuitively?', description: 'I know the math but cant build intuition...', domain: 'Data Science & AI', authorName: 'Arjun S.', upvotes: 12, answers: 3, createdAt: Date.now() - 3600000 },
        { id: 'm2', title: 'Best resources for system design interviews?', description: 'Preparing for FAANG interviews...', domain: 'Computer Science', authorName: 'Priya M.', upvotes: 8, answers: 5, createdAt: Date.now() - 7200000 },
        { id: 'm3', title: 'React Hooks vs Redux — when to use what?', description: 'Confused about state management...', domain: 'Web Development', authorName: 'Rahul K.', upvotes: 15, answers: 7, createdAt: Date.now() - 1800000 },
    ]

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="page-title">Community Q&A</h1>
                    <p className="page-subtitle">Ask, answer, earn XP — learn together 🤝</p>
                </div>
                <Button onClick={() => setShowAsk(true)} icon={Plus} variant="ai">
                    Ask Question
                </Button>
            </div>

            {/* AI Suggestions */}
            {suggestedQuestions.length > 0 && (
                <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="p-4 rounded-2xl #FF8A5B/5 border #FF8A5B/20">
                    <div className="flex items-center gap-2 mb-3">
                        <Sparkles className="w-4 h-4 #FF8A5B" />
                        <h4 className="text-[10px] font-black uppercase tracking-widest #FF8A5B">AI suggested for you</h4>
                    </div>
                    <div className="flex gap-3 overflow-x-auto pb-1">
                        {suggestedQuestions.map((q, i) => (
                            <button key={i} onClick={() => { setNewQ(prev => ({ ...prev, title: q })); setShowAsk(true) }} className="whitespace-nowrap bg-white/5 border border-white/10 px-3 py-1.5 rounded-lg text-xs font-bold text-text-primary hover:#FF8A5B hover:text-bg-primary transition-all">
                                {q}
                            </button>
                        ))}
                    </div>
                </motion.div>
            )}

            {/* Filters */}
            <div className="flex gap-3 flex-wrap">
                <div className="relative flex-1 min-w-48">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                        className="input-field pl-9 py-2 text-sm"
                        placeholder="Search questions..."
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                    />
                </div>
                <select
                    className="input-field text-sm py-2 w-48"
                    value={filterDomain}
                    onChange={e => setFilterDomain(e.target.value)}
                >
                    <option value="All">All Domains</option>
                    {DOMAINS.slice(0, 8).map(d => <option key={d} value={d}>{d}</option>)}
                </select>
            </div>

            {/* Questions list */}
            <div className="grid lg:grid-cols-2 gap-4">
                {displayQuestions.map((q, i) => (
                    <motion.div
                        key={q.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.08 }}
                        className="card-hover p-5 cursor-pointer"
                        onClick={() => setSelectedQ(q)}
                    >
                        <div className="flex items-start gap-3">
                            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-accent-blue flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                                {getInitials(q.authorName)}
                            </div>
                            <div className="flex-1">
                                <h3 className="text-sm font-inter font-semibold text-gray-900 dark:text-white mb-1 leading-tight">{q.title}</h3>
                                <p className="text-xs text-gray-400 mb-3 line-clamp-2">{q.description}</p>
                                <div className="flex items-center gap-3">
                                    {q.domain && <Badge variant="blue" size="sm">{q.domain}</Badge>}
                                    <span className="text-xs text-gray-400">{timeAgo(q.createdAt)}</span>
                                </div>
                            </div>
                        </div>
                        <div className="flex items-center gap-4 mt-3 pt-3 border-t border-gray-100 dark:border-dark-border">
                            <button
                                className="flex items-center gap-1.5 text-xs text-gray-500 hover:text-primary-600 transition-colors"
                                onClick={e => { e.stopPropagation(); handleUpvote(q.id) }}
                            >
                                <ThumbsUp className="w-3.5 h-3.5" />
                                <span>{q.upvotes || 0}</span>
                            </button>
                            <div className="flex items-center gap-1.5 text-xs text-gray-500">
                                <MessageSquare className="w-3.5 h-3.5" />
                                <span>{q.answers || 0} answers</span>
                            </div>
                            <span className="text-xs text-gray-400 ml-auto">by {q.authorName}</span>
                        </div>
                    </motion.div>
                ))}
            </div>

            {/* Ask Modal */}
            {showAsk && (
                <div className="modal-backdrop" onClick={() => setShowAsk(false)}>
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="modal-content w-full max-w-lg"
                        onClick={e => e.stopPropagation()}
                    >
                        <div className="flex justify-between mb-5">
                            <h3 className="font-poppins font-semibold text-gray-900 dark:text-white">Ask a Question</h3>
                            <button onClick={() => setShowAsk(false)} className="btn-ghost p-2 rounded-xl"><X className="w-4 h-4" /></button>
                        </div>
                        <div className="space-y-4">
                            <div>
                                <label className="input-label">Question Title *</label>
                                <input
                                    className="input-field"
                                    placeholder="What do you want to know?"
                                    value={newQ.title}
                                    onChange={e => setNewQ(q => ({ ...q, title: e.target.value }))}
                                />
                            </div>
                            <div>
                                <label className="input-label">Description</label>
                                <textarea
                                    className="input-field resize-none"
                                    rows={3}
                                    placeholder="Provide context, what you've tried..."
                                    value={newQ.description}
                                    onChange={e => setNewQ(q => ({ ...q, description: e.target.value }))}
                                />
                            </div>
                            <div>
                                <label className="input-label">Domain</label>
                                <select className="input-field" value={newQ.domain} onChange={e => setNewQ(q => ({ ...q, domain: e.target.value }))}>
                                    <option value="">Select domain</option>
                                    {DOMAINS.slice(0, 10).map(d => <option key={d} value={d}>{d}</option>)}
                                </select>
                            </div>
                            <Button onClick={handlePost} className="w-full" icon={Send}>Post Question</Button>
                        </div>
                    </motion.div>
                </div>
            )}

            {/* Question detail */}
            {selectedQ && (
                <div className="modal-backdrop" onClick={() => setSelectedQ(null)}>
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="modal-content w-full max-w-2xl max-h-[85vh] overflow-y-auto"
                        onClick={e => e.stopPropagation()}
                    >
                        <div className="flex justify-between mb-4">
                            <h3 className="font-poppins font-semibold text-gray-900 dark:text-white text-lg">{selectedQ.title}</h3>
                            <button onClick={() => setSelectedQ(null)} className="btn-ghost p-2 rounded-xl"><X className="w-4 h-4" /></button>
                        </div>
                        <p className="text-sm text-gray-600 dark:text-gray-400 mb-4 font-inter">{selectedQ.description || 'No additional description.'}</p>
                        <div className="divider" />
                        <h4 className="font-semibold text-sm mb-3">Post an Answer</h4>
                        <textarea
                            className="input-field resize-none mb-3"
                            rows={4}
                            placeholder="Share your knowledge..."
                            value={answer}
                            onChange={e => setAnswer(e.target.value)}
                        />
                        <Button
                            onClick={() => { toast.success('Answer posted! +25 XP'); setAnswer(''); setSelectedQ(null) }}
                            disabled={!answer.trim()}
                            icon={Send}
                        >
                            Post Answer
                        </Button>
                    </motion.div>
                </div>
            )}
        </div>
    )
}

export default Community
