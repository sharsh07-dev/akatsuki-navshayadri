#!/usr/bin/env python3
"""
LinkedIn Backend Proxy — AdaptEd
Single-file FastAPI server that handles LinkedIn OAuth token exchange
and post creation. Keeps CLIENT_SECRET off the browser.

Run: python linkedin_backend.py
     (or: uvicorn linkedin_backend:app --port 4000 --reload)
"""

import os
import httpx
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

# ── Credentials ───────────────────────────────────────────────────────────────
LINKEDIN_CLIENT_ID     = os.getenv("LINKEDIN_CLIENT_ID",     "86i4grg0yi9rju")
LINKEDIN_CLIENT_SECRET = os.getenv("LINKEDIN_CLIENT_SECRET", "")

app = FastAPI(title="AdaptEd LinkedIn Proxy", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],   # Allow all origins in dev
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Models ────────────────────────────────────────────────────────────────────
class TokenRequest(BaseModel):
    code: str
    redirect_uri: str

class PostRequest(BaseModel):
    token: str
    content: str

class SMSRequest(BaseModel):
    numbers: str
    message: str
    language: str = "english"

# ── Routes ────────────────────────────────────────────────────────────────────

@app.get("/")
def root():
    return {"service": "AdaptEd LinkedIn Proxy", "status": "running"}

@app.post("/api/linkedin/token")
async def exchange_token(body: TokenRequest):
    """Exchange auth code for access token — keeps client_secret server-side."""
    async with httpx.AsyncClient() as client:
        resp = await client.post(
            "https://www.linkedin.com/oauth/v2/accessToken",
            data={
                "grant_type":    "authorization_code",
                "code":          body.code,
                "client_id":     LINKEDIN_CLIENT_ID,
                "client_secret": LINKEDIN_CLIENT_SECRET,
                "redirect_uri":  body.redirect_uri,
            },
            headers={"Content-Type": "application/x-www-form-urlencoded"},
        )
    data = resp.json()
    if resp.status_code != 200 or "error" in data:
        raise HTTPException(
            status_code=400,
            detail={"error": data.get("error"), "details": data}
        )
    return data  # { access_token, expires_in, ... }


@app.get("/api/linkedin/me")
async def get_profile(token: str):
    """Proxy to get LinkedIn member info."""
    async with httpx.AsyncClient() as client:
        resp = await client.get(
            "https://api.linkedin.com/v2/userinfo",
            headers={"Authorization": f"Bearer {token}"},
        )
    return resp.json()


@app.post("/api/linkedin/post")
async def create_post(body: PostRequest):
    """Proxy to create a UGC post on LinkedIn."""
    async with httpx.AsyncClient() as client:
        # 1 — Get member URN
        me_resp = await client.get(
            "https://api.linkedin.com/v2/userinfo",
            headers={"Authorization": f"Bearer {body.token}"},
        )
        me = me_resp.json()
        if "sub" not in me:
            raise HTTPException(status_code=401, detail={"error": "Invalid or expired token"})

        author = f"urn:li:person:{me['sub']}"

        # 2 — Create the post
        post_resp = await client.post(
            "https://api.linkedin.com/v2/ugcPosts",
            headers={
                "Authorization": f"Bearer {body.token}",
                "Content-Type":  "application/json",
                "X-Restli-Protocol-Version": "2.0.0",
            },
            json={
                "author": author,
                "lifecycleState": "PUBLISHED",
                "specificContent": {
                    "com.linkedin.ugc.ShareContent": {
                        "shareCommentary":    {"text": body.content},
                        "shareMediaCategory": "NONE",
                    }
                },
                "visibility": {
                    "com.linkedin.ugc.MemberNetworkVisibility": "PUBLIC"
                },
            },
        )

    result = post_resp.json()
    if post_resp.status_code >= 400:
        raise HTTPException(
            status_code=post_resp.status_code,
            detail={"error": "LinkedIn API error", "details": result}
        )
    return result

@app.post("/api/sms")
async def send_sms(body: SMSRequest):
    """Proxy to send SMS via Fast2SMS."""
    async with httpx.AsyncClient() as client:
        resp = await client.post(
            "https://www.fast2sms.com/dev/bulkV2",
            headers={
                "authorization": os.getenv("FAST2SMS_AUTH_KEY", ""),
                "Content-Type": "application/x-www-form-urlencoded"
            },
            data={
                "route": "q",
                "message": body.message,
                "flash": 0,
                "numbers": body.numbers,
                "language": body.language
            }
        )
    
    try:
        data = resp.json()
    except Exception:
        data = {"text": resp.text}

    if resp.status_code >= 400 or (isinstance(data, dict) and data.get("return") is False):
        raise HTTPException(
            status_code=400,
            detail={"error": "Fast2SMS error", "details": data}
        )
    return data


# ── Run directly ──────────────────────────────────────────────────────────────
if __name__ == "__main__":
    import uvicorn
    print("🚀 LinkedIn Backend running on http://localhost:4000")
    print("   Client ID:", LINKEDIN_CLIENT_ID)
    uvicorn.run("linkedin_backend:app", host="0.0.0.0", port=4000, reload=True)
