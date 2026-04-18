import { motion } from 'framer-motion'
import { Users, Brain, BookOpen, Terminal, TrendingUp, Shield, AlertCircle } from 'lucide-react'
import Badge from '../../components/ui/Badge'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'

const userGrowthData = [
    { month: 'Jan', users: 120 }, { month: 'Feb', users: 250 }, { month: 'Mar', users: 480 },
    { month: 'Apr', users: 720 }, { month: 'May', users: 1100 }, { month: 'Jun', users: 1580 },
]

const roleDistribution = [
    { name: 'Students', value: 85 }, { name: 'Mentors', value: 10 }, { name: 'Parents', value: 5 },
]
const COLORS = ['#16a34a', '#3b82f6', '#f59e0b']

const AI_LOGS = [
    { id: 1, agent: 'Style Analyzer', user: 'arjun@test.com', input: '3Blue1Brown', output: 'Depth:5, Visual:5', time: '2m ago', status: 'success' },
    { id: 2, agent: 'Quiz Generator', user: 'priya@test.com', input: 'React Hooks (intermediate)', output: '5 questions generated', time: '15m ago', status: 'success' },
    { id: 3, agent: 'Notes Agent', user: 'rahul@test.com', input: 'Binary Trees', output: 'Markdown notes (600 chars)', time: '1h ago', status: 'success' },
    { id: 4, agent: 'LinkedIn Agent', user: 'sneha@test.com', input: 'ML internship completion', output: 'Post generated (280 words)', time: '3h ago', status: 'success' },
    { id: 5, agent: 'Adaptive Engine', user: 'vikram@test.com', input: 'Score: 30%, Attention: 35%', output: 'Mode: beginner, slow pacing', time: '5h ago', status: 'warning' },
]

const AdminDashboard = () => {
    return (
        <div className="space-y-6">
            <div className="page-header">
                <h1 className="page-title">Admin Control Panel</h1>
                <p className="page-subtitle">Platform overview, user management, and AI logs</p>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                    { label: 'Total Users', value: '1,580', icon: Users, badge: '+12 today', color: 'bg-primary-100 text-primary-700 dark:bg-primary-900/30 dark:text-primary-400' },
                    { label: 'AI Requests Today', value: '842', icon: Brain, badge: '98% success', color: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' },
                    { label: 'Active Courses', value: '5', icon: BookOpen, badge: 'Across 8 domains', color: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400' },
                    { label: 'System Status', value: 'Online', icon: Shield, badge: '100% uptime', color: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' },
                ].map(({ label, value, icon: Icon, badge, color }) => (
                    <motion.div
                        key={label}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="stat-card"
                    >
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${color}`}>
                            <Icon className="w-5 h-5" />
                        </div>
                        <p className="stat-value mt-3">{value}</p>
                        <p className="stat-label">{label}</p>
                        <p className="text-xs text-gray-400 mt-1">{badge}</p>
                    </motion.div>
                ))}
            </div>

            <div className="grid lg:grid-cols-3 gap-6">
                {/* User growth chart */}
                <div className="lg:col-span-2 card p-5">
                    <h3 className="section-title mb-4">User Growth</h3>
                    <ResponsiveContainer width="100%" height={200}>
                        <LineChart data={userGrowthData}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                            <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                            <YAxis tick={{ fontSize: 11 }} />
                            <Tooltip />
                            <Line type="monotone" dataKey="users" stroke="#16a34a" strokeWidth={2} dot={{ fill: '#16a34a', r: 4 }} />
                        </LineChart>
                    </ResponsiveContainer>
                </div>

                {/* Role distribution */}
                <div className="card p-5">
                    <h3 className="section-title mb-4">Role Distribution</h3>
                    <ResponsiveContainer width="100%" height={150}>
                        <PieChart>
                            <Pie data={roleDistribution} cx="50%" cy="50%" innerRadius={40} outerRadius={60} dataKey="value">
                                {roleDistribution.map((_, i) => <Cell key={i} fill={COLORS[i]} />)}
                            </Pie>
                            <Tooltip />
                        </PieChart>
                    </ResponsiveContainer>
                    <div className="space-y-2 mt-3">
                        {roleDistribution.map((r, i) => (
                            <div key={r.name} className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                    <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: COLORS[i] }} />
                                    <span className="text-xs text-gray-600 dark:text-gray-400">{r.name}</span>
                                </div>
                                <span className="text-xs font-bold text-gray-700 dark:text-gray-300">{r.value}%</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* AI Logs */}
            <div className="card p-5">
                <div className="flex items-center gap-2 mb-4">
                    <Terminal className="w-5 h-5 text-primary-600" />
                    <h3 className="section-title">AI Agent Logs</h3>
                    <Badge variant="green" size="sm">Live</Badge>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="text-xs text-gray-400 border-b border-gray-100 dark:border-dark-border">
                                <th className="text-left pb-3 font-medium">Agent</th>
                                <th className="text-left pb-3 font-medium">User</th>
                                <th className="text-left pb-3 font-medium hidden md:table-cell">Input</th>
                                <th className="text-left pb-3 font-medium hidden lg:table-cell">Output</th>
                                <th className="text-left pb-3 font-medium">Status</th>
                                <th className="text-left pb-3 font-medium">Time</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50 dark:divide-dark-border">
                            {AI_LOGS.map(log => (
                                <tr key={log.id} className="hover:bg-gray-50 dark:hover:bg-dark-muted transition-colors">
                                    <td className="py-3">
                                        <Badge variant="ai" size="sm">{log.agent}</Badge>
                                    </td>
                                    <td className="py-3 text-xs text-gray-600 dark:text-gray-400">{log.user}</td>
                                    <td className="py-3 text-xs text-gray-500 hidden md:table-cell max-w-[120px] truncate">{log.input}</td>
                                    <td className="py-3 text-xs text-gray-500 hidden lg:table-cell max-w-[150px] truncate">{log.output}</td>
                                    <td className="py-3">
                                        <Badge variant={log.status === 'success' ? 'green' : 'yellow'} size="sm">{log.status}</Badge>
                                    </td>
                                    <td className="py-3 text-xs text-gray-400">{log.time}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    )
}

export default AdminDashboard
