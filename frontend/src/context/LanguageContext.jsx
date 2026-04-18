import { createContext, useContext, useState, useEffect } from 'react';

const LanguageContext = createContext();

export const useLanguage = () => useContext(LanguageContext);

const DIGIT_MAP = {
    hi: ['०', '१', '२', '३', '४', '५', '६', '७', '८', '९'],
    mr: ['०', '१', '२', '३', '४', '५', '६', '७', '८', '९'],
};

export const translations = {
    en: {
        dashboard: "Overview",
        courses: "My Courses",
        adaptive_learning: "Direct Learning",
        adapterquiz: "Adapter Quiz",
        learning_path: "Curriculum",
        achievements: "Achievements",
        focus_analytics: "Focus Analytics",
        notes: "Study Notes",
        linkedin_agent: "LinkedIn Agent",
        community: "Mentor Network",
        settings: "Settings",
        logout: "Logout",
        parent_overview: "Parent Overview",
        alerts: "Security Alerts",
        search: "Search intelligence...",
        parent_agent_title: "Parent Intelligence Agent",
        parent_agent_subtitle: "Meaningful insights about your child's journey",
        connect_child: "Connect to your Child",
        study_focus: "Study Focus",
        study_time: "Study Time",
        quiz_score: "Quiz Score",
        sessions: "Sessions",
        doing_well: "Doing Well",
        needs_attention: "Needs Attention",
        critical_issue: "Critical Issue",
        audio_prompt: "Click the voice button to hear the report in your language.",
        ask_ai: "Ask AI Agent",
        listening: "Listening...",
        streak: "Day Streak",
        total_xp: "Total XP",
        cognitive_health: "Weekly Cognitive Health",
        focus_pattern: "Focus Pattern",
        intelligence_signal: "Intelligence Signal",
        history: "History",
        behavioral_insight: "Behavioral Insight",
        distraction_pattern: "Your child gets distracted after exactly 20 minutes.",
        distraction_explanation: "AI pattern recognition has detected that Arjun loses focus during long videos. We recommend 5-minute study breaks at the 20-minute mark.",
        hear_explanation: "Hear Explanation",
        set_reminders: "Set Break Reminders",
        talk_mentor: "Talk to Learning Mentor",
        welcome_back: "Welcome back",
        student_dashboard: "Student Dashboard",
        learning_overview: "Here is an overview of your learning progression and unit performance.",
        current_streak: "Current Streak",
        learning_rank: "Learning Rank",
        xp_progression: "XP Progression",
        mastery_index: "Mastery Index",
        cognitive_focus: "Cognitive Focus",
        total_reputation: "Total Reputation",
        analytical_score: "Analytical Score",
        cognitive_pulse: "Cognitive Pulse",
        active_modules: "Active Modules",
        next_best_action: "Next Best Action",
        subject_mastery: "Subject Mastery",
        quick_actions: "Quick Actions",
        level: "Level",
        mood: "Overall Mood",
        productive: "Productive",
        hi_response: "Your child is doing well, but needs to focus more on Math units.",
        en_response: "Your child is doing well overall, but needs to focus more on Math units.",
        student: "Student"
    },
    hi: {
        dashboard: "सिंहावलोकन",
        courses: "मेरे पाठ्यक्रम",
        adaptive_learning: "शिक्षा",
        adapterquiz: "एडाप्टर क्विज़",
        learning_path: "सीखने का रास्ता",
        achievements: "उपलब्धियां",
        focus_analytics: "फोकस विश्लेषण",
        notes: "स्टडी नोट्स",
        linkedin_agent: "लिंक्डइन एजेंट",
        community: "मेंटोर नेटवर्क",
        settings: "सेटिंग्स",
        logout: "लॉगआउट",
        parent_overview: "अभिभावक अवलोकन",
        alerts: "सुरक्षा अलर्ट",
        search: "खोजें...",
        parent_agent_title: "अभिभावक इंटेलिजेंट एजेंट",
        parent_agent_subtitle: "आपके बच्चे की पढ़ाई की जानकारी",
        connect_child: "बच्चे से जुड़ें",
        study_focus: "पढ़ाई पर ध्यान",
        study_time: "पढ़ाई का समय",
        quiz_score: "क्विज़ स्कोर",
        sessions: "सत्र",
        doing_well: "सब ठीक है",
        needs_attention: "ध्यान दें",
        critical_issue: "गंभीर समस्या",
        audio_prompt: "अपनी भाषा में रिपोर्ट सुनने के लिए आवाज़ बटन पर क्लिक करें।",
        ask_ai: "एआई से पूछें",
        listening: "सुन रहे हैं...",
        streak: "दिनों का सिलसिला",
        total_xp: "कुल अंक",
        cognitive_health: "साप्ताहिक स्वास्थ्य",
        focus_pattern: "फोकस पैटर्न",
        intelligence_signal: "इंटेलिजेंस सिग्नल",
        history: "इतिहास",
        behavioral_insight: "व्यवहार अंतर्दृष्टि",
        distraction_pattern: "आपका बच्चा ठीक २० मिनट के बाद विचलित हो जाता है।",
        distraction_explanation: "एआई पैटर्न मान्यता ने पाया है कि अर्जुन लंबे वीडियो के दौरान ध्यान खो देता है। हम २० मिनट पर ५ मिनट के ब्रेक की सलाह देते।",
        hear_explanation: "स्पष्टीकरण सुनें",
        set_reminders: "रिमाइंडर सेट करें",
        talk_mentor: "मेंटोर से बात करें",
        welcome_back: "स्वागत है",
        student_dashboard: "छात्र डैशबोर्ड",
        learning_overview: "यहाँ आपकी सीखने की प्रगति और यूनिट प्रदर्शन का विवरण है।",
        current_streak: "वर्तमान सिलसिला",
        learning_rank: "सीखने की रैंक",
        xp_progression: "XP प्रगति",
        mastery_index: "मास्टरी इंडेक्स",
        cognitive_focus: "संज्ञानात्मक फोकस",
        total_reputation: "कुल प्रतिष्ठा",
        analytical_score: "विश्लेषणात्मक स्कोर",
        cognitive_pulse: "संज्ञानात्मक पल्स",
        active_modules: "सक्रिय मॉड्यूल",
        next_best_action: "अगला कदम",
        subject_mastery: "विषय मास्टरी",
        quick_actions: "त्वरित कार्रवाई",
        level: "स्तर",
        mood: "कुल मनोदशा",
        productive: "उत्पादक",
        hi_response: "आपका बच्चा अच्छा कर रहा है, लेकिन उसे गणित में थोड़ा और ध्यान देने की जरूरत है।",
        student: "छात्र"
    },
    mr: {
        dashboard: "आढावा",
        courses: "माझे कोर्सेस",
        adaptive_learning: "शिक्षण",
        adapterquiz: "अडॅप्टर क्विझ",
        learning_path: "शिक्षण मार्ग",
        achievements: "यश",
        focus_analytics: "फोकस विश्लेषण",
        notes: "अभ्यास नोट्स",
        linkedin_agent: "लिंक्डइन एजंट",
        community: "मेंटर नेटवर्क",
        settings: "सेटिंग्स",
        logout: "लॉगआउट",
        parent_overview: "पालक आढावा",
        alerts: "सुरक्षा अलर्ट",
        search: "शोधा...",
        parent_agent_title: "पालक इंटेलिजेंट एजंट",
        parent_agent_subtitle: "तुमच्या पाल्याच्या प्रगतीचा अहवाल",
        connect_child: "पाल्याशी जोडा",
        study_focus: "अभ्यासातील एकाग्रता",
        study_time: "अभ्यासाचा वेळ",
        quiz_score: "चाचणी गुण",
        sessions: "सत्र",
        doing_well: "छान प्रगती",
        needs_attention: "लक्ष देण्याची गरज",
        critical_issue: "गंभीर समस्या",
        audio_prompt: "तुमच्या भाषेत अहवाल ऐकण्यासाठी आवाज बटणावर क्लिक करा.",
        ask_ai: "AI ला विचारा",
        listening: "ऐकत आहे...",
        streak: "अभ्यासाचा ओघ",
        total_xp: "एकूण गुण",
        cognitive_health: "साप्ताहिक प्रगती",
        focus_pattern: "एकाग्रता पॅटर्न",
        intelligence_signal: "इंटेलिजेंस सिग्नल",
        history: "इतिहास",
        behavioral_insight: "वर्तणूक अंतर्दृष्टि",
        distraction_pattern: "तुमचा मुलगा नेमक्या २० मिनिटांनंतर विचलित होतो.",
        distraction_explanation: "AI ने ओळखले आहे की अर्जुन लांब व्हिडिओ दरम्यान लक्ष गमावतो. आम्ही २० मिनिटांनंतर ५ मिनिटांच्या विश्रांतीची शिफारस करतो.",
        hear_explanation: "स्पष्टीकरण ऐका",
        set_reminders: "रिमाइंडर सेट करा",
        talk_mentor: "मेंटरशी बोला",
        welcome_back: "स्वागत आहे",
        student_dashboard: "विद्यार्थी डॅशबोर्ड",
        learning_overview: "तुमच्या शिकण्याच्या प्रगतीचा आणि युनिट कामगिरीचा हा आढावा आहे.",
        current_streak: "सध्याचा ओघ",
        learning_rank: "शिकण्याचे रँक",
        xp_progression: "XP प्रगती",
        mastery_index: "मास्टरी इंडेक्स",
        cognitive_focus: "एकाग्रता",
        total_reputation: "एकूण प्रतिष्ठा",
        analytical_score: "विश्लेषणात्मक गुण",
        cognitive_pulse: "एकाग्रता पल्स",
        active_modules: "सक्रिय कोर्सेस",
        next_best_action: "पुढील उत्तम पाऊल",
        subject_mastery: "विषय मास्टरी",
        quick_actions: "त्वरित कृती",
        level: "स्तर",
        mood: "एकूण मूड",
        productive: "प्रगतीशील",
        student: "विद्यार्थी"
    }
};

