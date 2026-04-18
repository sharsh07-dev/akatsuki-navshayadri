import React from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Camera, Shield, X, CheckCircle } from 'lucide-react'
import Button from '../components/ui/Button'

const AttentionPermissionModal = ({ isOpen, onConfirm, onClose }) => {
    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    <motion.div 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-black/60 backdrop-blur-md z-[200]"
                        onClick={onClose}
                    />
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.9, y: 20 }}
                        className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-md bg-glass border border-white/5 rounded-3xl p-8 z-[201] shadow-glow-green"
                    >
                        <div className="flex justify-between items-start mb-6">
                            <div className="w-12 h-12 rounded-2xl bg-accent-green/10 flex items-center justify-center">
                                <Camera className="w-6 h-6 text-accent-green" />
                            </div>
                            <button onClick={onClose} className="p-2 hover:bg-white/5 rounded-xl transition-colors">
                                <X className="w-4 h-4 text-text-muted" />
                            </button>
                        </div>

                        <h2 className="text-2xl font-black text-text-primary mb-2 uppercase tracking-tighter">Enable Attention Analysis?</h2>
                        <p className="text-sm text-text-muted mb-6 leading-relaxed">
                            Our AI uses your camera to monitor focus, gaze direction, and detect drowsiness to optimize your learning journey.
                        </p>

                        <div className="space-y-4 mb-8">
                            {[
                                'Real-time focus and gaze tracking',
                                'Early drowsiness detection alerts',
                                'Encrypted & local processing (No video stored)',
                                'Optional: Toggle anytime'
                            ].map((text, i) => (
                                <div key={i} className="flex items-center gap-3">
                                    <CheckCircle className="w-4 h-4 text-accent-green" />
                                    <span className="text-[11px] font-black uppercase tracking-wider text-text-secondary">{text}</span>
                                </div>
                            ))}
                        </div>

                        <div className="flex gap-3">
                            <Button onClick={onClose} variant="secondary" className="flex-1">Later</Button>
                            <Button onClick={onConfirm} className="flex-1 btn-primary">
                                <Shield className="w-4 h-4 mr-2" />
                                Authorize AI
                            </Button>
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    )
}

export default AttentionPermissionModal
