"""
AI Service — High-speed Gemini-powered intelligence layer for CareerPilot Platform
Uses gemini-3.5-flash-lite (primary, ~1-2s) with automatic fallback, persistent
HTTPS keep-alive connections, and in-memory TTL caching for instant responses.
"""
import asyncio
import base64
import http.client
import json
import re
import threading
import time
from typing import Optional

from app.core.config import settings

GEMINI_HOST = "generativelanguage.googleapis.com"
GEMINI_MODELS = [
    ("gemini-3.5-flash-lite", False),   # Fastest (~1-2s), no thinkingConfig
    ("gemini-3.5-flash", True),         # Fallback with thinkingBudget=0
    ("gemini-3-flash-preview", False),  # Secondary fallback
    ("gemini-3.8-flash", False),        # Tertiary fallback
]

# Simple in-memory TTL cache for repeat market/learning queries
_CACHE: dict[str, tuple[float, object]] = {}
_CACHE_TTL_SECONDS = 3600

# Thread-local keep-alive HTTPS connection to reuse TLS sessions
_thread_local = threading.local()


def _get_conn() -> http.client.HTTPSConnection:
    conn = getattr(_thread_local, "conn", None)
    if conn is None:
        conn = http.client.HTTPSConnection(GEMINI_HOST, timeout=30)
        _thread_local.conn = conn
    return conn


def _reset_conn() -> None:
    conn = getattr(_thread_local, "conn", None)
    if conn is not None:
        try:
            conn.close()
        except Exception:
            pass
        _thread_local.conn = None


def clean_json(text: str) -> str:
    """Strip markdown code fences from AI output."""
    text = re.sub(r"```(?:json)?\s*", "", text)
    text = re.sub(r"```\s*$", "", text)
    return text.strip()


def _post_generate_content(
    parts: list[dict],
    json_mode: bool = True,
) -> str:
    """Fast REST call to Gemini with persistent HTTPS keep-alive and model fallback."""
    api_key = settings.GOOGLE_API_KEY
    if not api_key:
        raise RuntimeError("GOOGLE_API_KEY is not configured in backend/.env")

    base_config: dict = {
        "temperature": 0.6,
        "topP": 0.9,
        "maxOutputTokens": 2048,
    }
    if json_mode:
        base_config["responseMimeType"] = "application/json"

    headers = {
        "Content-Type": "application/json",
        "Connection": "keep-alive",
    }

    last_error: Optional[Exception] = None
    for model_name, use_thinking_budget in GEMINI_MODELS:
        gen_config = dict(base_config)
        if use_thinking_budget:
            gen_config["thinkingConfig"] = {"thinkingBudget": 0}

        body = json.dumps({
            "contents": [{"parts": parts}],
            "generationConfig": gen_config,
        }).encode("utf-8")

        path = f"/v1beta/models/{model_name}:generateContent?key={api_key}"

        for attempt in range(2):
            try:
                conn = _get_conn()
                conn.request("POST", path, body=body, headers=headers)
                resp = conn.getresponse()
                raw_resp = resp.read().decode("utf-8", errors="ignore")

                if resp.status == 200:
                    data = json.loads(raw_resp)
                    candidates = data.get("candidates", [])
                    if not candidates:
                        raise RuntimeError(f"No candidates returned by {model_name}: {data}")
                    text_parts = candidates[0].get("content", {}).get("parts", [])
                    return "".join(p.get("text", "") for p in text_parts)

                last_error = RuntimeError(f"{resp.status} from {model_name}: {raw_resp}")
                if resp.status in (400, 404, 429, 500, 502, 503, 504):
                    break  # try next model
                raise last_error
            except (http.client.HTTPException, OSError, TimeoutError) as e:
                _reset_conn()
                last_error = e
                if attempt == 0:
                    continue  # retry once on dropped keep-alive socket
                break
            except Exception as e:
                last_error = e
                break

    raise RuntimeError(f"All Gemini models failed. Last error: {last_error}")


