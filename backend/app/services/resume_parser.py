"""
Resume Parser Service — supports .txt directly and .pdf natively via Gemini multimodal API
"""
from pathlib import Path
import aiofiles

from app.core.config import settings
from app.services.ai.gemini_service import parse_resume_with_ai


async def save_upload_file(file_content: bytes, filename: str, user_id: int) -> str:
    upload_dir = Path(settings.UPLOAD_DIR) / str(user_id)
    upload_dir.mkdir(parents=True, exist_ok=True)
    file_path = upload_dir / filename
    async with aiofiles.open(file_path, "wb") as f:
        await f.write(file_content)
    return str(file_path)


async def process_resume(file_content: bytes, filename: str, user_id: int) -> dict:
    file_path = await save_upload_file(file_content, filename, user_id)
    ext = Path(filename).suffix.lower()

    if ext == ".txt":
        raw_text = file_content.decode("utf-8", errors="ignore")
        if not raw_text.strip():
            raise ValueError("Uploaded text file is empty.")
        parsed = await parse_resume_with_ai(resume_text=raw_text)
        parsed["_raw_text"] = raw_text
    elif ext == ".pdf":
        # Send PDF bytes directly to Gemini multimodal API (no pdfplumber needed)
        parsed = await parse_resume_with_ai(file_bytes=file_content, mime_type="application/pdf")
        parsed["_raw_text"] = parsed.get("summary") or f"Parsed from {filename}"
    elif ext in (".docx", ".doc"):
        try:
            import io
            from docx import Document
            doc = Document(io.BytesIO(file_content))
            raw_text = "\n".join(p.text for p in doc.paragraphs if p.text.strip())
            if not raw_text.strip():
                raise ValueError("Could not extract text from DOCX.")
            parsed = await parse_resume_with_ai(resume_text=raw_text)
            parsed["_raw_text"] = raw_text
        except ImportError:
            raise ValueError("DOCX parsing is not installed. Please upload a PDF or TXT resume.")
    else:
        raise ValueError(f"Unsupported file type: {ext}. Please upload a PDF or TXT file.")

    parsed["_file_path"] = file_path
    return parsed
