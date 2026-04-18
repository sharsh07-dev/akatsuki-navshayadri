/**
 * LinkedIn Service — Full OAuth 2.0 + Real API Integration
 * Token exchange happens server-side to keep CLIENT_SECRET safe.
 */

const CLIENT_ID   = import.meta.env.VITE_LINKEDIN_CLIENT_ID || '86i4grg0yi9rju'
const BACKEND_URL = import.meta.env.VITE_LINKEDIN_BACKEND_URL || 'http://localhost:4000'

// ── Auth URL ──────────────────────────────────────────────────────────────────
export const getLinkedInAuthUrl = () => {
    if (!CLIENT_ID) return null
    const redirectUri = encodeURIComponent(`${window.location.origin}/linkedin-callback`)
    const scope       = encodeURIComponent('openid profile email w_member_social')
    const state       = Math.random().toString(36).substring(7)
    localStorage.setItem('linkedin_oauth_state', state)
    return `https://www.linkedin.com/oauth/v2/authorization?response_type=code&client_id=${CLIENT_ID}&redirect_uri=${redirectUri}&scope=${scope}&state=${state}`
}

// ── Token Exchange (via our backend so CLIENT_SECRET stays hidden) ────────────
export const exchangeCodeForToken = async (code) => {
    const redirectUri = `${window.location.origin}/linkedin-callback`
    const response = await fetch(`${BACKEND_URL}/api/linkedin/token`, {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ code, redirect_uri: redirectUri }),
    })
    const data = await response.json()
    if (data.error) throw new Error(data.details?.error_description || data.error)
    return data  // { access_token, expires_in }
}

// ── Post to LinkedIn (via backend proxy to avoid CORS) ────────────────────────
export const postToLinkedIn = async (content, accessToken) => {
    const response = await fetch(`${BACKEND_URL}/api/linkedin/post`, {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ token: accessToken, content }),
    })
    const data = await response.json()
    if (data.error || !response.ok) {
        throw new Error(data.details?.message || data.error || 'Failed to post to LinkedIn')
    }
    return { success: true, id: data.id }
}

// ── Get LinkedIn Profile via backend ─────────────────────────────────────────
export const getLinkedInProfile = async (accessToken) => {
    const response = await fetch(`${BACKEND_URL}/api/linkedin/me?token=${accessToken}`)
    return response.json()
}

// ── Share Intent URL fallback (opens LinkedIn web with pre-filled text) ───────
export const getLinkedInShareIntent = (text, hashtags = []) => {
    const fullText = text + '\n\n' + hashtags.join(' ')
    return `https://www.linkedin.com/feed/?shareActive=true&text=${encodeURIComponent(fullText)}`
}

// ── Token helpers ─────────────────────────────────────────────────────────────
export const saveToken = (accessToken, expiresIn) => {
    localStorage.setItem('linkedin_access_token', accessToken)
    localStorage.setItem('linkedin_token_expiry', String(Date.now() + expiresIn * 1000))
}

export const getStoredToken = () => {
    const token  = localStorage.getItem('linkedin_access_token')
    const expiry = localStorage.getItem('linkedin_token_expiry')
    if (token && (!expiry || Date.now() < parseInt(expiry))) return token
    return null
}

export const clearToken = () => {
    localStorage.removeItem('linkedin_access_token')
    localStorage.removeItem('linkedin_token_expiry')
    localStorage.removeItem('linkedin_oauth_state')
    localStorage.removeItem('linkedin_profile')
}

export default {
    getLinkedInAuthUrl,
    exchangeCodeForToken,
    postToLinkedIn,
    getLinkedInProfile,
    getLinkedInShareIntent,
    saveToken,
    getStoredToken,
    clearToken,
}
