from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.dependencies import get_current_user
from app.database.database import get_db

from app.models.user import User
from app.models.user_profile import UserProfile
from app.models.conversation import Conversation
from app.models.message import Message


router = APIRouter(
    prefix="/dashboard",
    tags=["Dashboard"]
)


@router.get("")
def get_dashboard(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    profile = (
        db.query(UserProfile)
        .filter(
            UserProfile.user_id == current_user.id
        )
        .first()
    )

    conversation_count = (
        db.query(Conversation)
        .filter(
            Conversation.user_id == current_user.id
        )
        .count()
    )

    message_count = (
        db.query(Message)
        .join(
            Conversation,
            Message.conversation_id == Conversation.id
        )
        .filter(
            Conversation.user_id == current_user.id
        )
        .count()
    )

    profile_fields = [
        "age",
        "gender",
        "height_cm",
        "weight_kg",
        "activity_level",
        "sleep_hours",
        "dietary_preference",
        "health_goals",
        "allergies",
        "existing_conditions",
        "daily_step_goal",
        "preferred_language"
    ]

    filled_fields = 0

    if profile:
        for field in profile_fields:
            value = getattr(profile, field, None)
            if value is not None and str(value).strip() != "":
                filled_fields += 1

    profile_completion = round(
        (filled_fields / len(profile_fields)) * 100
    )

    bmi = None
    bmi_category = None

    if (
        profile
        and profile.height_cm
        and profile.height_cm > 0
        and profile.weight_kg
        and profile.weight_kg > 0
    ):
        height_m = profile.height_cm / 100
        bmi = round(
            profile.weight_kg / (height_m * height_m),
            1
        )

        if bmi < 18.5:
            bmi_category = "Underweight"
        elif bmi < 25:
            bmi_category = "Healthy range"
        elif bmi < 30:
            bmi_category = "Overweight"
        else:
            bmi_category = "Obesity range"

    profile_data = None

    if profile:
        profile_data = {
            "age": profile.age,
            "gender": profile.gender,
            "height_cm": profile.height_cm,
            "weight_kg": profile.weight_kg,
            "activity_level": profile.activity_level,
            "sleep_hours": profile.sleep_hours,
            "dietary_preference": profile.dietary_preference,
            "health_goals": profile.health_goals,
            "allergies": profile.allergies,
            "existing_conditions": profile.existing_conditions,
            "daily_step_goal": profile.daily_step_goal,
            "preferred_language": profile.preferred_language
        }

    return {
        "profile": profile_data,
        "profile_completion": profile_completion,
        "bmi": bmi,
        "bmi_category": bmi_category,
        "conversation_count": conversation_count,
        "message_count": message_count
    }
