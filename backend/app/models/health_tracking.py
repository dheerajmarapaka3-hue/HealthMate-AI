from datetime import datetime

from sqlalchemy import (
    Column,
    DateTime,
    Float,
    ForeignKey,
    Integer,
    String,
    Text
)
from sqlalchemy.orm import relationship

from app.database.database import Base


class Medication(Base):

    __tablename__ = "medications"

    id = Column(Integer, primary_key=True, index=True)

    user_id = Column(
        Integer,
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True
    )

    name = Column(String, nullable=False)
    dosage = Column(String, nullable=True)
    frequency = Column(String, nullable=True)
    instructions = Column(Text, nullable=True)

    start_date = Column(String, nullable=True)
    end_date = Column(String, nullable=True)

    status = Column(
        String,
        nullable=False,
        default="active"
    )

    created_at = Column(
        DateTime,
        default=datetime.utcnow
    )

    user = relationship("User")


class HealthMeasurement(Base):

    __tablename__ = "health_measurements"

    id = Column(Integer, primary_key=True, index=True)

    user_id = Column(
        Integer,
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True
    )

    measurement_type = Column(
        String,
        nullable=False
    )

    value = Column(Float, nullable=True)
    secondary_value = Column(Float, nullable=True)
    unit = Column(String, nullable=True)

    notes = Column(Text, nullable=True)

    measured_at = Column(
        DateTime,
        default=datetime.utcnow
    )

    user = relationship("User")
