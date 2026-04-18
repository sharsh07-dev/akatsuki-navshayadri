import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus, Trash2, Copy, BookOpen, Sparkles, Search, X } from 'lucide-react'
import useLearningStore from '../../store/useLearningStore'
import useAuthStore from '../../store/useAuthStore'
import useAI from '../../hooks/useAI'
import Button from '../../components/ui/Button'
import Badge from '../../components/ui/Badge'
import { AIThinking } from '../../components/ui/Loader'
import { timeAgo, copyToClipboard } from '../../utils'
import toast from 'react-hot-toast'
import ReactMarkdown from 'react-markdown'

const Notes = () => {
    const [showGenerator, setShowGenerator] = useState(false)
    const [topic, setTopic] = useState('')
    const [selectedNote, setSelectedNote] = useState(null)
    const [search, setSearch] = useState('')
    const { notes, addNote, loadNotes, deleteNote } = useLearningStore()
    const { profile } = useAuthStore()
    const { generateNotes, isGenerating } = useAI()

    useEffect(() => {
        if (profile?.uid) loadNotes(profile.uid)
    }, [profile?.uid])

    const handleGenerate = async () => {
        if (!topic.trim()) return toast.error('Enter a topic first')
        const content = await generateNotes(topic, '', profile)
        if (content) {
            const note = await addNote({ topic, content }, profile?.uid)
            setSelectedNote(note)
            setShowGenerator(false)
            setTopic('')
            toast.success('Notes saved to library! 📚')
        }
    }

    const handleCopy = async (content) => {
        await copyToClipboard(content)
        toast.success('Copied to clipboard!')
    }

    const handleDelete = async (noteId) => {
        await deleteNote(noteId, profile?.uid)
        if (selectedNote?.id === noteId) setSelectedNote(null)
        toast.success('Note deleted')
    }

    const filtered = notes.filter(n =>
        n.topic?.toLowerCase().includes(search.toLowerCase()) ||
        n.content?.toLowerCase().includes(search.toLowerCase())
    )

    return (
        <div className="flex gap-6 h-full min-h-0">
            {/* Notes sidebar */}
            <div className="w-72 flex-shrink-0 flex flex-col gap-3">
                <div className="flex items-center gap-2">
                    <div className="relative flex-1">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input
                            className="input-field pl-9 py-2 text-sm"
                            placeholder="Search notes..."
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                        />
                    </div>
                    <button
                        onClick={() => setShowGenerator(true)}
                        className="btn-ai p-2.5 rounded-xl flex-shrink-0"
                        title="Generate new notes"
                    >
                        <Plus className="w-4 h-4" />
                    </button>
                </div>

                <div className="flex-1 overflow-y-auto space-y-2 scrollbar-hide">
                    {filtered.length === 0 ? (
                        <div className="text-center py-10">
                            <div className="text-4xl mb-3">📝</div>
                            <p className="text-sm text-gray-400 font-inter">No notes yet. Generate some!</p>
                            <Button
                                onClick={() => setShowGenerator(true)}
                                variant="secondary"
                                size="sm"
                                icon={Sparkles}
                                className="mt-3"
                            >
                                Generate Notes
                            </Button>
                        </div>
                    ) : (
                        filtered.map(note => (
                            <motion.div
                                key={note.id}
                                initial={{ opacity: 0, x: -10 }}
                                animate={{ opacity: 1, x: 0 }}
                                className={`p-3 rounded-xl cursor-pointer border-2 transition-all ${selectedNote?.id === note.id ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20' : 'border-transparent card hover:shadow-soft'}`}
                                onClick={() => setSelectedNote(note)}
                            >
                                <p className="text-sm font-inter font-medium text-gray-900 dark:text-white truncate mb-1">{note.topic}</p>
                                <div className="flex items-center justify-between">
                                    <p className="text-xs text-gray-400">{timeAgo(note.createdAt)}</p>
                                    <Badge variant="ai" size="sm">AI</Badge>
                                </div>
                            </motion.div>
                        ))
                    )}
                </div>
            </div>

            {/* Note viewer */}
            <div className="flex-1 min-w-0">
                {selectedNote ? (
                    <motion.div
                        key={selectedNote.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="card h-full flex flex-col"
                    >
                        <div className="flex items-center justify-between p-5 border-b border-gray-100 dark:border-dark-border">
                            <div className="flex items-center gap-2">
                                <BookOpen className="w-5 h-5 text-primary-600" />
                                <h2 className="font-poppins font-semibold text-gray-900 dark:text-white">{selectedNote.topic}</h2>
                                <Badge variant="ai" size="sm">AI Generated</Badge>
                            </div>
                            <div className="flex gap-2">
                                <button
                                    onClick={() => handleCopy(selectedNote.content)}
                                    className="btn-ghost p-2 rounded-xl"
                                    title="Copy"
                                >
                                    <Copy className="w-4 h-4" />
                                </button>
                                <button
                                    onClick={() => handleDelete(selectedNote.id)}
                                    className="btn-ghost p-2 rounded-xl text-accent-red hover:bg-red-50 dark:hover:bg-red-900/20"
                                    title="Delete"
                                >
                                    <Trash2 className="w-4 h-4" />
                                </button>
                            </div>
                        </div>
                        <div className="flex-1 overflow-y-auto p-5">
                            <div className="prose dark:prose-invert max-w-none prose-sm prose-headings:font-poppins prose-headings:font-semibold prose-p:font-inter prose-p:text-gray-700 dark:prose-p:text-gray-300">
                                <ReactMarkdown>{selectedNote.content}</ReactMarkdown>
                            </div>
                        </div>
                    </motion.div>
                ) : (
                    <div className="h-full flex items-center justify-center">
                        <div className="text-center">
                            <div className="text-6xl mb-4">🧬</div>
                            <h3 className="font-poppins font-semibold text-gray-900 dark:text-white mb-2">Your AI Notes Library</h3>
                            <p className="text-gray-400 text-sm font-inter mb-6">Select a note to view, or generate new ones from any topic</p>
                            <Button onClick={() => setShowGenerator(true)} variant="ai" icon={Sparkles}>
                                Generate Notes
                            </Button>
                        </div>
                    </div>
                )}
            </div>

            {/* Generator Modal */}
            <AnimatePresence>
                {showGenerator && (
                    <div className="modal-backdrop" onClick={() => setShowGenerator(false)}>
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.9 }}
                            className="modal-content w-full max-w-md"
                            onClick={e => e.stopPropagation()}
                        >
                            <div className="flex items-center justify-between mb-5">
                                <div className="flex items-center gap-2">
                                    <Sparkles className="w-5 h-5 text-primary-600" />
                                    <h3 className="font-poppins font-semibold text-gray-900 dark:text-white">Generate AI Notes</h3>
                                </div>
                                <button onClick={() => setShowGenerator(false)} className="btn-ghost p-2 rounded-xl">
                                    <X className="w-4 h-4" />
                                </button>
                            </div>

                            <div className="ai-highlight mb-5 p-4">
                                <p className="text-sm text-gray-600 dark:text-gray-300">
                                    🤖 Enter any topic and AI will generate comprehensive notes with concepts, examples, common mistakes, and flashcards — all adapted to your learning DNA.
                                </p>
                            </div>

                            <div className="space-y-4">
                                <div>
                                    <label className="input-label">Topic</label>
                                    <input
                                        className="input-field"
                                        placeholder="e.g., Binary Search Trees, React Hooks, Neural Networks..."
                                        value={topic}
                                        onChange={e => setTopic(e.target.value)}
                                        onKeyDown={e => e.key === 'Enter' && handleGenerate()}
                                        autoFocus
                                    />
                                </div>

                                {isGenerating && <AIThinking message="Generating comprehensive notes..." />}

                                <Button
                                    onClick={handleGenerate}
                                    isLoading={isGenerating}
                                    className="w-full"
                                    icon={Sparkles}
                                    variant="ai"
                                >
                                    Generate Notes
                                </Button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    )
}

export default Notes
