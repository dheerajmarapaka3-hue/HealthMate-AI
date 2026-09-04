from sqlalchemy import (
    Column,
    Float,
    ForeignKey,
    Integer,
    String,
    Text
)
from sqlalchemy.orm import relationship

from app.database.database import Base


class UserProfile(Base):

    __tablename__ = "user_profiles"

    id = Column(
        Integer,
        primary_key=True,
        index=True
    )

    user_id = Column(
        Integer,
        ForeignKey(
            "users.id",
            ondelete="CASCADE"
        ),
        unique=True,
        nullable=False
    )

    age = Column(
        Integer,
        nullable=True
    )

    gender = Column(
        String,
        nullable=True
    )

    height_cm = Column(
        Float,
        nullable=True
    )

    weight_kg = Column(
        Float,
        nullable=True
    )

    activity_level = Column(
        String,
        nullable=True
    )

    sleep_hours = Column(
        Float,
        nullable=True
    )

    dietary_preference = Column(
        String,
        nullable=True
    )

    health_goals = Column(
        Text,
        nullable=True
    )

    allergies = Column(
        Text,
        nullable=True
    )

    existing_conditions = Column(
        Text,
        nullable=True
    )

    daily_step_goal = Column(
        Integer,
        nullable=True
    )

    preferred_language = Column(
        String,
        nullable=True,
        default="English"
    )

    user = relationship(
        "User",
        back_populates="profile"
    )