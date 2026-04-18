// AI Service Layer — Modular prompt-engineered agents for AdaptEd Academy 
// Supports Grok API (xAI) with fallback simulation mode

const GROK_API_KEY = import.meta.env.VITE_GROK_API_KEY || ''
const GROK_BASE_URL = 'https://api.x.ai/v1'

/**
 * Core chat completion function
 */
const chatCompletion = async (messages, model = 'grok-beta', options = {}) => {
    const key = import.meta.env.VITE_GROK_API_KEY || ''
    if (!key || key.includes('your_grok_api_key')) {
        console.warn('No valid GROK_API_KEY found, using simulation mode')
        return null
    }

    const response = await fetch(`${GROK_BASE_URL}/chat/completions`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${GROK_API_KEY}`,
        },
        body: JSON.stringify({
            model,
            messages,
            temperature: options.temperature || 0.7,
            max_tokens: options.maxTokens || 1024,
            ...options,
        }),
    })

    if (!response.ok) {
        console.error('AI API error:', response.status)
        return null
    }

    const data = await response.json()
    return data.choices?.[0]?.message?.content || null
}

/**
 * Robust JSON extraction helper for AI responses
 */
const extractJSON = (text) => {
    if (!text) return null
    try {
        return JSON.parse(text)
    } catch (e) {
        const match = text.match(/```json\s*([\s\S]*?)\s*```/) || text.match(/\{[\s\S]*\}/) || text.match(/\[[\s\S]*\]/)
        if (match) {
            try { return JSON.parse(match[0]) } catch (e2) {
                let s = text.replace(/```json\s*/gi, '').replace(/```\s*/g, '').trim()
                try { return JSON.parse(s) } catch (e3) { return null }
            }
        }
        return null
    }
}

// =============================================
// 🧠 LEARNING ENGINE (Standard)
// =============================================

export const generateLessonConfig = async (userProfile, topic) => {
    const { domain } = userProfile
    
    const aiPrompt = await chatCompletion([
        {
            role: 'system',
            content: `You are a learning assistant. Explain ${domain} concepts clearly.
            
Return a JSON with: 
{ 
  title, 
  objectives: [], 
  contentBlocks: [{ title: string, content: string, emoji: string }], 
  recommendedVideos: [{ title: string, channel: string, urlSearchQuery: string }] 
}`,
        },
        { role: 'user', content: `Teach me "${topic || domain}".` },
    ])

    let aiConfig = {}
    if (aiPrompt) {
        try { aiConfig = extractJSON(aiPrompt) || {} } catch { /* ignore */ }
    }

    return {
        difficultyLevel: 'standard',
        explanationType: 'visual',
        contentBlocks: aiConfig.contentBlocks || [
            { title: "Introduction", content: `A comprehensive overview of ${topic || domain}.` },
        ],
        recommendedVideos: aiConfig.recommendedVideos || [],
        ...aiConfig,
    }
}

// =============================================
// 📊 ATTENTION REPORT GENERATOR
// =============================================

export const generateAttentionReport = async (sessions, studentName = 'Student', courseTopic = 'Current Module') => {
    if (!sessions?.length) return null

    const avgFocus = sessions.reduce((a, s) => a + (s.focusScore || 0), 0) / sessions.length
    const dailyLogs = sessions.map(s => `Date: ${new Date(s.startTime || Date.now()).toLocaleDateString()}, Focus: ${s.focusScore}%, Time: ${s.duration}s`).join('\n')

    const prompt = `Generate a structured Weekly Attention Report for "${studentName}" on course "${courseTopic}".
Score: ${avgFocus.toFixed(0)}%
Logs: ${dailyLogs}

Output Format:
# 👁️ Weekly Attention Report
## 👤 Student Details
* Name: ${studentName}
## 📊 Overall Focus Score: ${avgFocus.toFixed(0)}%
## 📈 Daily Breakdown (Table)
## 🎯 Recommendations (3 steps)
## 👨👩👧 Parent Summary (Simple Language)
`

    try {
        const aiReport = await chatCompletion([
            { role: 'system', content: 'You are an Attention Analytics Agent.' },
            { role: 'user', content: prompt }
        ])

        if (aiReport) {
            let parentSummary = aiReport.split('Parent Summary')[1]?.split('---')[0] || "Student is progressing well."
            return {
                avgFocus: Math.round(avgFocus),
                markdown: aiReport,
                parentSummary: parentSummary.trim(),
                audioText: parentSummary.trim()
            }
        }
    } catch (error) { console.warn("AI Report Synthesis failed.") }

    return {
        avgFocus: Math.round(avgFocus),
        markdown: `# Weekly Report for ${studentName}`,
        parentSummary: "Student focus is stable.",
        audioText: "Student focus is stable."
    }
}

// =============================================
// 💼 LINKEDIN POST GENERATOR
// =============================================

export const generateLinkedInPost = async (userProfile, topicOrAchievement, tone = 'professional') => {
    const { displayName: name, domain } = userProfile
    const prompt = `Create a LinkedIn post for ${name} about learning ${topicOrAchievement} in the domain of ${domain}.`

    const result = await chatCompletion([
        { role: 'system', content: 'You are a LinkedIn strategist.' },
        { role: 'user', content: prompt },
    ])

    return result || `🚀 Just learned about ${topicOrAchievement} in ${domain}! #Learning #Career`
}

// =============================================
// 📅 DAILY SUMMARY GENERATOR
// =============================================

export const generateDailySummary = async (userProfile, stats) => {
    return `Today was a productive day! Gained ${stats.xpGained || 0} XP with ${stats.avgFocus || 0}% focus.`
}

// =============================================
// 📝 AUTO NOTES GENERATOR
// =============================================

export const generateAutoNotes = async (topic, courseContent, userProfile) => {
    const { domain } = userProfile
    const prompt = `Generate study notes for ${topic} in ${domain}.`

    const result = await chatCompletion([
        { role: 'system', content: 'You are an expert note-taker.' },
        { role: 'user', content: prompt },
    ])

    return result || `## Notes for ${topic}\n\nKey Concepts...`
}

// =============================================
// 📝 QUIZ GENERATOR (Standard)
// =============================================

export const generateQuiz = async (topic, count = 5) => {
    const prompt = `Generate ${count} MCQs for ${topic}. Return JSON array: [{id, question, options: [], correctAnswer: 0, explanation, points}]`

    const result = await chatCompletion([
        { role: 'system', content: 'You are a quiz creator. JSON only.' },
        { role: 'user', content: prompt },
    ])

    return extractJSON(result) || []
}

export default {
    analyzeTeachingStyle: async () => ({ pacing: 3, depth: 3, energy: 3 }),
    generateLessonConfig,
    generateAttentionReport,
    generateLinkedInPost,
    generateDailySummary,
    generateAutoNotes,
    generateQuiz
}
