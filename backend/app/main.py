from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.routes.auth import router as auth_router
from app.api.routes.users import router as users_router
from app.api.routes.conversations import router as conversations_router
from app.api.routes.messages import router as messages_router

from app.database.database import Base, engine

from app.models.user import User
from app.models.user_profile import UserProfile
from app.models.conversation import Conversation
from app.models.message import Message


Base.metadata.create_all(
    bind=engine
)


app = FastAPI(
    title="HealthMate AI",
    description="AI-powered healthcare assistant",
    version="1.0.0",
)


app.add_middleware(
    CORSMiddleware,

    allow_origins=[
        "http://localhost:5173",
        "http://localhost:5174",
        "http://127.0.0.1:5173",
        "http://127.0.0.1:5174",
    ],

    allow_credentials=True,

    allow_methods=[
        "*"
    ],

    allow_headers=[
        "*"
    ],
)


app.include_router(
    auth_router
)

app.include_router(
    users_router
)

app.include_router(
    conversations_router
)

app.include_router(
    messages_router
)


@app.get("/")
def root():

    return {
        "message": "Welcome to HealthMate AI"
    }