async def generate_text(
    prompt: str,
    json_mode: bool = True,
    inline_file: Optional[tuple[bytes, str]] = None,
) -> str:
    """Async wrapper around Gemini REST call."""
    parts: list[dict] = [{"text": prompt}]
    if inline_file is not None:
        raw_bytes, mime_type = inline_file
        parts.append({
            "inlineData": {
                "mimeType": mime_type,
                "data": base64.b64encode(raw_bytes).decode("ascii"),
            }
        })
    return await asyncio.to_thread(_post_generate_content, parts, json_mode)


async def parse_resume_with_ai(
    resume_text: str = "",
    file_bytes: Optional[bytes] = None,
    mime_type: Optional[str] = None,
) -> dict:
    """Use Gemini to parse raw resume text or PDF bytes into structured JSON."""
    prompt = """Extract structured resume info as JSON with keys:
full_name (str|null), email (str|null), phone (str|null), summary (str|null),
skills ([{name, level: beginner|intermediate|advanced|expert, years: null, category: technical|soft|domain}]),
work_experience ([{company, title, start_date, end_date, is_current, description, achievements: []}]),
education ([{institution, degree, field, graduation_year, gpa}]),
certifications ([str]),
projects ([{name, description, technologies: []}]).
Return ONLY valid JSON."""
    if resume_text:
        prompt += f"\n\nRESUME:\n{resume_text}"

    inline = (file_bytes, mime_type) if (file_bytes and mime_type) else None
    raw = await generate_text(prompt, json_mode=True, inline_file=inline)
    return json.loads(clean_json(raw))


async def analyze_skill_gap(
    target_role: str,
    user_skills: list[str],
    experience_years: int = 0,
) -> dict:
    """Analyze skill gaps between user's current skills and target role requirements."""
    skills_str = ", ".join(user_skills) if user_skills else "none provided"

    prompt = f"""Analyze skill gap for target role: {target_role} ({experience_years} yrs exp).
Current skills: {skills_str}.
Return ONLY valid JSON:
{{
  "readiness_score": 0-100,
  "total_skills_required": int,
  "skills_you_have": int,
  "required_skills": ["list of key skills for {target_role}"],
  "skill_gaps": [
    {{"skill": "name", "priority": "critical|high|medium|low", "gap_type": "missing|improve", "current_level": "none|beginner|intermediate|advanced", "required_level": "beginner|intermediate|advanced|expert", "resources_count": 4}}
  ],
  "strengths": ["matching skills"],
  "quick_wins": ["skills learnable in < 2 weeks"],
  "analysis_summary": "2-sentence assessment",
  "estimated_time_to_ready": "e.g. 3-6 months"
}}"""
    raw = await generate_text(prompt, json_mode=True)
    return json.loads(clean_json(raw))


async def generate_career_path(
    target_role: Optional[str],
    current_skills: list[str],
    experience_years: int = 0,
    interests: Optional[list[str]] = None,
) -> dict:
    """Generate a personalized career roadmap."""
    interests_str = ", ".join(interests) if interests else "not specified"
    skills_str = ", ".join(current_skills[:20]) if current_skills else "none"

    prompt = f"""Create an actionable career roadmap.
Target role: {target_role or "suggest best role"} | Skills: {skills_str} | Exp: {experience_years} yrs | Interests: {interests_str}.
Return ONLY valid JSON:
{{
  "recommended_role": "role title",
  "timeline_months": int,
  "salary_range": "e.g. ₹12-20 LPA | $60k-$90k",
  "demand_level": "Very High|High|Medium|Low",
  "milestones": [
    {{"month": int, "title": "str", "description": "str", "skills_to_acquire": ["str"], "certifications": ["str"], "is_completed": false}}
  ],
  "alternative_paths": [
    {{"role": "str", "timeline_months": int, "salary_range": "str", "reason": "str"}}
  ],
  "ai_reasoning": "2 concise paragraphs explaining the strategy"
}}
Include 5-6 milestones."""
    raw = await generate_text(prompt, json_mode=True)
    return json.loads(clean_json(raw))


