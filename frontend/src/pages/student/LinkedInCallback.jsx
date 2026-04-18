/**
 * LinkedInCallback.jsx
 * Handles the OAuth 2.0 redirect from LinkedIn.
 * Exchanges the auth code for an access token via our backend.
 */
import { useEffect, useRef } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { exchangeCodeForToken, saveToken } from '../../services/linkedinService'
import toast from 'react-hot-toast'
import { Linkedin } from 'lucide-react'

const LinkedInCallback = () => {
    const [searchParams] = useSearchParams()
    const navigate       = useNavigate()
    const ran            = useRef(false)

    useEffect(() => {
        if (ran.current) return
        ran.current = true

        const code  = searchParams.get('code')
        const error = searchParams.get('error')

        if (error) {
            toast.error(`LinkedIn auth failed: ${searchParams.get('error_description') || error}`)
            navigate('/student/linkedin')
            return
        }

        if (!code) {
            navigate('/student/linkedin')
            return
        }

        const exchange = async () => {
            try {
                const data = await exchangeCodeForToken(code)
                if (data.access_token) {
                    saveToken(data.access_token, data.expires_in || 5184000)
                    toast.success('LinkedIn connected! 🚀 You can now post directly.', { duration: 4000 })
                } else {
                    throw new Error('No access token returned')
                }
            } catch (err) {
                console.error(err)
                toast.error(`Connection failed: ${err.message}`)
            } finally {
                navigate('/student/linkedin')
            }
        }
        exchange()
    }, [searchParams, navigate])

    return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-[#0a0f14] text-white gap-8">
            <div className="w-20 h-20 rounded-3xl bg-[#FF8A5B] flex items-center justify-center shadow-[0_0_60px_rgba(255,138,91,0.4)] animate-pulse">
                <Linkedin className="w-10 h-10 text-white" />
            </div>
            <div className="text-center">
                <h2 className="text-2xl font-black tracking-tight mb-2">Connecting your LinkedIn</h2>
                <p className="text-white/50 font-medium">Exchanging security tokens — just a moment...</p>
            </div>
            <div className="flex gap-2">
                {[0,1,2].map(i => (
                    <div key={i} className="w-2 h-2 rounded-full bg-[#FF8A5B] animate-bounce" style={{ animationDelay: `${i * 0.15}s` }} />
                ))}
            </div>
        </div>
    )
}

export default LinkedInCallback
