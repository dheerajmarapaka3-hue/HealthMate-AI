from fastapi import (
    APIRouter,
    Depends,
    HTTPException
)

from fastapi.responses import StreamingResponse

import json

from sqlalchemy.orm import Session

from app.core.dependencies import get_current_user
from app.database.database import get_db

from app.models.conversation import Conversation
from app.models.message import Message
from app.models.user import User
from app.models.user_profile import UserProfile

from app.schemas.message import (
    MessageCreate,
    MessageResponse
)

from app.services.ai_service import (
    generate_ai_response_stream
)
from app.services.emergency_safety import (
    detect_emergency,
    build_emergency_response
)


router = APIRouter(
    prefix="/conversations",
    tags=["Messages"]
)


@router.post(
    "/{conversation_id}/messages"
)
def create_message(
    conversation_id: int,
    message_data: MessageCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    conversation = (
        db.query(Conversation)
        .filter(
            Conversation.id == conversation_id,
            Conversation.user_id == current_user.id
        )
        .first()
    )

    if not conversation:
        raise HTTPException(
            status_code=404,
            detail="Conversation not found"
        )

    # Save user message
    user_message = Message(
        conversation_id=conversation.id,
        role="user",
        content=message_data.content
    )

    db.add(user_message)
    db.commit()
    db.refresh(user_message)

    # Get complete conversation history
    previous_messages = (
        db.query(Message)
        .filter(
            Message.conversation_id == conversation.id
        )
        .order_by(
            Message.created_at.asc()
        )
        .all()
    )

    conversation_history = [
        {
            "role": message.role,
            "content": message.content
        }
        for message in previous_messages
    ]

    # Load the user's health profile so the AI can personalize
    # responses when relevant.
    user_profile = (
        db.query(UserProfile)
        .filter(
            UserProfile.user_id == current_user.id
        )
        .first()
    )

    emergency_detected, emergency_reason = detect_emergency(
        message_data.content
    )

    if emergency_detected:
        emergency_response = build_emergency_response(
            emergency_reason
        )

        def generate_emergency():
            ai_message = Message(
                conversation_id=conversation.id,
                role="assistant",
                content=emergency_response
            )

            db.add(ai_message)
            db.commit()
            db.refresh(ai_message)

            conversation.updated_at = ai_message.created_at
            db.commit()

            yield (
                json.dumps({
                    "type": "chunk",
                    "content": emergency_response
                })
                + "\n"
            )

            yield (
                json.dumps({
                    "type": "done",
                    "message": {
                        "id": ai_message.id,
                        "conversation_id": ai_message.conversation_id,
                        "role": ai_message.role,
                        "content": ai_message.content,
                        "created_at": ai_message.created_at.isoformat()
                    }
                })
                + "\n"
            )

        return StreamingResponse(
            generate_emergency(),
            media_type="application/x-ndjson"
        )

    profile_context = None

    if user_profile:
        profile_context = {
            "age": user_profile.age,
            "gender": user_profile.gender,
            "height_cm": user_profile.height_cm,
            "weight_kg": user_profile.weight_kg,
            "activity_level": user_profile.activity_level,
            "sleep_hours": user_profile.sleep_hours,
            "dietary_preference": user_profile.dietary_preference,
            "health_goals": user_profile.health_goals,
            "allergies": user_profile.allergies,
            "existing_conditions": user_profile.existing_conditions,
            "daily_step_goal": user_profile.daily_step_goal,
            "preferred_language": user_profile.preferred_language
        }

    def generate():

        ai_response_chunks = []

        try:

            for chunk in generate_ai_response_stream(
                conversation_history,
                profile_context
            ):

                if not chunk:
                    continue

                ai_response_chunks.append(chunk)

                yield (
                    json.dumps({
                        "type": "chunk",
                        "content": chunk
                    })
                    + "\n"
                )

            complete_ai_response = "".join(
                ai_response_chunks
            ).strip()

            if not complete_ai_response:

                yield (
                    json.dumps({
                        "type": "error",
                        "detail": "AI returned an empty response"
                    })
                    + "\n"
                )

                return

            # Save assistant message
            ai_message = Message(
                conversation_id=conversation.id,
                role="assistant",
                content=complete_ai_response
            )

            db.add(ai_message)
            db.commit()
            db.refresh(ai_message)

            conversation.updated_at = ai_message.created_at
            db.commit()

            yield (
                json.dumps({
                    "type": "done",
                    "message": {
                        "id": ai_message.id,
                        "conversation_id": ai_message.conversation_id,
                        "role": ai_message.role,
                        "content": ai_message.content,
                        "created_at": ai_message.created_at.isoformat()
                    }
                })
                + "\n"
            )

        except Exception as error:

            print(
                f"\nAI generation error: "
                f"{type(error).__name__}: {error}\n"
            )

            db.rollback()

            yield (
                json.dumps({
                    "type": "error",
                    "detail": f"AI service error: {str(error)}"
                })
                + "\n"
            )

    return StreamingResponse(
        generate(),
        media_type="application/x-ndjson"
    )

@router.get(
    "/{conversation_id}/messages",
    response_model=list[MessageResponse]
)
def get_conversation_messages(
    conversation_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    conversation = (
        db.query(Conversation)
        .filter(
            Conversation.id == conversation_id,
            Conversation.user_id == current_user.id
        )
        .first()
    )

    if not conversation:
        raise HTTPException(
            status_code=404,
            detail="Conversation not found"
        )

    messages = (
        db.query(Message)
        .filter(
            Message.conversation_id == conversation_id
        )
        .order_by(
            Message.created_at.asc()
        )
        .all()
    )

    return messages
