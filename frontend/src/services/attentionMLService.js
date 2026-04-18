const ML_API_BASE = 'http://localhost:5050/api'

export const getAttentionStatus = async () => {
    try {
        const response = await fetch(`${ML_API_BASE}/status`)
        if (!response.ok) throw new Error('ML Server offline')
        return await response.ok ? response.json() : null
    } catch (error) {
        // console.warn('Attention ML Backend not reachable at :5050')
        return null
    }
}

export const getSessionSummary = async () => {
    try {
        const response = await fetch(`${ML_API_BASE}/session_summary`)
        return response.ok ? response.json() : null
    } catch (error) {
        return null
    }
}

export const resetMLSession = async () => {
    try {
        await fetch(`${ML_API_BASE}/reset_session`, { method: 'POST' })
    } catch (error) {
        // fail silently
    }
}
