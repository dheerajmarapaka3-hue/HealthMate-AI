from fastapi import (
    APIRouter,
    Depends,
    File,
    HTTPException,
    UploadFile
)
from sqlalchemy.orm import Session

from app.database.database import get_db
from app.models.medical_report import MedicalReport
from app.services.medical_report_service import extract_pdf_text
from app.services.medical_report_ai import generate_report_summary

from app.core.dependencies import get_current_user

try:
    from app.models.user import User
except ImportError:
    User = object


router = APIRouter(
    prefix="/medical-reports",
    tags=["Medical Reports"]
)


MAX_FILE_SIZE = 10 * 1024 * 1024


@router.post("")
async def upload_medical_report(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    if not file.filename:
        raise HTTPException(
            status_code=400,
            detail="A file is required."
        )

    filename = file.filename.lower()

    if not filename.endswith(".pdf"):
        raise HTTPException(
            status_code=400,
            detail="Only PDF medical reports are supported."
        )

    file_bytes = await file.read()

    if len(file_bytes) > MAX_FILE_SIZE:
        raise HTTPException(
            status_code=400,
            detail="Medical report must be 10 MB or smaller."
        )

    if not file_bytes:
        raise HTTPException(
            status_code=400,
            detail="The uploaded file is empty."
        )

    try:
        extracted_text = extract_pdf_text(file_bytes)
    except Exception as error:
        raise HTTPException(
            status_code=400,
            detail=f"Could not read the PDF: {error}"
        )

    if not extracted_text:
        extracted_text = (
            "No selectable text could be extracted from this PDF. "
            "The report may contain scanned images."
        )

    summary = generate_report_summary(extracted_text)

    report = MedicalReport(
        user_id=current_user.id,
        filename=file.filename,
        content_type=file.content_type or "application/pdf",
        extracted_text=extracted_text,
        summary=summary
    )

    db.add(report)
    db.commit()
    db.refresh(report)

    return {
        "id": report.id,
        "filename": report.filename,
        "content_type": report.content_type,
        "text_length": len(report.extracted_text),
        "created_at": report.created_at,
        "message": "Medical report uploaded successfully."
    }


@router.get("")
def list_medical_reports(
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    reports = (
        db.query(MedicalReport)
        .filter(
            MedicalReport.user_id == current_user.id
        )
        .order_by(
            MedicalReport.created_at.desc()
        )
        .all()
    )

    return [
        {
            "id": report.id,
            "filename": report.filename,
            "content_type": report.content_type,
            "text_length": len(report.extracted_text or ""),
            "has_summary": bool(report.summary),
            "summary": report.summary,
            "created_at": report.created_at
        }
        for report in reports
    ]


@router.get("/{report_id}")
def get_medical_report(
    report_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    report = (
        db.query(MedicalReport)
        .filter(
            MedicalReport.id == report_id,
            MedicalReport.user_id == current_user.id
        )
        .first()
    )

    if not report:
        raise HTTPException(
            status_code=404,
            detail="Medical report not found."
        )

    return {
        "id": report.id,
        "filename": report.filename,
        "content_type": report.content_type,
        "extracted_text": report.extracted_text,
        "summary": report.summary,
        "created_at": report.created_at
    }
