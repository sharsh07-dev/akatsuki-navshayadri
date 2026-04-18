// AttentionContext.jsx - v2.1 (Optimized re-renders)
import React, { createContext, useContext, useState, useEffect, useRef, useCallback, useMemo } from 'react'
import { useLocation } from 'react-router-dom'
import useAuthStore from '../store/useAuthStore'
import useLearningStore from '../store/useLearningStore'
import toast from 'react-hot-toast'
import AttentionPermissionModal from './AttentionPermissionModal'

const AttentionContext = createContext(null)

const ATTENTION_BACKEND = 'http://127.0.0.1:5050/api/status'
const INTRUDER_WARNING = { icon: '🚨', msg: "🛑 OTHER PERSON SPOTTED! Security protocol activated. Ensure you are alone." }

const UPDATE_INTERVAL = 50 // 20Hz Neural Polling for Zero Lag
const NUDGE_COOLDOWN = 30000   // 30s min between warnings (3 strikes within this window)
const DISTRACTED_WARNINGS = [
    { icon: '👀', msg: "Hey! Looks like you got distracted. Refocus on your content." },
    { icon: '⚠️', msg: "2nd warning — Stay on track! Your focus is dropping." },
    { icon: '🚨', msg: "FINAL WARNING! You've been distracted too long. Get back to it!" },
]
const DROWSY_WARNINGS = [
    { icon: '😴', msg: "You seem drowsy. Take a deep breath and sit up!" },
    { icon: '⚠️', msg: "Still drowsy! Splash some water on your face and keep going." },
    { icon: '🚨', msg: "WAKE UP! You're falling asleep. Take a short break NOW." },
]

