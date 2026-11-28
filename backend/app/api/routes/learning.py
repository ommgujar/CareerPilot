"""
Learning path and resource routes
"""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.db.session import get_db
from app.models.user import User, LearningPath
from app.core.security import get_current_user
from app.services.ai.gemini_service import generate_learning_path

router = APIRouter(prefix="/learning", tags=["Learning Paths"])


@router.post("/generate")
async def generate_learning_path_route(
    skill: str,
    current_level: str = "beginner",
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    try:
        path_data = await generate_learning_path(skill, current_level)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Learning path generation failed: {str(e)}")

    # Save to DB
    learning_path = LearningPath(
        user_id=current_user.id,
        title=f"Learn {skill}",
        skill_name=skill,
        resources=path_data.get("resources", []),
        total_hours=int(path_data.get("total_hours", 0)),
        progress_percent=0,
    )
    db.add(learning_path)
    await db.flush()

    return {**path_data, "path_id": learning_path.id}


@router.get("/paths")
async def list_learning_paths(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    result = await db.execute(
        select(LearningPath)
        .where(LearningPath.user_id == current_user.id)
        .order_by(LearningPath.created_at.desc())
    )
    paths = result.scalars().all()
    return [
        {
            "id": p.id,
            "title": p.title,
            "skill_name": p.skill_name,
            "total_hours": p.total_hours,
            "progress_percent": p.progress_percent,
            "is_completed": p.is_completed,
            "resources_count": len(p.resources) if p.resources else 0,
        }
        for p in paths
    ]


@router.put("/paths/{path_id}/progress")
async def update_progress(
    path_id: int,
    progress: int,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    result = await db.execute(
        select(LearningPath).where(LearningPath.id == path_id, LearningPath.user_id == current_user.id)
    )
    path = result.scalar_one_or_none()
    if not path:
        raise HTTPException(status_code=404, detail="Learning path not found")

    path.progress_percent = min(100, max(0, progress))
    path.is_completed = path.progress_percent == 100
    await db.flush()
    return {"message": "Progress updated", "progress_percent": path.progress_percent}