async def generate_learning_path(skill: str, current_level: str = "beginner") -> dict:
    """Curate a learning path for a specific skill (cached 1h)."""
    cache_key = f"learn:{skill.lower().strip()}:{current_level.lower().strip()}"
    cached = _CACHE.get(cache_key)
    if cached and (time.time() - cached[0]) < _CACHE_TTL_SECONDS:
        return cached[1]  # type: ignore

    prompt = f"""Create a learning path for "{skill}" (level: {current_level}).
Return ONLY valid JSON:
{{
  "skill": "{skill}",
  "total_hours": number,
  "sequence": ["Step 1: ...", "Step 2: ...", "Step 3: ..."],
  "resources": [
    {{"title": "str", "platform": "Coursera|Udemy|YouTube|freeCodeCamp|Docs", "url": "https://...", "type": "course|video|article|book|project", "duration_hours": number, "difficulty": "beginner|intermediate|advanced", "is_free": true, "rating": 4.7}}
  ],
  "projects": ["Project 1", "Project 2", "Project 3"]
}}
Include 6 resources (mix of free and paid)."""
    raw = await generate_text(prompt, json_mode=True)
    result = json.loads(clean_json(raw))
    _CACHE[cache_key] = (time.time(), result)
    return result


async def generate_interview_questions(target_role: str, interview_type: str, num_questions: int = 5) -> list[dict]:
    """Generate interview questions for a specific role and type."""
    prompt = f"""Generate {num_questions} {interview_type} interview questions for "{target_role}".
Return ONLY valid JSON array:
[
  {{"id": 1, "question": "str", "type": "{interview_type}", "difficulty": "easy|medium|hard", "hints": ["str"], "expected_keywords": ["str"], "ideal_answer_points": ["str"]}}
]"""
    raw = await generate_text(prompt, json_mode=True)
    return json.loads(clean_json(raw))


async def evaluate_interview_answer(
    question: str,
    answer: str,
    role: str,
    ideal_points: list[str],
) -> dict:
    """Evaluate a candidate's interview answer and provide detailed feedback."""
    prompt = f"""Evaluate candidate answer for {role}.
Question: {question}
Answer: {answer}
Ideal points: {', '.join(ideal_points)}
Return ONLY valid JSON:
{{
  "score": 0-100,
  "strengths": ["str"],
  "improvements": ["str"],
  "model_answer_points": ["str"],
  "detailed_feedback": "2-3 concise sentences"
}}"""
    raw = await generate_text(prompt, json_mode=True)
    return json.loads(clean_json(raw))


async def get_job_market_data(role: str) -> dict:
    """Get job market intelligence for a role (cached 1h)."""
    cache_key = f"market:{role.lower().strip()}"
    cached = _CACHE.get(cache_key)
    if cached and (time.time() - cached[0]) < _CACHE_TTL_SECONDS:
        return cached[1]  # type: ignore

    prompt = f"""Provide job market intelligence for "{role}".
Return ONLY valid JSON:
{{
  "role": "{role}",
  "avg_salary_inr": "e.g. ₹8-25 LPA",
  "avg_salary_usd": "e.g. $70k-$140k",
  "demand_level": "Very High|High|Medium|Low",
  "growth_rate": "e.g. +28% YoY",
  "top_hiring_companies": ["5 companies"],
  "top_locations": ["3 cities"],
  "trending_skills": ["5 skills"],
  "job_count_estimate": "e.g. 50,000+ openings globally",
  "market_insights": "2 concise sentences"
}}"""
    raw = await generate_text(prompt, json_mode=True)
    result = json.loads(clean_json(raw))
    _CACHE[cache_key] = (time.time(), result)
    return result


async def get_ai_mentor_response(
    user_message: str,
    context: dict,
) -> str:
    """AI career mentor chat — answers career questions in context."""
    ctx_str = json.dumps(context) if context else "{}"
    prompt = f"""You are an empathetic AI career mentor for CareerPilot.
User context: {ctx_str}
Question: {user_message}
Give concise, actionable advice in 3-5 sentences."""
    return await generate_text(prompt, json_mode=False)