export const AttentionProvider = ({ children }) => {
    const { profile } = useAuthStore()
    const { updateSessionFocus } = useLearningStore()

    const [attentionScore, setAttentionScore] = useState(100)
    const [gazeDirection, setGazeDirection] = useState('Center')
    const [gazeHistory, setGazeHistory] = useState([])
    const [attentionState, setAttentionState] = useState('Focused')
    const [showPermissionModal, setShowPermissionModal] = useState(false)
    const [isTracking, setIsTracking] = useState(false)
    const [webcamEnabled, setWebcamEnabled] = useState(() => {
        return localStorage.getItem('adapted_webcam_tracking') === 'true'
    })


    const [metrics, setMetrics] = useState({
        faceDetected: false,
        tabSwitches: 0,
        idleThresholdReached: false
    })

    // ── Auto-tracking based on location ─────────────────────────────
    const location = useLocation()
    useEffect(() => {
        const path = location.pathname
        const isStudyArea = path.includes('/student/adapterquiz')
        
        if (isStudyArea) {
            setIsTracking(true)
        } else {
            setIsTracking(false)
        }
    }, [location.pathname])

    useEffect(() => {
        localStorage.setItem('adapted_webcam_tracking', webcamEnabled)
    }, [webcamEnabled])

    // ── Strike tracking refs ─────────────────────────────────────────
    const distractedStrikesRef = useRef(0)
    const drowsyStrikesRef     = useRef(0)
    const lastNudgeTimeRef     = useRef(0)
    const prevStateRef         = useRef('Focused')
    const scoreRef             = useRef(100)
    const interactionRef       = useRef(Date.now())
    const securityNudgeRef     = useRef(0)

    const handleActivity = useCallback(() => {
        interactionRef.current = Date.now()
    }, [])

    useEffect(() => {
        const events = ['mousedown', 'keydown', 'scroll', 'touchstart']
        events.forEach(e => window.addEventListener(e, handleActivity, { passive: true }))
        
        // Special throttled listener for mousemove to prevent blinking
        const handleMouseMove = () => {
             interactionRef.current = Date.now()
        }
        window.addEventListener('mousemove', handleMouseMove, { passive: true })

        return () => {
            events.forEach(e => window.removeEventListener(e, handleActivity))
            window.removeEventListener('mousemove', handleMouseMove)
        }
    }, [handleActivity])

    const fireWarning = useCallback((type, strikeIndex) => {
        const warnings = type === 'Drowsy' ? DROWSY_WARNINGS : DISTRACTED_WARNINGS
        const w = warnings[Math.min(strikeIndex, warnings.length - 1)]
        const isDrowsy = type === 'Drowsy'

        toast(w.msg, {
            icon: w.icon,
            duration: strikeIndex === 2 ? 8000 : 5000,
            style: {
                borderRadius: '12px',
                background: '#1A1A1A', // Solid Midnight Black
                color: '#FFFFFF',       // Absolute White
                border: isDrowsy || strikeIndex === 2 
                    ? '2px solid #ef4444' 
                    : '2px solid #a3ff12',
                fontSize: '14px',
                fontWeight: '800',
                padding: '16px 20px',
                minWidth: '350px',
                boxShadow: '0 10px 30px rgba(0,0,0,0.5)'
            },
        })
    }, [])

    const calculateScore = useCallback(async (isTabSwitch = false) => {
        let score = 0
        const now = Date.now()
        const idleTime = (now - interactionRef.current) / 1000
        let faceDetected = false
        let currentAiState = prevStateRef.current

        if (webcamEnabled) {
            try {
                const res = await fetch(ATTENTION_BACKEND)
                if (res.ok) {
                    const data = await res.json()
                    faceDetected = data.face_detected
                    currentAiState = data.state || 'Focused'
                    setAttentionState(currentAiState)

                    if (faceDetected) {
                        score += 30
                        const rawGaze = data.gaze || 'center'
                        const gaze = rawGaze.charAt(0).toUpperCase() + rawGaze.slice(1)
                        setGazeDirection(gaze)

                        // ── High-Security Intruder Check (Highest Priority) ──
                        if (currentAiState === 'Intruder') {
                            score -= 100
                            if (now - securityNudgeRef.current > 2000) { 
                                toast.error("🛑 ANOTHER PERSON SPOTTED!", {
                                    duration: 6000,
                                    position: 'top-center',
                                    style: { 
                                        background: '#FACC15', // Neon Hazard
                                        color: '#000000',       // Deep Black
                                        fontWeight: '900', 
                                        fontSize: '18px',
                                        border: '5px solid #000',
                                        padding: '25px 40px',
                                        minWidth: '400px',
                                        boxShadow: '0 20px 60px rgba(0,0,0,0.6)',
                                        textTransform: 'uppercase'
                                    }
                                })
                                securityNudgeRef.current = now
                            }
                        } else if (currentAiState === 'Drowsy') {
                            score -= 40
                            if (prevStateRef.current !== 'Drowsy') drowsyStrikesRef.current = 0
                            if (now - lastNudgeTimeRef.current > NUDGE_COOLDOWN) {
                                fireWarning('Drowsy', drowsyStrikesRef.current)
                                drowsyStrikesRef.current = Math.min(drowsyStrikesRef.current + 1, 2)
                                lastNudgeTimeRef.current = now
                            }
                        } else if (currentAiState === 'Distracted') {
                            score -= 20
                            if (prevStateRef.current !== 'Distracted') distractedStrikesRef.current = 0
                            if (now - lastNudgeTimeRef.current > NUDGE_COOLDOWN) {
                                fireWarning('Distracted', distractedStrikesRef.current)
                                distractedStrikesRef.current = Math.min(distractedStrikesRef.current + 1, 2)
                                lastNudgeTimeRef.current = now
                            }
                        } else if (currentAiState === 'Focused') {
                            distractedStrikesRef.current = 0
                            drowsyStrikesRef.current = 0
                            // Intelligence Fix: If AI sees you are Focused, treat it as active engagement
                            interactionRef.current = Date.now()
                        }

                        if (rawGaze && rawGaze.toLowerCase() !== 'center') {
                            score -= 10
                        }
                    } else {
                        setAttentionState(currentAiState === 'No Face' ? 'No Face' : currentAiState)
                        setGazeDirection('—')
                    }
                } else {
                    throw new Error('Server error')
                }
            } catch (e) {
                setAttentionState('Offline')
                setGazeDirection('Offline')
            }
        } else {
            setAttentionState('Disabled')
            setGazeDirection('Disabled')
            score += 20
        }

        prevStateRef.current = currentAiState
        if (idleTime < 20) score += 30
        if (idleTime < 5) score += 20
        if (!isTabSwitch && !document.hidden) score += 20

        const finalScore = Math.max(0, Math.min(100, score))
        scoreRef.current = finalScore
        setAttentionScore(finalScore)
        setMetrics(m => ({ ...m, faceDetected }))

        if (updateSessionFocus) {
            updateSessionFocus(finalScore, {
                attention_score: finalScore,
                state: currentAiState,
                timestamp: new Date().toISOString()
            })
        }
    }, [webcamEnabled, fireWarning, updateSessionFocus])

    useEffect(() => {
        const handleVisibility = () => {
            if (document.hidden) {
                setMetrics(m => ({ ...m, tabSwitches: m.tabSwitches + 1 }))
                calculateScore(true)
            }
        }
        document.addEventListener('visibilitychange', handleVisibility)
        return () => document.removeEventListener('visibilitychange', handleVisibility)
    }, [calculateScore])

    useEffect(() => {
        let interval
        if (isTracking) {
            interval = setInterval(() => calculateScore(), UPDATE_INTERVAL)
        }
        return () => clearInterval(interval)
    }, [isTracking, calculateScore])

    const startAttentionTracking = React.useCallback(() => setIsTracking(true), [])
    const stopAttentionTracking  = React.useCallback(() => setIsTracking(false), [])

    const toggleWebcam = React.useCallback(() => {
        if (!webcamEnabled) {
            setShowPermissionModal(true)
        } else {
            setWebcamEnabled(false)
        }
    }, [webcamEnabled])

    const handleConfirmPermission = async () => {
        try {
            await navigator.mediaDevices.getUserMedia({ video: true })
            setWebcamEnabled(true)
            setShowPermissionModal(false)
            toast.success('Camera authorized. Neural analysis active.')
        } catch (e) {
            toast.error('Camera permission denied.')
            setShowPermissionModal(false)
        }
    }

    const value = React.useMemo(() => ({
        attentionScore,
        gazeDirection,
        attentionState,
        showPermissionModal,
        setShowPermissionModal,
        isTracking,
        webcamEnabled,
        metrics,
        startAttentionTracking,
        stopAttentionTracking,
        toggleWebcam,
        handleConfirmPermission
    }), [
        attentionScore, gazeDirection, attentionState, 
        showPermissionModal, isTracking, webcamEnabled, metrics,
        startAttentionTracking, stopAttentionTracking, toggleWebcam, handleConfirmPermission
    ])

    return (
        <AttentionContext.Provider value={value}>
            {children}
            <AttentionPermissionModal
                isOpen={showPermissionModal}
                onConfirm={handleConfirmPermission}
                onClose={() => setShowPermissionModal(false)}
            />
        </AttentionContext.Provider>
    )
}

export const useAttention = () => {
    const context = useContext(AttentionContext)
    if (!context) throw new Error('useAttention must be used within an AttentionProvider')
    return context
}
