from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    Query
)

from sqlalchemy.orm import Session

from app.core.dependencies import get_current_user
from app.database.database import get_db
from app.models.conversation import Conversation
from app.models.user import User
from app.schemas.conversation import (
    ConversationCreate,
    ConversationResponse,
)


router = APIRouter(
    prefix="/conversations",
    tags=["Conversations"]
)


@router.post(
    "",
    response_model=ConversationResponse
)
def create_conversation(

    conversation_data: ConversationCreate,

    current_user: User = Depends(
        get_current_user
    ),

    db: Session = Depends(get_db)

):

    conversation = Conversation(

        title=conversation_data.title,

        user_id=current_user.id

    )


    db.add(conversation)

    db.commit()

    db.refresh(conversation)


    return conversation


@router.get(
    "",
    response_model=list[ConversationResponse]
)
def get_my_conversations(

    current_user: User = Depends(
        get_current_user
    ),

    db: Session = Depends(get_db)

):

    conversations = (

        db.query(Conversation)

        .filter(

            Conversation.user_id == current_user.id

        )

        .order_by(

            Conversation.is_pinned.desc(),

            Conversation.updated_at.desc()

        )

        .all()

    )


    return conversations


@router.patch(
    "/{conversation_id}/title",

    response_model=ConversationResponse
)
def update_conversation_title(

    conversation_id: int,

    title: str = Query(

        ...,

        min_length=1,

        max_length=100

    ),

    current_user: User = Depends(
        get_current_user
    ),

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


    conversation.title = title.strip()


    db.commit()

    db.refresh(conversation)


    return conversation


@router.patch(
    "/{conversation_id}/pin",

    response_model=ConversationResponse
)
def toggle_pin_conversation(

    conversation_id: int,

    current_user: User = Depends(
        get_current_user
    ),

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


    conversation.is_pinned = not conversation.is_pinned


    db.commit()

    db.refresh(conversation)


    return conversation


@router.delete(
    "/{conversation_id}"
)
def delete_conversation(

    conversation_id: int,

    current_user: User = Depends(
        get_current_user
    ),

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


    db.delete(conversation)

    db.commit()


    return {

        "message": "Conversation deleted successfully"

    }