"""
AdaptEd v2 — FastAPI ML Microservice
Production-grade inference server with auth, rate limiting, and health checks.

Run (dev):  uvicorn api.main:app --reload --port 8000
Run (prod): gunicorn api.main:app -w 4 -k uvicorn.workers.UvicornWorker -b 0.0.0.0:8000
"""
import os
import time
import logging
from contextlib import asynccontextmanager
from pathlib import Path
import httpx

from fastapi import FastAPI, Request, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pydantic import BaseModel
from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.util import get_remote_address
from slowapi.errors import RateLimitExceeded

from api.routers.predict import router as predict_router
from api.schemas import HealthResponse

# ── Logging ───────────────────────────────────────────────────────────────────
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s | %(levelname)s | %(name)s | %(message)s',
)
logger = logging.getLogger('adapted.ml')

# ── Config ─────────────────────────────────────────────────────────────────────
API_KEY       = os.environ.get('ML_API_KEY', 'dev-secret-key')
# Set absolute path relative to this file's parent's parent (ml directory)
BASE_DIR      = Path(__file__).resolve().parent.parent
MODELS_DIR    = BASE_DIR / 'saved_models'
ALLOWED_HOSTS = os.environ.get('ALLOWED_ORIGINS', 'http://localhost:4000,http://localhost:5173,http://localhost:3000,http://localhost:8081,http://localhost:8080').split(',')

# ── Lifespan — warm up models on startup ─────────────────────────────────────
@asynccontextmanager
async def lifespan(app: FastAPI):
    logger.info('🚀 AdaptEd ML Service starting...')
    # Pre-load all models into cache at startup
    import pickle
    import api.routers.predict as pred_module
    for model_name in ['attention', 'performance', 'style', 'dropout']:
        path = MODELS_DIR / f'{model_name}_model.pkl'
        if path.exists():
            with open(path, 'rb') as f:
                pred_module._models_cache[model_name] = pickle.load(f)
            logger.info(f'  ✅ Loaded model: {model_name}')
        else:
            logger.warning(f'  ⚠️  Model not found: {model_name} (run training first)')
    logger.info('🟢 ML service ready')
    yield
    logger.info('🔴 ML service shutting down')

# ── Rate limiter ───────────────────────────────────────────────────────────────
limiter = Limiter(key_func=get_remote_address, default_limits=['200/minute'])

# ── App ────────────────────────────────────────────────────────────────────────
app = FastAPI(
    title='AdaptEd v2 — ML Inference API',
    description='Real-time ML predictions for adaptive learning: attention, performance, style, dropout.',
    version='2.0.0',
    docs_url='/docs',
    redoc_url='/redoc',
    lifespan=lifespan,
)

app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

# ── CORS ───────────────────────────────────────────────────────────────────────
app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_HOSTS,
    allow_credentials=True,
    allow_methods=['POST', 'GET'],
    allow_headers=['*'],
)

# ── API Key Auth ───────────────────────────────────────────────────────────────
async def verify_api_key(request: Request):
    key = request.headers.get('X-API-Key', '')
    if key != API_KEY:
        raise HTTPException(status_code=401, detail='Invalid API key')
    return key

# ── Request logging middleware ─────────────────────────────────────────────────
@app.middleware('http')
async def log_requests(request: Request, call_next):
    t0 = time.perf_counter()
    response = await call_next(request)
    ms = (time.perf_counter() - t0) * 1000
    logger.info(f'{request.method} {request.url.path} → {response.status_code} ({ms:.1f}ms)')
    return response

# ── Routers ────────────────────────────────────────────────────────────────────
app.include_router(predict_router, dependencies=[Depends(verify_api_key)])

# ── Health check ───────────────────────────────────────────────────────────────
@app.get('/health', response_model=HealthResponse, tags=['System'])
async def health():
    import api.routers.predict as pred_module
    models_loaded = {
        name: name in pred_module._models_cache
        for name in ['attention', 'performance', 'style', 'dropout']
    }
    return HealthResponse(
        status='ok' if all(models_loaded.values()) else 'degraded',
        models_loaded=models_loaded,
        version='2.0.0',
    )

class TokenRequest(BaseModel):
    code: str

@app.post("/api/linkedin/token", tags=['Social'])
async def exchange_linkedin_token(request: TokenRequest):
    """
    Exchanges a LinkedIn authorization code for an access token.
    This logic happens on the backend to keep the Client Secret safe.
    """
    import os
    from dotenv import load_dotenv
    import httpx
    load_dotenv()
    
    client_id = os.getenv("LINKEDIN_CLIENT_ID")
    client_secret = os.getenv("LINKEDIN_CLIENT_SECRET")
    redirect_uri = os.getenv("LINKEDIN_REDIRECT_URI", "http://localhost:4000/linkedin-callback")
    
    if not client_id or not client_secret:
        return {"error": "LinkedIn credentials not configured on server"}

    async with httpx.AsyncClient() as client:
        response = await client.post(
            "https://www.linkedin.com/oauth/v2/accessToken",
            data={
                "grant_type": "authorization_code",
                "code": request.code,
                "client_id": client_id,
                "client_secret": client_secret,
                "redirect_uri": redirect_uri,
            },
            headers={"Content-Type": "application/x-www-form-urlencoded"}
        )
        
        if response.status_code != 200:
            return {"error": "Failed to exchange token", "details": response.json()}
            
        return response.json()

@app.get("/api/linkedin/me", tags=['Social'])
async def get_linkedin_profile(token: str):
    """Proxy to get LinkedIn profile info securely."""
    async with httpx.AsyncClient() as client:
        response = await client.get(
            "https://api.linkedin.com/v2/userinfo",
            headers={"Authorization": f"Bearer {token}"}
        )
        return response.json()

class LinkedInPostRequest(BaseModel):
    token: str
    content: str

@app.post("/api/linkedin/post", tags=['Social'])
async def create_linkedin_post(request: LinkedInPostRequest):
    """Proxy to create a LinkedIn post securely."""
    # 1. Get member URN
    async with httpx.AsyncClient() as client:
        me_res = await client.get(
            "https://api.linkedin.com/v2/userinfo",
            headers={"Authorization": f"Bearer {request.token}"}
        )
        me_data = me_res.json()
        author = f"urn:li:person:{me_data.get('sub')}"

        # 2. Create Post
        post_res = await client.post(
            "https://api.linkedin.com/v2/ugcPosts",
            headers={
                "Authorization": f"Bearer {request.token}",
                "Content-Type": "application/json",
                "X-Restli-Protocol-Version": "2.0.0"
            },
            json={
                "author": author,
                "lifecycleState": "PUBLISHED",
                "specificContent": {
                    "com.linkedin.ugc.ShareContent": {
                        "shareCommentary": {"text": request.content},
                        "shareMediaCategory": "NONE"
                    }
                },
                "visibility": {"com.linkedin.ugc.MemberNetworkVisibility": "PUBLIC"}
            }
        )
        
        if post_res.status_code >= 400:
            return {"error": "LinkedIn API error", "details": post_res.json()}
            
        return post_res.json()

@app.get('/', include_in_schema=False)
async def root():
    return {'service': 'AdaptEd ML API', 'version': '2.0.0', 'docs': '/docs'}
