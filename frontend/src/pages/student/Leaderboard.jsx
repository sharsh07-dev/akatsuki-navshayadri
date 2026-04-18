import { useEffect } from 'react'
import { motion } from 'framer-motion'
import { Trophy, Zap, Star, Crown, TrendingUp } from 'lucide-react'
import useLearningStore from '../../store/useLearningStore'
import useAuthStore from '../../store/useAuthStore'
import Badge from '../../components/ui/Badge'
import ProgressBar from '../../components/ui/ProgressBar'
import { getInitials, formatNumber, getRankByLevel } from '../../utils'

const MOCK_LEADERS = [
    { uid: '1', displayName: 'Arjun Sharma', xp: 4500, level: 21, domain: 'Data Science & AI', rank: 'A' },
    { uid: '2', displayName: 'Priya Mehta', xp: 3800, level: 19, domain: 'Computer Science', rank: 'B' },
    { uid: '3', displayName: 'Rahul Verma', xp: 3200, level: 17, domain: 'Web Development', rank: 'B' },
    { uid: '4', displayName: 'Ananya Singh', xp: 2900, level: 16, domain: 'ML', rank: 'C' },
    { uid: '5', displayName: 'Vikram Nair', xp: 2600, level: 15, domain: 'Cybersecurity', rank: 'C' },
    { uid: '6', displayName: 'Sneha Patil', xp: 2400, level: 14, domain: 'Web Dev', rank: 'C' },
    { uid: '7', displayName: 'Dev Kumar', xp: 2100, level: 13, domain: 'AI', rank: 'C' },
    { uid: '8', displayName: 'Riya Joshi', xp: 1800, level: 12, domain: 'Data Science', rank: 'D' },
    { uid: '9', displayName: 'Akash Roy', xp: 1500, level: 10, domain: 'CS', rank: 'D' },
    { uid: '10', displayName: 'Neha Gupta', xp: 1200, level: 8, domain: 'Web Dev', rank: 'D' },
]

const MEDAL_COLORS = { 0: '🥇', 1: '🥈', 2: '🥉' }
const RANK_GLOW = {
    S: 'shadow-[0_0_20px_rgba(236,72,153,0.4)]',
    A: 'shadow-[0_0_15px_rgba(234,179,8,0.4)]',
    B: 'shadow-[0_0_10px_rgba(168,85,247,0.3)]',
}

