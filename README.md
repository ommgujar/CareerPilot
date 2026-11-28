# CareerPilot — AI-Powered Career Guidance Platform

<div align="center">

![CareerPilot Banner](https://via.placeholder.com/800x200/4f46e5/ffffff?text=CareerPilot+AI)

**AI-based career guidance, skill-gap identification, and learning-to-career pathways**

*Built by Om Shrikrushna Gujar (CareerPilot Team)*

[![FastAPI](https://img.shields.io/badge/Backend-FastAPI-009688?logo=fastapi)](https://fastapi.tiangolo.com/)
[![Next.js](https://img.shields.io/badge/Frontend-Next.js_14-black?logo=next.js)](https://nextjs.org/)
[![Gemini](https://img.shields.io/badge/AI-Google_Gemini-4285F4?logo=google)](https://ai.google.dev/)
[![PostgreSQL](https://img.shields.io/badge/Database-PostgreSQL-336791?logo=postgresql)](https://postgresql.org/)

</div>

---

## 🚀 Features

| Feature | Description |
|---------|-------------|
| 📄 **Resume Parser** | AI extracts skills, experience, education from PDF/DOCX |
| 🎯 **Skill Gap Analysis** | Readiness score + prioritized gap report for any role |
| 🗺️ **Career Path Generator** | Personalized roadmaps with milestones and timelines |
| 📚 **Learning Pathways** | Curated courses, videos, and projects per skill gap |
| 💼 **Job Market Intelligence** | Salaries, demand scores, top companies & locations |
| 🎙️ **AI Interview Coach** | Mock interviews with Gemini-powered feedback |
| 💬 **AI Career Mentor** | 24/7 conversational career guidance chatbot |
| 🔐 **Auth System** | JWT authentication with register/login/profile |

---

## 🛠️ Tech Stack

### Backend
- **FastAPI** — High-performance async Python API
- **Google Gemini Pro/Flash** — Core AI for all features
- **LangChain** — AI agent orchestration
- **PostgreSQL + SQLAlchemy** — Async database ORM
- **Redis** — Session caching
- **pdfplumber + PyMuPDF** — PDF resume parsing
- **python-docx** — DOCX parsing

### Frontend
- **Next.js 14** (App Router) + TypeScript
- **Tailwind CSS** + custom design system
- **Framer Motion** — Smooth animations
- **Zustand** — Global state management
- **React Hook Form + Zod** — Form validation
- **Recharts** — Data visualizations
- **shadcn/ui** compatible components

---

## ⚡ Quick Start

### Prerequisites
- Python 3.11+
- Node.js 18+
- PostgreSQL 15+ (or Docker)
- Google Gemini API Key ([Get one free](https://aistudio.google.com/app/apikey))

---

### Option A: Docker (Recommended)

```bash
# 1. Clone and navigate
cd AiCarrer

# 2. Set your Gemini API key
cp backend/.env.example backend/.env
# Edit backend/.env and add your GOOGLE_API_KEY

# 3. Run everything
docker-compose up --build
```

Then visit: **http://localhost:3000**

---

### Option B: Manual Setup

#### Backend

```bash
cd backend

# Create virtual environment
python -m venv venv
venv\Scripts\activate          # Windows
# source venv/bin/activate    # Mac/Linux

# Install dependencies
pip install -r requirements.txt

# Configure environment
cp .env.example .env
# Edit .env — set GOOGLE_API_KEY and DATABASE_URL

# Start PostgreSQL (if not using Docker)
# docker run -d -e POSTGRES_DB=careerpilot_db -e POSTGRES_USER=careerpilot -e POSTGRES_PASSWORD=careerpilot123 -p 5432:5432 postgres:16-alpine

# Run server (creates DB tables automatically on first start)
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

API docs: **http://localhost:8000/docs**

#### Frontend

```bash
cd frontend

# Install dependencies
npm install

# Configure environment
# .env.local already has: NEXT_PUBLIC_API_URL=http://localhost:8000

# Run dev server
npm run dev
```

App: **http://localhost:3000**

---

## 📁 Project Structure

```
AiCarrer/
├── backend/
│   ├── app/
│   │   ├── api/routes/          # API endpoints
│   │   │   ├── auth.py          # Register, login, profile
│   │   │   ├── resume.py        # Upload + parsing
│   │   │   ├── skills.py        # Skill gap analysis
│   │   │   ├── career.py        # Career path generation
│   │   │   ├── learning.py      # Learning paths
│   │   │   ├── interview.py     # Mock interviews
│   │   │   └── market.py        # Job market + AI mentor
│   │   ├── core/
│   │   │   ├── config.py        # App settings
│   │   │   └── security.py      # JWT auth
│   │   ├── db/session.py        # Async DB session
│   │   ├── models/user.py       # SQLAlchemy models
│   │   ├── schemas/schemas.py   # Pydantic schemas
│   │   ├── services/
│   │   │   ├── ai/
│   │   │   │   └── gemini_service.py  # All AI functions
│   │   │   └── resume_parser.py       # Document parsing
│   │   └── main.py              # App entry point
│   ├── requirements.txt
│   ├── Dockerfile
│   └── .env.example
│
├── frontend/
│   └── src/
│       ├── app/
│       │   ├── page.tsx           # Landing page
│       │   ├── login/page.tsx     # Auth
│       │   ├── register/page.tsx  # Auth
│       │   └── dashboard/
│       │       ├── page.tsx       # Dashboard home
│       │       ├── skills/        # Skill gap analysis
│       │       ├── career/        # Career path
│       │       ├── learning/      # Learning paths
│       │       ├── interview/     # Mock interviews
│       │       ├── market/        # Job market
│       │       └── mentor/        # AI mentor chat
│       ├── components/layout/     # Sidebar, layout
│       └── lib/
│           ├── api.ts             # Axios API client
│           ├── store.ts           # Zustand auth store
│           └── utils.ts           # Helpers
│
└── docker-compose.yml
```

---

## 🔑 Environment Variables

### Backend (`backend/.env`)

| Variable | Description | Required |
|----------|-------------|----------|
| `GOOGLE_API_KEY` | Google Gemini API key | ✅ Yes |
| `SECRET_KEY` | JWT secret (change in prod) | ✅ Yes |
| `DATABASE_URL` | PostgreSQL async URL | ✅ Yes |
| `REDIS_URL` | Redis connection URL | Optional |
| `OPENAI_API_KEY` | OpenAI fallback | Optional |

### Frontend (`frontend/.env.local`)

| Variable | Description |
|----------|-------------|
| `NEXT_PUBLIC_API_URL` | Backend API URL |

---

## 📡 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/v1/auth/register` | Create account |
| POST | `/api/v1/auth/login` | Login → JWT |
| GET | `/api/v1/auth/me` | Current user |
| POST | `/api/v1/resume/upload` | Upload + parse resume |
| POST | `/api/v1/skills/gap-analysis` | Run skill gap analysis |
| POST | `/api/v1/career/generate-path` | Generate career roadmap |
| POST | `/api/v1/learning/generate` | Generate learning path |
| POST | `/api/v1/interview/start` | Start mock interview |
| POST | `/api/v1/interview/answer` | Submit + evaluate answer |
| GET | `/api/v1/market/job-market/{role}` | Job market data |
| POST | `/api/v1/market/mentor/chat` | AI mentor chat |

Full interactive docs: **http://localhost:8000/docs**

---

## 🎯 Hackathon Info

- **Team**: CareerPilot (Solo — Om Shrikrushna Gujar)
- **Category**: Education and Employability
- **Sub-Theme**: AI-based career guidance, skill-gap identification and learning-to-career pathways
- **Contact**: om.gujar24@vit.edu

---

## 📄 License

MIT License — See [LICENSE](LICENSE) for details.
