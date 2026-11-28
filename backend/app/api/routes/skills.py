"""
Skill gap analysis routes
"""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.db.session import get_db
from app.models.user import User, UserProfile, SkillAssessment
from app.core.security import get_current_user
from app.schemas.schemas import SkillGapRequest
from app.services.ai.gemini_service import analyze_skill_gap

router = APIRouter(prefix="/skills", tags=["Skill Gap Analysis"])


@router.post("/gap-analysis")
async def run_skill_gap_analysis(
    payload: SkillGapRequest,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    # Get user skills from profile or request
    user_skills = payload.user_skills
    if not user_skills:
        result = await db.execute(select(UserProfile).where(UserProfile.user_id == current_user.id))
        profile = result.scalar_one_or_none()
        if profile and profile.skills:
            user_skills = [s.get("name", "") for s in profile.skills if s.get("name")]
        else:
            user_skills = []

    try:
        analysis = await analyze_skill_gap(
            target_role=payload.target_role,
            user_skills=user_skills,
            experience_years=current_user.experience_years or 0,
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"AI analysis failed: {str(e)}")

    # Save to DB
    assessment = SkillAssessment(
        user_id=current_user.id,
        target_role=payload.target_role,
        current_skills=user_skills,
        required_skills=analysis.get("required_skills", []),
        skill_gaps=analysis.get("skill_gaps", []),
        gap_score=analysis.get("readiness_score", 0),
        analysis_text=analysis.get("analysis_summary", ""),
    )
    db.add(assessment)
    await db.flush()

    return {**analysis, "assessment_id": assessment.id}


@router.get("/assessments")
async def list_assessments(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    result = await db.execute(
        select(SkillAssessment)
        .where(SkillAssessment.user_id == current_user.id)
        .order_by(SkillAssessment.created_at.desc())
    )
    assessments = result.scalars().all()
    return [
        {
            "id": a.id,
            "target_role": a.target_role,
            "readiness_score": a.gap_score,
            "analysis_summary": a.analysis_text,
            "skill_gaps": a.skill_gaps,
            "created_at": a.created_at,
        }
        for a in assessments
    ]


@router.get("/assessments/{assessment_id}")
async def get_assessment(
    assessment_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    result = await db.execute(
        select(SkillAssessment).where(
            SkillAssessment.id == assessment_id,
            SkillAssessment.user_id == current_user.id,
        )
    )
    assessment = result.scalar_one_or_none()
    if not assessment:
        raise HTTPException(status_code=404, detail="Assessment not found")

    return {
        "id": assessment.id,
        "target_role": assessment.target_role,
        "readiness_score": assessment.gap_score,
        "current_skills": assessment.current_skills,
        "required_skills": assessment.required_skills,
        "skill_gaps": assessment.skill_gaps,
        "analysis_summary": assessment.analysis_text,
        "created_at": assessment.created_at,
    }
