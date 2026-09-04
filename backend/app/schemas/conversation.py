from datetime import datetime

from pydantic import BaseModel


class ConversationCreate(BaseModel):

    title: str = "New Conversation"


class ConversationResponse(BaseModel):

    id: int

    title: str

    user_id: int

    is_pinned: bool

    created_at: datetime

    class Config:

        from_attributes = True