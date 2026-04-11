from dotenv import load_dotenv
load_dotenv()

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routers import deploy, models, upload, metrics

app = FastAPI(
    title="ML Deploy Platform",
    description="One-click ML model deployment. Upload a .pkl → live HTTPS API in under 2 minutes.",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],   # Allow all origins in dev mode
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(upload.router, prefix="/api/upload", tags=["upload"])
app.include_router(deploy.router, prefix="/api/deploy", tags=["deploy"])
app.include_router(models.router, prefix="/api/models", tags=["models"])
app.include_router(metrics.router, prefix="/api/metrics", tags=["metrics"])

@app.get("/health")
def health() -> dict:
    return {"status": "ok", "version": "1.0.0"}
