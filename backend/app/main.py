"""
CareerPilot AI — FastAPI Application Entry Point
"""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from contextlib import asynccontextmanager
import os

from app.core.config import settings
from app.db.session import engine, Base
from app.api.routes import auth, resume, skills, career, learning, interview, market


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Create tables on startup (use Alembic in production)
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    # Create uploads directory
    os.makedirs(settings.UPLOAD_DIR, exist_ok=True)
    yield
    await engine.dispose()


app = FastAPI(
    title="CareerPilot AI API",
    description="""
# CareerPilot — AI-Powered Career Guidance Platform

Helping students and professionals bridge the gap between where they are
and where they want to be in their career journey.

## Features
- 📄 **Resume Parser** — AI-powered resume parsing and skill extraction
- 🎯 **Skill Gap Analysis** — Compare your skills against role requirements
- 🗺️ **Career Path Generator** — Personalized roadmaps to your dream role
- 📚 **Learning Paths** — Curated resources for every skill gap
- 💼 **Job Market Intelligence** — Salaries, demand, and hiring trends
- 🤖 **Interview Coach** — AI-powered mock interviews with feedback
- 💬 **AI Career Mentor** — Chat with an AI mentor anytime
    """,
    version="1.0.0",
    lifespan=lifespan,
    docs_url="/docs",
    redoc_url="/redoc",
)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_origin_regex=r"https://.*\.onrender\.com",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount static files for uploads
os.makedirs(settings.UPLOAD_DIR, exist_ok=True)
app.mount("/uploads", StaticFiles(directory=settings.UPLOAD_DIR), name="uploads")

# Include routers
app.include_router(auth.router, prefix="/api/v1")
app.include_router(resume.router, prefix="/api/v1")
app.include_router(skills.router, prefix="/api/v1")
app.include_router(career.router, prefix="/api/v1")
app.include_router(learning.router, prefix="/api/v1")
app.include_router(interview.router, prefix="/api/v1")
app.include_router(market.router, prefix="/api/v1")


@app.get("/", tags=["Health"])
async def root():
    return {
        "app": settings.APP_NAME,
        "version": "1.0.0",
        "status": "running",
        "docs": "/docs",
    }


@app.get("/health", tags=["Health"])
async def health():
    return {"status": "healthy", "environment": settings.APP_ENV}
