import React, { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useAttention } from './AttentionContext'
import { Activity, Camera, CameraOff, Brain, Maximize2, Minimize2 } from 'lucide-react'

const AttentionIndicator = () => {
    const { attentionScore, attentionState, gazeDirection, isTracking, webcamEnabled, toggleWebcam } = useAttention()
    const videoRef = useRef(null)
    const [isHovered, setIsHovered] = useState(false)
    const [isMinimized, setIsMinimized] = useState(false)

    useEffect(() => {
        let stream = null
        if (isTracking && webcamEnabled && videoRef.current) {
            navigator.mediaDevices.getUserMedia({ video: { width: 320, height: 240 } })
                .then(s => {
                    stream = s
                    if (videoRef.current) videoRef.current.srcObject = s
                })
                .catch(err => console.error("Webcam error:", err))
        }
        return () => {
            if (stream) {
                stream.getTracks().forEach(track => track.stop())
            }
        }
    }, [isTracking, webcamEnabled])

    if (!isTracking) return null

    const getStatusColor = () => {
        if (attentionState === 'Drowsy') return 'text-[#EF4444]'
        if (attentionScore >= 70) return 'text-[#22C55E]'
        if (attentionScore >= 40) return 'text-[#FF8A5B]'
        return 'text-[#EF4444]'
    }

    const getBgColor = () => {
        if (attentionState === 'Drowsy') return 'bg-[#EF4444]/10 border-[#EF4444]/20'
        if (attentionScore >= 70) return 'bg-[#22C55E]/10 border-[#22C55E]/20'
        if (attentionScore >= 40) return 'bg-[#FF8A5B]/10 border-[#FF8A5B]/20'
        return 'bg-[#EF4444]/10 border-[#EF4444]/20'
    }

    return (
        <motion.div 
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            className="fixed bottom-8 right-8 z-[100] flex flex-col items-end gap-3 pointer-events-none"
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
        >
            {/* Live Webcam Preview */}
            <AnimatePresence>
                {webcamEnabled && !isMinimized && (
                    <motion.div
                        initial={{ opacity: 0, y: 20, scale: 0.8 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.8 }}
                        className="w-48 h-36 bg-black rounded-2xl overflow-hidden shadow-2xl border-2 border-white/10 pointer-events-auto relative group"
                    >
                        <video 
                            ref={videoRef} 
                            autoPlay 
                            playsInline 
                            muted 
                            className="w-full h-full object-cover mirror grayscale-[0.5] hover:grayscale-0 transition-all duration-500"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent pointer-events-none" />
                        
                        {/* Overlay Scanlines */}
                        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-10 pointer-events-none" />
                        
                        <div className="absolute bottom-2 left-3 flex items-center gap-2">
                            <div className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
                            <span className="text-[8px] font-bold text-white tracking-widest uppercase">LIVE AI FEED</span>
                        </div>
                        
                        <button 
                            onClick={(e) => { e.stopPropagation(); setIsMinimized(true) }}
                            className="absolute top-2 right-2 p-1.5 rounded-lg bg-black/40 text-white/70 hover:text-white transition-colors opacity-0 group-hover:opacity-100"
                        >
                            <Minimize2 className="w-3 h-3" />
                        </button>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* AI Moderation Badge */}
            <motion.div
                className="bg-white text-text-primary px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-[0.2em] shadow-xl flex items-center gap-2 border border-border-main pointer-events-auto"
            >
                <div className="w-2 h-2 rounded-full bg-[#FF8A5B] animate-pulse" />
                AI MODERATION ACTIVE
                {isMinimized && (
                    <button onClick={() => setIsMinimized(false)} className="ml-2 hover:text-[#FF8A5B] transition-colors">
                        <Maximize2 className="w-3.5 h-3.5 text-text-muted hover:text-[#FF8A5B]" />
                    </button>
                )}
            </motion.div>

            {/* Metrics Bubble */}
            <div className={`flex items-center gap-4 px-5 py-3 rounded-2xl bg-white border border-border-main backdrop-blur-2xl shadow-2xl pointer-events-auto transition-all duration-500 ${getBgColor()}`}>
                <div className="flex flex-col">
                    <span className="text-[9px] font-bold uppercase tracking-widest text-text-muted leading-none mb-1">STATE</span>
                    <span className={`text-[13px] font-bold leading-none uppercase ${getStatusColor()}`}>
                        {attentionState}
                    </span>
                </div>
                
                <div className="h-8 w-[1px] bg-border-main mx-1" />
                
                <div className="flex flex-col">
                    <span className="text-[9px] font-bold uppercase tracking-widest text-text-muted leading-none mb-1">FOCUS</span>
                    <span className={`text-xl font-bold leading-none ${getStatusColor()}`}>
                        {attentionScore}%
                    </span>
                </div>
                
                <div className="flex flex-col min-w-[70px]">
                    <span className="text-[9px] font-bold uppercase tracking-widest text-text-muted leading-none mb-1">GAZE PATH</span>
                    <span className={`text-[10px] font-bold uppercase leading-none ${gazeDirection === 'Center' ? 'text-[#22C55E]' : 'text-[#FF8A5B]'}`}>
                        {gazeDirection}
                    </span>
                </div>

                <div className="h-8 w-[1px] bg-border-main mx-1" />
                
                <div className="flex items-center gap-2">
                    <button 
                        onClick={toggleWebcam}
                        className={`p-2.5 rounded-xl transition-all ${webcamEnabled ? 'bg-[#22C55E]/10 text-[#22C55E]' : 'bg-bg-secondary text-text-muted hover:bg-gray-100'}`}
                    >
                        {webcamEnabled ? <Camera className="w-4 h-4" /> : <CameraOff className="w-4 h-4" />}
                    </button>
                </div>
            </div>

            {/* Warnings */}
            <AnimatePresence>
                {attentionScore < 40 && (
                    <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 20 }}
                        className="bg-[#EF4444] text-white px-4 py-2 rounded-xl text-[10px] font-bold uppercase tracking-widest shadow-lg flex items-center gap-2"
                    >
                        <Activity className="w-3.5 h-3.5 animate-pulse" />
                        Attention Threshold Warning
                    </motion.div>
                )}
            </AnimatePresence>
        </motion.div>
    )
}

export default AttentionIndicator
