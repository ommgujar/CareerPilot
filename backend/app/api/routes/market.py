"""
Job market data and AI mentor chat routes
"""
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel

from app.models.user import User
from app.core.security import get_current_user
from app.services.ai.gemini_service import get_job_market_data, get_ai_mentor_response

router = APIRouter(prefix="/market", tags=["Market Intelligence & Mentor"])


@router.get("/job-market/{role}")
async def job_market_intelligence(
    role: str,
    current_user: User = Depends(get_current_user),
):
    try:
        data = await get_job_market_data(role)
        return data
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Market data fetch failed: {str(e)}")


class MentorMessage(BaseModel):
    message: str
    context: dict = {}


@router.post("/mentor/chat")
async def ai_mentor_chat(
    payload: MentorMessage,
    current_user: User = Depends(get_current_user),
):
    context = {
        "user_name": current_user.full_name,
        "current_role": current_user.current_role,
        "target_role": current_user.target_role,
        "experience_years": current_user.experience_years,
        **payload.context,
    }
    try:
        response = await get_ai_mentor_response(payload.message, context)
        return {"response": response}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Mentor response failed: {str(e)}")
