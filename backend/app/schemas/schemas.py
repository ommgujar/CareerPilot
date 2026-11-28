from pydantic import BaseModel, EmailStr, Field
from typing import Optional, List, Dict, Any
from datetime import datetime


# Auth schemas
class UserRegister(BaseModel):
    email: EmailStr
    full_name: str = Field(..., min_length=2, max_length=100)
    password: str = Field(..., min_length=8)
    current_role: Optional[str] = None
    target_role: Optional[str] = None
    experience_years: Optional[int] = 0


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class Token(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"


class UserOut(BaseModel):
    id: int
    email: str
    full_name: str
    is_active: bool
    current_role: Optional[str]
    target_role: Optional[str]
    experience_years: int
    education_level: Optional[str]
    avatar_url: Optional[str]
    created_at: datetime

    class Config:
        from_attributes = True


class UserUpdate(BaseModel):
    full_name: Optional[str] = None
    current_role: Optional[str] = None
    target_role: Optional[str] = None
    experience_years: Optional[int] = None
    education_level: Optional[str] = None


# Resume / Profile schemas
class SkillItem(BaseModel):
    name: str
    level: str  # beginner, intermediate, advanced, expert
    years: Optional[float] = None
    category: Optional[str] = None


class WorkExperience(BaseModel):
    company: str
    title: str
    start_date: Optional[str] = None
    end_date: Optional[str] = None
    is_current: bool = False
    description: Optional[str] = None
    achievements: List[str] = []


class Education(BaseModel):
    institution: str
    degree: str
    field: Optional[str] = None
    graduation_year: Optional[int] = None
    gpa: Optional[float] = None


class ParsedResume(BaseModel):
    full_name: Optional[str] = None
    email: Optional[str] = None
    phone: Optional[str] = None
    summary: Optional[str] = None
    skills: List[SkillItem] = []
    work_experience: List[WorkExperience] = []
    education: List[Education] = []
    certifications: List[str] = []
    projects: List[Dict[str, Any]] = []


# Skill Gap schemas
class SkillGapRequest(BaseModel):
    target_role: str
    user_skills: Optional[List[str]] = None  # if None, use from profile


class SkillGapItem(BaseModel):
    skill: str
    priority: str   # critical, high, medium, low
    gap_type: str   # missing, improve
    current_level: Optional[str] = None
    required_level: str
    resources_count: int = 0


class SkillGapResponse(BaseModel):
    target_role: str
    readiness_score: int
    total_skills_required: int
    skills_you_have: int
    skill_gaps: List[SkillGapItem]
    strengths: List[str]
    quick_wins: List[str]
    analysis_summary: str
    estimated_time_to_ready: str


# Career Path schemas
class CareerPathRequest(BaseModel):
    target_role: Optional[str] = None
    interests: Optional[List[str]] = None
    constraints: Optional[str] = None


class CareerMilestone(BaseModel):
    month: int
    title: str
    description: str
    skills_to_acquire: List[str]
    certifications: List[str] = []
    is_completed: bool = False


class CareerPathResponse(BaseModel):
    recommended_role: str
    timeline_months: int
    salary_range: str
    demand_level: str
    milestones: List[CareerMilestone]
    alternative_paths: List[Dict[str, Any]]
    ai_reasoning: str


# Learning Path schemas
class LearningResource(BaseModel):
    title: str
    platform: str
    url: str
    type: str         # course, video, article, book, project
    duration_hours: float
    difficulty: str   # beginner, intermediate, advanced
    is_free: bool
    rating: Optional[float] = None


class LearningPathResponse(BaseModel):
    skill: str
    resources: List[LearningResource]
    total_hours: float
    sequence: List[str]
    projects: List[str]


# Interview schemas
class InterviewRequest(BaseModel):
    target_role: str
    interview_type: str = "technical"  # technical, behavioral, hr
    num_questions: int = 5


class InterviewQuestion(BaseModel):
    id: int
    question: str
    type: str
    difficulty: str
    hints: Optional[List[str]] = None


class InterviewAnswerRequest(BaseModel):
    session_id: int
    question_id: int
    answer: str


class InterviewFeedback(BaseModel):
    score: int
    strengths: List[str]
    improvements: List[str]
    model_answer_points: List[str]
    detailed_feedback: str


# Job market schemas
class JobMarketData(BaseModel):
    role: str
    avg_salary_inr: str
    avg_salary_usd: str
    demand_level: str
    growth_rate: str
    top_hiring_companies: List[str]
    top_locations: List[str]
    trending_skills: List[str]
    job_count_estimate: str
