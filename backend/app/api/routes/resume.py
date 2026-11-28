"""
Resume upload and parsing routes
"""
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.db.session import get_db
from app.models.user import User, UserProfile
from app.core.security import get_current_user
from app.services.resume_parser import process_resume
from app.core.config import settings

router = APIRouter(prefix="/resume", tags=["Resume"])

ALLOWED_TYPES = {"application/pdf", "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
                 "application/msword", "text/plain"}


from pydantic import BaseModel as PydanticBaseModel

class ResumeTextInput(PydanticBaseModel):
    text: str


@router.post("/parse-text")
async def parse_resume_text(
    payload: ResumeTextInput,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Accept raw resume text (paste directly) instead of file upload."""
    from app.services.ai.gemini_service import parse_resume_with_ai

    if len(payload.text.strip()) < 50:
        raise HTTPException(status_code=422, detail="Resume text too short.")

    try:
        parsed = await parse_resume_with_ai(payload.text)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"AI parsing failed: {str(e)}")

    result = await db.execute(select(UserProfile).where(UserProfile.user_id == current_user.id))
    profile = result.scalar_one_or_none()

    if profile:
        profile.resume_text = payload.text
        profile.parsed_data = parsed
        profile.skills = parsed.get("skills", [])
        profile.work_experience = parsed.get("work_experience", [])
        profile.education = parsed.get("education", [])
        profile.certifications = parsed.get("certifications", [])
        profile.projects = parsed.get("projects", [])
    else:
        profile = UserProfile(
            user_id=current_user.id,
            resume_text=payload.text,
            parsed_data=parsed,
            skills=parsed.get("skills", []),
            work_experience=parsed.get("work_experience", []),
            education=parsed.get("education", []),
            certifications=parsed.get("certifications", []),
            projects=parsed.get("projects", []),
        )
        db.add(profile)

    await db.flush()
    return {"message": "Resume parsed successfully", "data": parsed}


@router.post("/upload")
async def upload_resume(
    file: UploadFile = File(...),
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    # Validate size
    content = await file.read()
    max_bytes = settings.MAX_FILE_SIZE_MB * 1024 * 1024
    if len(content) > max_bytes:
        raise HTTPException(status_code=413, detail=f"File too large. Max {settings.MAX_FILE_SIZE_MB}MB allowed.")

    # Validate type
    if file.content_type not in ALLOWED_TYPES and not file.filename.endswith((".pdf", ".docx", ".doc", ".txt")):
        raise HTTPException(status_code=415, detail="Unsupported file type. Use PDF, DOCX, DOC, or TXT.")

    try:
        parsed = await process_resume(content, file.filename, current_user.id)
    except ValueError as e:
        raise HTTPException(status_code=422, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Resume parsing failed: {str(e)}")

    # Save to DB
    result = await db.execute(select(UserProfile).where(UserProfile.user_id == current_user.id))
    profile = result.scalar_one_or_none()

    raw_text = parsed.pop("_raw_text", "")
    file_path = parsed.pop("_file_path", "")

    if profile:
        profile.resume_text = raw_text
        profile.resume_file_path = file_path
        profile.parsed_data = parsed
        profile.skills = parsed.get("skills", [])
        profile.work_experience = parsed.get("work_experience", [])
        profile.education = parsed.get("education", [])
        profile.certifications = parsed.get("certifications", [])
        profile.projects = parsed.get("projects", [])
    else:
        profile = UserProfile(
            user_id=current_user.id,
            resume_text=raw_text,
            resume_file_path=file_path,
            parsed_data=parsed,
            skills=parsed.get("skills", []),
            work_experience=parsed.get("work_experience", []),
            education=parsed.get("education", []),
            certifications=parsed.get("certifications", []),
            projects=parsed.get("projects", []),
        )
        db.add(profile)

    # Update user name from resume if not set
    if parsed.get("full_name") and not current_user.full_name:
        current_user.full_name = parsed["full_name"]

    await db.flush()
    return {"message": "Resume parsed successfully", "data": parsed}


@router.get("/profile")
async def get_profile(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    result = await db.execute(select(UserProfile).where(UserProfile.user_id == current_user.id))
    profile = result.scalar_one_or_none()
    if not profile:
        raise HTTPException(status_code=404, detail="No resume profile found. Please upload your resume first.")
    return {
        "parsed_data": profile.parsed_data,
        "skills": profile.skills,
        "work_experience": profile.work_experience,
        "education": profile.education,
        "certifications": profile.certifications,
        "projects": profile.projects,
    }
