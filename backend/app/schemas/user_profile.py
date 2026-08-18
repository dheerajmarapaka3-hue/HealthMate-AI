from typing import Optional

from pydantic import BaseModel, ConfigDict, Field


class UserProfileBase(BaseModel):

    age: Optional[int] = Field(
        default=None,
        ge=0,
        le=120
    )

    gender: Optional[str] = None

    height_cm: Optional[float] = Field(
        default=None,
        gt=0,
        le=300
    )

    weight_kg: Optional[float] = Field(
        default=None,
        gt=0,
        le=500
    )

    activity_level: Optional[str] = None

    sleep_hours: Optional[float] = Field(
        default=None,
        ge=0,
        le=24
    )

    dietary_preference: Optional[str] = None

    health_goals: Optional[str] = None

    allergies: Optional[str] = None

    existing_conditions: Optional[str] = None

    daily_step_goal: Optional[int] = Field(
        default=None,
        ge=0
    )

    preferred_language: Optional[str] = "English"


class UserProfileCreate(UserProfileBase):
    pass


class UserProfileUpdate(UserProfileBase):
    pass


class UserProfileResponse(UserProfileBase):

    id: int

    user_id: int

    model_config = ConfigDict(
        from_attributes=True
    )