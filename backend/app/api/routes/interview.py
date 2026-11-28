"""
Interview coaching routes
"""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.db.session import get_db
from app.models.user import User, InterviewSession
from app.core.security import get_current_user
from app.schemas.schemas import InterviewRequest, InterviewAnswerRequest
from app.services.ai.gemini_service import generate_interview_questions, evaluate_interview_answer

router = APIRouter(prefix="/interview", tags=["Interview Coach"])


@router.post("/start")
async def start_interview_session(
    payload: InterviewRequest,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    try:
        questions = await generate_interview_questions(
            target_role=payload.target_role,
            interview_type=payload.interview_type,
            num_questions=payload.num_questions,
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Question generation failed: {str(e)}")

    # Create session
    session = InterviewSession(
        user_id=current_user.id,
        target_role=payload.target_role,
        interview_type=payload.interview_type,
        questions_answers=[{"question": q, "answer": None, "feedback": None} for q in questions],
    )
    db.add(session)
    await db.flush()

    return {
        "session_id": session.id,
        "target_role": payload.target_role,
        "interview_type": payload.interview_type,
        "questions": questions,
    }


@router.post("/answer")
async def submit_answer(
    payload: InterviewAnswerRequest,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    result = await db.execute(
        select(InterviewSession).where(
            InterviewSession.id == payload.session_id,
            InterviewSession.user_id == current_user.id,
        )
    )
    session = result.scalar_one_or_none()
    if not session:
        raise HTTPException(status_code=404, detail="Interview session not found")

    qa_list = session.questions_answers or []
    # Find question
    q_idx = None
    for i, qa in enumerate(qa_list):
        if qa.get("question", {}).get("id") == payload.question_id:
            q_idx = i
            break

    if q_idx is None:
        raise HTTPException(status_code=404, detail="Question not found in session")

    question_data = qa_list[q_idx]["question"]
    ideal_points = question_data.get("ideal_answer_points", [])

    try:
        feedback = await evaluate_interview_answer(
            question=question_data["question"],
            answer=payload.answer,
            role=session.target_role,
            ideal_points=ideal_points,
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Answer evaluation failed: {str(e)}")

    # Update QA
    qa_list[q_idx]["answer"] = payload.answer
    qa_list[q_idx]["feedback"] = feedback
    session.questions_answers = qa_list

    # Recalculate session score
    answered = [qa for qa in qa_list if qa.get("feedback")]
    if answered:
        avg_score = sum(qa["feedback"].get("score", 0) for qa in answered) // len(answered)
        session.overall_score = avg_score

    await db.flush()
    return feedback


@router.get("/sessions")
async def list_sessions(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    result = await db.execute(
        select(InterviewSession)
        .where(InterviewSession.user_id == current_user.id)
        .order_by(InterviewSession.created_at.desc())
    )
    sessions = result.scalars().all()
    return [
        {
            "id": s.id,
            "target_role": s.target_role,
            "interview_type": s.interview_type,
            "overall_score": s.overall_score,
            "questions_count": len(s.questions_answers) if s.questions_answers else 0,
            "created_at": s.created_at,
        }
        for s in sessions
    ]


@router.get("/sessions/{session_id}")
async def get_session(
    session_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    result = await db.execute(
        select(InterviewSession).where(
            InterviewSession.id == session_id,
            InterviewSession.user_id == current_user.id,
        )
    )
    session = result.scalar_one_or_none()
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")

    return {
        "id": session.id,
        "target_role": session.target_role,
        "interview_type": session.interview_type,
        "overall_score": session.overall_score,
        "questions_answers": session.questions_answers,
        "created_at": session.created_at,
    }