const Leaderboard = () => {
    const { profile } = useAuthStore()
    const { leaderboard, loadLeaderboard } = useLearningStore()

    useEffect(() => { loadLeaderboard() }, [])

    const leaders = leaderboard.length > 0 ? leaderboard : MOCK_LEADERS
    const topThree = leaders.slice(0, 3)
    const rest = leaders.slice(3)
    const myXP = profile?.xp || 0
    const myRank = leaders.findIndex(l => l.uid === profile?.uid) + 1

    return (
        <div className="space-y-6 max-w-3xl mx-auto">
            <div className="page-header text-center">
                <h1 className="page-title">Global Leaderboard</h1>
                <p className="page-subtitle">Monthly rankings reset every 30 days. Climb the ranks! 🏆</p>
            </div>

            {/* Your rank card */}
            <div className="ai-card p-5 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center text-white font-bold">
                        {getInitials(profile?.displayName)}
                    </div>
                    <div>
                        <p className="font-poppins font-semibold text-gray-900 dark:text-white">{profile?.displayName || 'You'}</p>
                        <p className="text-xs text-gray-400">Your current position</p>
                    </div>
                </div>
                <div className="flex gap-4 text-center">
                    <div>
                        <p className="text-2xl font-poppins font-bold text-primary-600">#{myRank || '—'}</p>
                        <p className="text-xs text-gray-400">Rank</p>
                    </div>
                    <div>
                        <p className="text-2xl font-poppins font-bold text-gray-900 dark:text-white">{formatNumber(myXP)}</p>
                        <p className="text-xs text-gray-400">XP</p>
                    </div>
                </div>
            </div>

            {/* Top 3 podium */}
            <div className="flex items-end justify-center gap-4 h-48">
                {[1, 0, 2].map(pos => {
                    const leader = topThree[pos]
                    if (!leader) return null
                    const heights = [32, 48, 24]
                    const rank = getRankByLevel(leader.level)
                    return (
                        <motion.div
                            key={leader.uid}
                            initial={{ opacity: 0, y: 30 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: pos * 0.1 }}
                            className={`flex flex-col items-center flex-1 max-w-[120px]`}
                        >
                            <div className="text-2xl mb-1">{MEDAL_COLORS[pos]}</div>
                            <div className={`w-16 h-16 rounded-2xl flex items-center justify-center text-lg font-bold text-white mb-2 ${RANK_GLOW[rank.rank] || ''}`}
                                style={{ background: `linear-gradient(135deg, ${rank.color}, ${rank.color}99)` }}>
                                {getInitials(leader.displayName)}
                            </div>
                            <p className="text-xs font-medium text-center text-gray-700 dark:text-gray-300 truncate w-full text-center">
                                {leader.displayName?.split(' ')[0]}
                            </p>
                            <p className="text-xs text-primary-600 font-bold">{formatNumber(leader.xp)} XP</p>
                            <div
                                className="w-full rounded-t-xl mt-2 flex items-center justify-center"
                                style={{ height: `${heights[pos]}px`, background: `linear-gradient(135deg, ${rank.color}40, ${rank.color}20)` }}
                            >
                                <span className="text-xs font-bold text-gray-500">#{pos + 1}</span>
                            </div>
                        </motion.div>
                    )
                })}
            </div>

            {/* Full leaderboard table */}
            <div className="card overflow-hidden">
                <div className="p-4 border-b border-gray-100 dark:border-dark-border flex items-center justify-between">
                    <h3 className="section-title">All Rankings</h3>
                    <Badge variant="yellow">Monthly</Badge>
                </div>
                <div className="divide-y divide-gray-50 dark:divide-dark-border">
                    {leaders.map((leader, i) => {
                        const rank = getRankByLevel(leader.level)
                        const isMe = leader.uid === profile?.uid
                        return (
                            <motion.div
                                key={leader.uid}
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: i * 0.04 }}
                                className={`flex items-center gap-4 p-4 hover:bg-gray-50 dark:hover:bg-dark-muted transition-colors ${isMe ? 'bg-primary-50 dark:bg-primary-900/20 border-l-4 border-primary-500' : ''}`}
                            >
                                <div className={`w-8 text-center font-poppins font-bold text-sm ${i < 3 ? 'text-yellow-500' : 'text-gray-400'}`}>
                                    {i < 3 ? MEDAL_COLORS[i] : `#${i + 1}`}
                                </div>
                                <div className="w-10 h-10 rounded-xl flex items-center justify-center text-sm font-bold text-white"
                                    style={{ background: `linear-gradient(135deg, ${rank.color}, ${rank.color}80)` }}>
                                    {getInitials(leader.displayName)}
                                </div>
                                <div className="flex-1">
                                    <div className="flex items-center gap-2">
                                        <p className="text-sm font-medium text-gray-900 dark:text-white">{leader.displayName}</p>
                                        {isMe && <Badge variant="green" size="sm">You</Badge>}
                                        <span className="text-xs font-bold" style={{ color: rank.color }}>{rank.rank}</span>
                                    </div>
                                    <p className="text-xs text-gray-400">{leader.domain} • Level {leader.level}</p>
                                </div>
                                <div className="text-right">
                                    <p className="text-sm font-poppins font-bold text-gray-900 dark:text-white">{formatNumber(leader.xp)}</p>
                                    <p className="text-xs text-gray-400">XP</p>
                                </div>
                            </motion.div>
                        )
                    })}
                </div>
            </div>
        </div>
    )
}

export default Leaderboard
