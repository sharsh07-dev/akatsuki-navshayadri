/**
 * LinkedIn Service Layer (REAL API)
 * Handles LinkedIn OAuth 2.0 and Actual Post API calls
 */

const ML_API_URL = import.meta.env.VITE_ML_API_URL || 'http://localhost:8000';

/**
 * Exchanges auth code for access token via our backend proxy
 */
export const exchangeCodeForToken = async (code) => {
    try {
        const response = await fetch(`${ML_API_URL}/api/linkedin/token`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ code })
        });
        const data = await response.json();
        if (data.error) throw new Error(data.details?.error_description || data.error);
        return data; // { access_token, expires_in }
    } catch (error) {
        console.error('LinkedIn Token Exchange Error:', error);
        throw error;
    }
};

/**
 * Posts actual content to LinkedIn via our backend proxy
 * This avoids CORS errors from the browser
 */
export const postToLinkedIn = async (content, accessToken) => {
    try {
        const response = await fetch(`${ML_API_URL}/api/linkedin/post`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
                token: accessToken,
                content: content
            })
        });

        const data = await response.json();
        if (data.error || !response.ok) {
            throw new Error(data.details?.message || data.error || 'Failed to post to LinkedIn');
        }

        return {
            success: true,
            id: data.id,
            url: `https://www.linkedin.com/feed/update/${data.id}`
        };
    } catch (error) {
        console.error('LinkedIn Post Proxy Error:', error);
        throw error;
    }
};

export const getLinkedInAuthUrl = () => {
    const clientId = import.meta.env.VITE_LINKEDIN_CLIENT_ID;
    if (!clientId) return null;
    
    const redirectUri = encodeURIComponent(window.location.origin + '/linkedin-callback');
    const scope = encodeURIComponent('openid profile email w_member_social');
    const state = Math.random().toString(36).substring(7);
    
    return `https://www.linkedin.com/oauth/v2/authorization?response_type=code&client_id=${clientId}&redirect_uri=${redirectUri}&scope=${scope}&state=${state}`;
};

export default {
    exchangeCodeForToken,
    postToLinkedIn,
    getLinkedInAuthUrl
};
