import { useEffect, useRef } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { exchangeCodeForToken } from '../../services/linkedinService'
import { PageLoader } from '../../components/ui/Loader'
import toast from 'react-hot-toast'

const LinkedInCallback = () => {
    const [searchParams] = useSearchParams()
    const navigate = useNavigate()
    const effectRan = useRef(false)

    useEffect(() => {
        if (effectRan.current) return
        effectRan.current = true

        const code = searchParams.get('code')
        const error = searchParams.get('error')

        if (error) {
            toast.error(`LinkedIn Login Failed: ${searchParams.get('error_description') || error}`)
            navigate('/student/linkedin')
            return
        }

        if (code) {
            const handleExchange = async () => {
                try {
                    const data = await exchangeCodeForToken(code)
                    if (data.access_token) {
                        localStorage.setItem('linkedin_access_token', data.access_token)
                        localStorage.setItem('linkedin_token_expiry', Date.now() + (data.expires_in * 1000))
                        toast.success('Successfully connected to LinkedIn! 🚀', { duration: 3000 })
                    }
                    navigate('/student/linkedin')
                } catch (err) {
                    toast.error(`Failed to connect LinkedIn: ${err.message}`)
                    navigate('/student/linkedin')
                }
            }
            handleExchange()
        }
    }, [searchParams, navigate])

    return (
        <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-gray-50 dark:bg-dark-bg text-center">
            <PageLoader />
            <div className="mt-8">
                <h2 className="text-2xl font-poppins font-bold text-gray-900 dark:text-white mb-2">Finalizing Connection</h2>
                <p className="text-gray-500 dark:text-gray-400 font-inter">Exchanging security tokens with LinkedIn...</p>
            </div>
        </div>
    )
}

export default LinkedInCallback
