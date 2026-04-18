import { useState } from 'react';
import { 
    Brain, Activity, Volume2, Mic, Pause, 
    Heart, ChevronRight, Zap, Target
} from 'lucide-react';
import { 
    AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, 
    ResponsiveContainer
} from 'recharts';
import { useLanguage } from '../../context/LanguageContext';

const CHART_DATA = [
    { day: 'Mon', focus: 72 }, { day: 'Tue', focus: 85 }, { day: 'Wed', focus: 60 },
    { day: 'Thu', focus: 78 }, { day: 'Fri', focus: 55 }, { day: 'Sat', focus: 88 }, { day: 'Sun', focus: 70 },
];

const FocusAnalytics = () => {
    const { t, ln, language, setLanguage, speak } = useLanguage();
    const [isListening, setIsListening] = useState(false);

    const toggleAssistant = () => {
        setIsListening(!isListening);
        if (!isListening) {
            setTimeout(() => {
                setIsListening(false);
                speak(language === 'hi' ? t.hi_response : t.en_response);
            }, 2000);
        }
    };

    return (
        <div className="space-y-10">
            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-end gap-6 bg-white p-8 rounded-[32px] border shadow-soft">
                <div className="space-y-4">
                    <div className="flex gap-2">
                        {['en', 'hi', 'mr'].map(l => (
                            <button key={l} onClick={() => setLanguage(l)} className={`px-4 py-2 rounded-xl text-[11px] font-black uppercase transition-all ${language === l ? 'bg-[#FF8A5B] text-white' : 'bg-black/[0.02] border text-text-muted hover:bg-black/[0.05]'}`}>
                                {l === 'hi' ? 'Hindi' : l === 'mr' ? 'Marathi' : 'English'}
                            </button>
                        ))}
                    </div>
                    <div>
                        <h1 className="text-3xl font-black text-text-primary uppercase tracking-tight leading-none mb-1">{t.focus_analytics}</h1>
                        <p className="text-text-secondary font-bold text-sm uppercase tracking-wider opacity-60">Cognitive Range & Focus Patterns</p>
                    </div>
                </div>
                <div className="flex gap-4">
                    <button onClick={() => speak(t.distraction_explanation)} className="p-4 rounded-2xl bg-white border border-black/[0.1] text-text-primary hover:bg-black/[0.02] transition-all group shadow-soft">
                        <Volume2 className="w-6 h-6 text-text-muted group-hover:text-[#FF8A5B] transition-all" />
                    </button>
                    <button onClick={toggleAssistant} className="flex items-center gap-3 bg-[#FF8A5B] text-white px-8 py-4 rounded-2xl font-black text-sm uppercase tracking-widest shadow-lg shadow-[#FF8A5B]/30 hover:bg-[#FF9E75] transition-all group">
                        {isListening ? <Pause className="w-5 h-5 fill-current" /> : <Mic className="w-5 h-5" />}
                        {isListening ? t.listening : t.ask_ai}
                    </button>
                </div>
            </div>

            {/* Cognitive Pulse Chart Section */}
            <div className="bg-white border rounded-[40px] p-10 shadow-soft space-y-10 relative overflow-hidden">
                <div className="flex flex-col sm:flex-row items-center justify-between gap-6 relative z-10">
                    <div>
                        <h3 className="text-2xl font-black uppercase tracking-tight text-text-primary mb-1">{t.focus_pattern}</h3>
                        <p className="text-text-secondary font-bold text-sm uppercase tracking-widest opacity-60">AI Analysis: High Efficiency Detected</p>
                    </div>
                    <div className="flex gap-4">
                        <div className="bg-green-50 px-6 py-3 rounded-2xl border border-green-100 font-black text-xl text-green-700">
                            {ln(85)}% Peak
                        </div>
                    </div>
                </div>

                <div className="h-[320px] relative z-10 font-jetbrains">
                    <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={CHART_DATA}>
                            <defs>
                                <linearGradient id="focusPulse" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#FF8A5B" stopOpacity={0.2}/>
                                    <stop offset="95%" stopColor="#FF8A5B" stopOpacity={0}/>
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.05)" vertical={false} />
                            <XAxis 
                                dataKey="day" 
                                tick={{ fontSize: 12, fill: 'rgba(0,0,0,0.4)', fontWeight: 800 }} 
                                axisLine={false} 
                                tickLine={false} 
                            />
                            <YAxis 
                                tick={{ fontSize: 10, fill: 'rgba(0,0,0,0.4)', fontWeight: 800 }} 
                                axisLine={false} 
                                tickLine={false} 
                                domain={[0, 100]}
                                tickFormatter={(v) => `${ln(v)}%`}
                            />
                            <Tooltip 
                                contentStyle={{ borderRadius: '24px', border: 'none', boxShadow: '0 20px 40px rgba(0,0,0,0.1)', fontWeight: 'bold' }}
                                itemStyle={{ color: '#FF8A5B', fontSize: '14px' }}
                            />
                            <Area type="monotone" dataKey="focus" stroke="#FF8A5B" strokeWidth={5} fill="url(#focusPulse)" dot={{ r: 6, fill: '#FF8A5B', stroke: '#FFFFFF', strokeWidth: 3 }} />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* Behavioral AI Recommendation Section */}
            <div className="bg-gradient-to-br from-[#FF8A5B]/10 to-transparent rounded-[40px] p-10 border border-[#FF8A5B]/20 flex flex-col lg:flex-row items-center gap-12 shadow-soft">
                <div className="relative flex-shrink-0">
                    <div className="w-28 h-28 rounded-full bg-white flex items-center justify-center shadow-2xl relative z-10 border-4 border-[#FF8A5B]/10">
                        <Heart className="w-12 h-12 text-[#FF8A5B] fill-[#FF8A5B]" />
                    </div>
                    <div className="absolute inset-0 bg-[#FF8A5B]/20 blur-3xl rounded-full" />
                </div>
                <div className="flex-1 space-y-6 text-center lg:text-left">
                    <div className="flex items-center justify-center lg:justify-start gap-4">
                        <span className="text-xs font-black uppercase tracking-[0.2em] text-[#FF8A5B]">{t.behavioral_insight}</span>
                        <div className="px-4 py-1.5 bg-[#FF8A5B] text-white text-[10px] font-black rounded-full uppercase tracking-widest shadow-glow-primary shadow-[#FF8A5B]/20">Alert</div>
                    </div>
                    <h2 className="text-3xl font-black text-text-primary uppercase tracking-tight leading-tight max-w-2xl">
                        {t.distraction_pattern}
                    </h2>
                    <p className="text-text-secondary font-bold text-lg leading-relaxed max-w-4xl">
                        {t.distraction_explanation}
                    </p>
                    <div className="flex flex-wrap justify-center lg:justify-start gap-5 pt-4">
                        <button onClick={() => speak(t.distraction_pattern + t.distraction_explanation)} className="bg-white border-2 border-black/[0.05] px-10 py-5 rounded-[24px] font-black text-sm uppercase tracking-widest shadow-md flex items-center gap-3 hover:bg-black/[0.02] transition-all">
                            <Volume2 className="w-6 h-6 text-[#FF8A5B]" /> {t.hear_explanation}
                        </button>
                        <button className="bg-black text-white px-10 py-5 rounded-[24px] font-black text-sm uppercase tracking-widest hover:bg-gray-900 transition-all shadow-xl shadow-black/10">
                            Apply Strategy
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default FocusAnalytics;