export const LanguageProvider = ({ children }) => {
    const [language, setLanguage] = useState(localStorage.getItem('app_language') || 'en');

    useEffect(() => {
        localStorage.setItem('app_language', language);
    }, [language]);

    const translateDigit = (num) => {
        if (language === 'en') return num;
        const mapping = DIGIT_MAP[language];
        if (!mapping) return num;
        return String(num).split('').map(char => {
            const digit = parseInt(char);
            return isNaN(digit) ? char : mapping[digit];
        }).join('');
    };

    const t = translations[language];

    const speak = (text) => {
        if (!window.speechSynthesis) return;
        window.speechSynthesis.cancel();
        
        const utterance = new SpeechSynthesisUtterance(text);
        const voices = window.speechSynthesis.getVoices();
        
        // Strategy: Try exact language match, then partial match, then default
        let selectedVoice = null;
        if (language === 'hi') {
            selectedVoice = voices.find(v => v.lang === 'hi-IN') || voices.find(v => v.lang.includes('hi'));
        } else if (language === 'mr') {
            selectedVoice = voices.find(v => v.lang === 'mr-IN') || voices.find(v => v.lang.includes('mr'));
        }
        
        if (selectedVoice) {
            utterance.voice = selectedVoice;
        } else if (language !== 'en') {
            // Fallback for non-english if no specific voice found
            selectedVoice = voices.find(v => v.lang.includes(language));
            if (selectedVoice) utterance.voice = selectedVoice;
        }

        utterance.rate = 0.9;
        utterance.pitch = 1.0;
        window.speechSynthesis.speak(utterance);
    };

    // Ensure voices are loaded (Chrome/Safari requirement)
    useEffect(() => {
        const loadVoices = () => window.speechSynthesis.getVoices();
        loadVoices();
        if (window.speechSynthesis.onvoiceschanged !== undefined) {
            window.speechSynthesis.onvoiceschanged = loadVoices;
        }
    }, []);

    return (
        <LanguageContext.Provider value={{ language, setLanguage, t, ln: translateDigit, speak }}>
            {children}
        </LanguageContext.Provider>
    );
};
