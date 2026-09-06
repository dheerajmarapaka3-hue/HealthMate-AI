from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.dependencies import get_current_user
from app.database.database import get_db
from app.models.health_tracking import (
    HealthMeasurement,
    Medication
)

router = APIRouter(
    prefix="/health-tracking",
    tags=["Health Tracking"]
)


@router.get("/medications")
def get_medications(
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    medications = (
        db.query(Medication)
        .filter(Medication.user_id == current_user.id)
        .order_by(Medication.created_at.desc())
        .all()
    )

    return [
        {
            "id": item.id,
            "name": item.name,
            "dosage": item.dosage,
            "frequency": item.frequency,
            "instructions": item.instructions,
            "start_date": item.start_date,
            "end_date": item.end_date,
            "status": item.status,
            "created_at": item.created_at.isoformat()
            if item.created_at else None,
        }
        for item in medications
    ]


@router.post("/medications")
def create_medication(
    data: dict,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    name = str(data.get("name", "")).strip()

    if not name:
        raise HTTPException(
            status_code=400,
            detail="Medication name is required."
        )

    medication = Medication(
        user_id=current_user.id,
        name=name,
        dosage=data.get("dosage"),
        frequency=data.get("frequency"),
        instructions=data.get("instructions"),
        start_date=data.get("start_date"),
        end_date=data.get("end_date"),
        status=data.get("status") or "active",
    )

    db.add(medication)
    db.commit()
    db.refresh(medication)

    return {
        "success": True,
        "id": medication.id,
        "message": "Medication added successfully."
    }


@router.put("/medications/{medication_id}")
def update_medication(
    medication_id: int,
    data: dict,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    medication = (
        db.query(Medication)
        .filter(
            Medication.id == medication_id,
            Medication.user_id == current_user.id
        )
        .first()
    )

    if not medication:
        raise HTTPException(
            status_code=404,
            detail="Medication not found."
        )

    allowed = [
        "name",
        "dosage",
        "frequency",
        "instructions",
        "start_date",
        "end_date",
        "status",
    ]

    for field in allowed:
        if field in data:
            setattr(medication, field, data[field])

    db.commit()

    return {
        "success": True,
        "message": "Medication updated successfully."
    }


@router.delete("/medications/{medication_id}")
def delete_medication(
    medication_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    medication = (
        db.query(Medication)
        .filter(
            Medication.id == medication_id,
            Medication.user_id == current_user.id
        )
        .first()
    )

    if not medication:
        raise HTTPException(
            status_code=404,
            detail="Medication not found."
        )

    db.delete(medication)
    db.commit()

    return {
        "success": True,
        "message": "Medication deleted successfully."
    }


@router.get("/measurements")
def get_measurements(
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    measurements = (
        db.query(HealthMeasurement)
        .filter(
            HealthMeasurement.user_id == current_user.id
        )
        .order_by(
            HealthMeasurement.measured_at.desc()
        )
        .all()
    )

    return [
        {
            "id": item.id,
            "measurement_type": item.measurement_type,
            "value": item.value,
            "secondary_value": item.secondary_value,
            "unit": item.unit,
            "notes": item.notes,
            "measured_at": item.measured_at.isoformat()
            if item.measured_at else None,
        }
        for item in measurements
    ]


@router.post("/measurements")
def create_measurement(
    data: dict,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    measurement_type = str(
        data.get("measurement_type", "")
    ).strip()

    if not measurement_type:
        raise HTTPException(
            status_code=400,
            detail="Measurement type is required."
        )

    value = data.get("value")

    if value is None:
        raise HTTPException(
            status_code=400,
            detail="Measurement value is required."
        )

    try:
        numeric_value = float(value)
    except (TypeError, ValueError):
        raise HTTPException(
            status_code=400,
            detail="Measurement value must be numeric."
        )

    measured_at = datetime.utcnow()

    measurement = HealthMeasurement(
        user_id=current_user.id,
        measurement_type=measurement_type,
        value=numeric_value,
        secondary_value=data.get("secondary_value"),
        unit=data.get("unit"),
        notes=data.get("notes"),
        measured_at=measured_at,
    )

    db.add(measurement)
    db.commit()
    db.refresh(measurement)

    return {
        "success": True,
        "id": measurement.id,
        "message": "Health measurement recorded successfully."
    }


@router.delete("/measurements/{measurement_id}")
def delete_measurement(
    measurement_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    measurement = (
        db.query(HealthMeasurement)
        .filter(
            HealthMeasurement.id == measurement_id,
            HealthMeasurement.user_id == current_user.id
        )
        .first()
    )

    if not measurement:
        raise HTTPException(
            status_code=404,
            detail="Health measurement not found."
        )

    db.delete(measurement)
    db.commit()

    return {
        "success": True,
        "message": "Health measurement deleted successfully."
    }
