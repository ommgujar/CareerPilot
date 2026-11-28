"""
Career path generation routes
"""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.db.session import get_db
from app.models.user import User, UserProfile, CareerPlan
from app.core.security import get_current_user
from app.schemas.schemas import CareerPathRequest
from app.services.ai.gemini_service import generate_career_path

router = APIRouter(prefix="/career", tags=["Career Path"])


@router.post("/generate-path")
async def generate_career_path_route(
    payload: CareerPathRequest,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    # Get user skills from profile
    result = await db.execute(select(UserProfile).where(UserProfile.user_id == current_user.id))
    profile = result.scalar_one_or_none()

    current_skills = []
    if profile and profile.skills:
        current_skills = [s.get("name", "") for s in profile.skills if s.get("name")]

    try:
        path_data = await generate_career_path(
            target_role=payload.target_role or current_user.target_role,
            current_skills=current_skills,
            experience_years=current_user.experience_years or 0,
            interests=payload.interests,
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Career path generation failed: {str(e)}")

    # Save to DB
    plan = CareerPlan(
        user_id=current_user.id,
        title=f"Path to {path_data['recommended_role']}",
        target_role=path_data["recommended_role"],
        timeline_months=path_data.get("timeline_months", 12),
        milestones=path_data.get("milestones", []),
        ai_reasoning=path_data.get("ai_reasoning", ""),
        is_active=True,
    )
    db.add(plan)
    await db.flush()

    return {**path_data, "plan_id": plan.id}


@router.get("/plans")
async def list_career_plans(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    result = await db.execute(
        select(CareerPlan)
        .where(CareerPlan.user_id == current_user.id)
        .order_by(CareerPlan.created_at.desc())
    )
    plans = result.scalars().all()
    return [
        {
            "id": p.id,
            "title": p.title,
            "target_role": p.target_role,
            "timeline_months": p.timeline_months,
            "is_active": p.is_active,
            "milestones_count": len(p.milestones) if p.milestones else 0,
            "created_at": p.created_at,
        }
        for p in plans
    ]


@router.get("/plans/{plan_id}")
async def get_career_plan(
    plan_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    result = await db.execute(
        select(CareerPlan).where(CareerPlan.id == plan_id, CareerPlan.user_id == current_user.id)
    )
    plan = result.scalar_one_or_none()
    if not plan:
        raise HTTPException(status_code=404, detail="Career plan not found")

    return {
        "id": plan.id,
        "title": plan.title,
        "target_role": plan.target_role,
        "timeline_months": plan.timeline_months,
        "milestones": plan.milestones,
        "ai_reasoning": plan.ai_reasoning,
        "is_active": plan.is_active,
        "created_at": plan.created_at,
    }
