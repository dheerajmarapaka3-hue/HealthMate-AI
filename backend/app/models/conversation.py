from datetime import datetime

from sqlalchemy import (
    Boolean,
    Column,
    DateTime,
    ForeignKey,
    Integer,
    String
)

from sqlalchemy.orm import relationship

from app.database.database import Base


class Conversation(Base):

    __tablename__ = "conversations"


    id = Column(

        Integer,

        primary_key=True,

        index=True

    )


    title = Column(

        String,

        nullable=False,

        default="New Conversation"

    )


    user_id = Column(

        Integer,

        ForeignKey("users.id"),

        nullable=False

    )


    is_pinned = Column(

        Boolean,

        nullable=False,

        default=False

    )


    created_at = Column(

        DateTime,

        default=datetime.utcnow

    )


    updated_at = Column(

        DateTime,

        default=datetime.utcnow,

        onupdate=datetime.utcnow

    )


    user = relationship(

        "User",

        back_populates="conversations"

    )


    messages = relationship(

        "Message",

        back_populates="conversation",

        cascade="all, delete-orphan"

    )