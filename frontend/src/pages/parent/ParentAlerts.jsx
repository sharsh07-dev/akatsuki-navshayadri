import { ShieldAlert, Zap, AlertTriangle, Clock, Volume2, Mic, Pause } from 'lucide-react';
import { useState } from 'react';
import { useLanguage } from '../../context/LanguageContext';

const ParentAlerts = () => {
    const { t, ln, language, setLanguage } = useLanguage();
    const [isListening, setIsListening] = useState(false);

    const ALERTS = [
        { id: 1, msg: language === 'hi' ? `आज ध्यान ${ln(40)}% से नीचे गिर गया।` : 'Focus dropped below 40% today. Please check if Arjun is distracted.', severity: 'poor', time: `${ln(2)}h ago`, icon: ShieldAlert, category: 'Academic' },
        { id: 2, msg: language === 'hi' ? `बहुत बढ़िया! अर्जुन ने ${ln(92)}% के साथ कोर्स पूरा किया।` : 'Excellent! Arjun completed the unit with 92% score.', severity: 'good', time: `${ln(1)}d ago`, icon: Zap, category: 'Achievement' },
        { id: 3, msg: language === 'hi' ? `${ln(2)} दिनों से कोई पढ़ाई नहीं।` : 'No study activity for 2 days. The streak is at risk.', severity: 'average', time: `${ln(2)}d ago`, icon: AlertTriangle, category: 'Attendance' },
    ];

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
                        <h1 className="text-3xl font-black text-text-primary uppercase tracking-tight leading-none mb-1">{t.alerts}</h1>
                        <p className="text-text-secondary font-bold text-sm uppercase tracking-wider opacity-60">Intelligence Signals & Notifications</p>
                    </div>
                </div>
                <button onClick={() => setIsListening(!isListening)} className="flex items-center gap-3 bg-[#FF8A5B] text-white px-8 py-4 rounded-2xl font-black text-sm uppercase tracking-widest shadow-lg shadow-[#FF8A5B]/30 hover:bg-[#FF9E75] transition-all group">
                    {isListening ? <Pause className="w-5 h-5 fill-current" /> : <Mic className="w-5 h-5" />}
                    {isListening ? t.listening : t.ask_ai}
                </button>
            </div>

            {/* Alerts List */}
            <div className="bg-white border rounded-[40px] p-10 shadow-soft space-y-8">
                <div className="flex items-center justify-between mb-4">
                    <h3 className="text-2xl font-black uppercase tracking-tight text-text-primary">Recent Intelligence</h3>
                    <button className="text-[10px] font-black text-[#FF8A5B] uppercase tracking-widest border-b-2 border-[#FF8A5B]">Clear All</button>
                </div>

                <div className="grid gap-6">
                    {ALERTS.map(alert => {
                        const Icon = alert.icon;
                        return (
                            <div key={alert.id} className="relative group p-8 rounded-[32px] border bg-black/[0.01] hover:bg-white transition-all hover:shadow-lg border-transparent hover:border-black/[0.05] flex flex-col md:flex-row items-start md:items-center gap-8">
                                <div className={`w-16 h-16 rounded-2xl flex items-center justify-center flex-shrink-0 shadow-md ${alert.severity === 'poor' ? 'bg-red-500 text-white shadow-red-500/20' : alert.severity === 'average' ? 'bg-amber-500 text-white shadow-amber-500/20' : 'bg-[#22C55E] text-white shadow-green-500/20'}`}>
                                    <Icon className="w-8 h-8" />
                                </div>
                                <div className="flex-1">
                                    <div className="flex items-center gap-3 mb-2">
                                        <span className={`text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-lg ${alert.severity === 'poor' ? 'bg-red-50 text-red-600' : alert.severity === 'average' ? 'bg-amber-50 text-amber-600' : 'bg-green-50 text-green-600'}`}>
                                            {alert.category}
                                        </span>
                                        <div className="flex items-center gap-1.5 text-text-muted">
                                            <Clock className="w-3 h-3" />
                                            <span className="text-[10px] font-bold uppercase">{alert.time}</span>
                                        </div>
                                    </div>
                                    <p className="text-xl font-bold tracking-tight text-text-primary max-w-4xl">{alert.msg}</p>
                                </div>
                                <button className="p-4 rounded-2xl bg-[#F5F5F7] text-text-muted hover:bg-[#FF8A5B] hover:text-white transition-all shadow-sm">
                                    <Volume2 className="w-6 h-6" />
                                </button>
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* Smart Summary Footer */}
            <div className="bg-black text-white p-10 rounded-[40px] flex flex-col md:flex-row items-center justify-between gap-8 shadow-2xl relative overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-[#FF8A5B]/20 blur-[100px] -mr-32 -mt-32" />
                <div className="relative z-10">
                    <h3 className="text-xs font-black uppercase tracking-[0.3em] text-[#FF8A5B] mb-3">System Health</h3>
                    <p className="text-2xl font-black uppercase tracking-tight">All systems operational</p>
                    <p className="text-sm font-medium text-white/50 mt-1 uppercase tracking-widest">Next intelligence check in {ln(14)}m</p>
                </div>
                <button className="bg-white text-black px-12 py-5 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-[#FF8A5B] hover:text-white transition-all relative z-10 shadow-xl active:scale-95">
                    View Network Status
                </button>
            </div>
        </div>
    );
};

export default ParentAlerts;
