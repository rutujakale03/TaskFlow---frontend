import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv
from app.database import engine, Base, SessionLocal
from app.models import user, task  # Ensures both tables are created
from app.routers import tasks, auth
from app.services.auth_service import ensure_admin_user

load_dotenv()
Base.metadata.create_all(bind=engine)

admin_email = os.getenv("ADMIN_EMAIL")
admin_password = os.getenv("ADMIN_PASSWORD")
if admin_email or admin_password:
    if not admin_email or not admin_password:
        raise RuntimeError("Set both ADMIN_EMAIL and ADMIN_PASSWORD to bootstrap an admin")
    with SessionLocal() as db:
        ensure_admin_user(
            db,
            admin_email,
            admin_password,
            os.getenv("ADMIN_NAME", "Administrator"),
        )

app = FastAPI(title="TaskFlow API", version="2.0.0")

origins = os.getenv("CORS_ORIGINS", "http://localhost:5173,http://localhost:5174").split(",")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[origin.strip() for origin in origins],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(tasks.router)
