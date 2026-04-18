import { useState } from 'react';
import { 
    UserPlus, Zap, Target, Brain, Clock, TrendingUp, Activity,
    Mic, Pause, Volume2, ChevronRight, Check
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useLanguage } from '../../context/LanguageContext';

const ParentOverview = () => {
    const { t, ln, language, setLanguage, speak } = useLanguage();
    const [isLinked, setIsLinked] = useState(true);
    const [childId, setChildId] = useState('');
    const [isListening, setIsListening] = useState(false);

    const toggleAssistant = () => {
        setIsListening(!isListening);
        if (!isListening) {
            toast.success('Listening...', { icon: <Mic className="w-4 h-4 text-[#FF8A5B]" /> });
            setTimeout(() => {
                setIsListening(false);
                speak(language === 'hi' ? t.hi_response : t.en_response);
            }, 2000);
        }
    };

    if (!isLinked) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[60vh] p-10 bg-white rounded-[40px] border shadow-soft">
                <div className="w-20 h-20 rounded-full bg-[#FF8A5B]/10 flex items-center justify-center mb-6">
                    <UserPlus className="w-10 h-10 text-[#FF8A5B]" />
                </div>
                <h2 className="text-3xl font-black mb-4 uppercase text-text-primary tracking-tight">{t.connect_child}</h2>
                <div className="w-full max-w-sm space-y-4 text-center">
                    <input 
                        className="w-full bg-black/[0.04] border border-black/[0.08] rounded-2xl px-6 py-4 font-bold text-center focus:outline-none focus:ring-2 focus:ring-[#FF8A5B] transition-all"
                        placeholder="Child Email or Mobile"
                        value={childId}
                        onChange={(e) => setChildId(e.target.value)}
                    />
                    <button onClick={() => setIsLinked(true)} className="w-full bg-[#FF8A5B] text-white font-black py-4 rounded-2xl uppercase tracking-widest hover:bg-[#FF9E75] transition-all shadow-lg shadow-[#FF8A5B]/20">
                        Verify & Link
                    </button>
                    <div className="flex items-center justify-center gap-2 text-text-muted text-[10px] font-black uppercase tracking-widest pt-2">
                        <Check className="w-4 h-4" /> Secure Connection Required
                    </div>
                </div>
            </div>
        );
    }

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
                        <h1 className="text-3xl font-black text-text-primary uppercase tracking-tight leading-none mb-1">{t.parent_overview}</h1>
                        <p className="text-text-secondary font-bold text-sm uppercase tracking-wider opacity-60">Child Academic Snapshot</p>
                    </div>
                </div>
                <button onClick={toggleAssistant} className="flex items-center gap-3 bg-[#FF8A5B] text-white px-8 py-4 rounded-2xl font-black text-sm uppercase tracking-widest shadow-lg shadow-[#FF8A5B]/30 hover:bg-[#FF9E75] transition-all group">
                    {isListening ? <Pause className="w-5 h-5 fill-current" /> : <Mic className="w-5 h-5" />}
                    {isListening ? t.listening : t.ask_ai}
                </button>
            </div>

            {/* Child Profile Snapshot */}
            <div className="bg-white border rounded-[32px] p-8 flex items-center gap-8 shadow-soft relative overflow-hidden group">
                <div className="absolute top-0 right-0 w-64 h-64 bg-[#FF8A5B]/5 blur-[80px] rounded-full group-hover:bg-[#FF8A5B]/10 transition-all duration-700" />
                <div className="w-24 h-24 rounded-3xl bg-gradient-to-br from-[#FF8A5B] to-[#FF9E75] flex items-center justify-center text-white text-4xl font-black shadow-lg relative z-10">A</div>
                <div className="flex-1 relative z-10">
                    <div className="flex items-center gap-3 mb-1">
                        <h2 className="text-3xl font-black text-text-primary">Arjun Sharma</h2>
                        <div className="px-2 py-0.5 bg-green-100 text-green-700 rounded-lg text-[10px] font-black uppercase tracking-widest">Active</div>
                    </div>
                    <p className="text-text-secondary font-bold text-lg">{t.courses} · {t.level} {ln(12)} {t.student}</p>
                    <div className="flex gap-4 mt-5">
                        <div className="flex items-center gap-2 bg-[#F5F5F7] px-5 py-2.5 rounded-2xl font-black text-xs border border-black/[0.05]">
                            <Zap className="w-4 h-4 text-amber-500 fill-amber-500" /> {ln(5)} {t.streak}
                        </div>
                        <div className="flex items-center gap-2 bg-[#F5F5F7] px-5 py-2.5 rounded-2xl font-black text-xs border border-black/[0.05]">
                            <Target className="w-4 h-4 text-[#FF8A5B]" /> {ln(2400)} {t.total_xp}
                        </div>
                    </div>
                </div>
                <div className="text-right hidden lg:block relative z-10">
                    <div className="text-[10px] font-black uppercase tracking-widest text-text-muted mb-3">{t.mood}</div>
                    <div className="bg-green-50 px-6 py-4 rounded-3xl border border-green-100 mb-2">
                        <div className="text-green-600 font-black uppercase tracking-tighter text-2xl">Good</div>
                    </div>
                    <div className="text-[10px] font-black uppercase tracking-widest text-[#22C55E]">{t.productive}</div>
                </div>
            </div>

            {/* Core Stats Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {[
                    { label: t.study_focus, value: `${ln(72)}%`, icon: Brain, color: 'text-blue-500' },
                    { label: t.study_time, value: `${ln(14)}h`, icon: Clock, color: 'text-[#FF8A5B]' },
                    { label: t.quiz_score, value: `${ln(88)}%`, icon: TrendingUp, color: 'text-green-500' },
                    { label: t.sessions, value: ln(12), icon: Activity, color: 'text-purple-500' },
                ].map((s, i) => (
                    <div key={i} className="bg-white border border-black/[0.08] rounded-[32px] p-8 text-center shadow-soft hover:shadow-lg transition-all transform hover:-translate-y-1 group">
                        <div className="flex justify-center mb-4">
                            <div className="w-14 h-14 rounded-2xl bg-[#F5F5F7] flex items-center justify-center group-hover:bg-white inset-shadow transition-all border border-transparent group-hover:border-black/[0.05]">
                                <s.icon className={`w-7 h-7 text-text-muted group-hover:${s.color}`} />
                            </div>
                        </div>
                        <div className="text-4xl font-black text-text-primary mb-2 tracking-tight">{s.value}</div>
                        <div className="text-[11px] font-black uppercase tracking-[0.15em] text-text-muted">{s.label}</div>
                    </div>
                ))}
            </div>

            {/* Quick Summary Alert */}
            <div className="bg-amber-50 border border-amber-200 p-8 rounded-[32px] flex items-center gap-6">
                <div className="w-14 h-14 rounded-2xl bg-amber-500 flex items-center justify-center text-white flex-shrink-0 shadow-lg shadow-amber-500/20">
                    <Activity className="w-8 h-8" />
                </div>
                <div className="flex-1">
                    <h4 className="text-amber-900 font-black uppercase tracking-widest text-xs mb-1">Weekly Summary</h4>
                    <p className="text-amber-800 font-bold text-lg leading-snug">
                        Arjun has maintained a {ln(5)}-day streak and focused for {ln(14)} hours this week. Great consistency!
                    </p>
                </div>
                <button onClick={() => speak(language === 'hi' ? `अर्जुन ने ${ln(5)} दिनों का सिलसिला बनाए रखा है और इस सप्ताह ${ln(14)} घंटे ध्यान केंद्रित किया है। बहुत बढ़िया सांतत्य!` : `Arjun has maintained a ${ln(5)} day streak and focused for ${ln(14)} hours this week. Great consistency!`)} className="p-4 rounded-2xl bg-white border border-amber-200 text-amber-600 hover:bg-amber-100 transition-all">
                    <Volume2 className="w-6 h-6" />
                </button>
            </div>
        </div>
    );
};

export default ParentOverview;
