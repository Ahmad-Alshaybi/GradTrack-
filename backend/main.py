from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
import os

from app.database import Base, engine
from app.models import User, Project, ApprovalRequest, Message, Notification
from app.routers import auth, student, supervisor, admin, chat, notifications
from app.core.security import get_password_hash
from app.models.user import UserRole
from app.database import SessionLocal

# إنشاء جداول قاعدة البيانات
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="نظام إدارة مشاريع التخرج",
    description="API لنظام متابعة مشاريع التخرج",
    version="1.0.0",
    docs_url="/api/docs",
    redoc_url="/api/redoc",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# تسجيل الـ Routers
app.include_router(auth.router)
app.include_router(student.router)
app.include_router(supervisor.router)
app.include_router(admin.router)
app.include_router(chat.router)
app.include_router(notifications.router)

# Serve uploaded files
os.makedirs("/app/uploads", exist_ok=True)
app.mount("/uploads", StaticFiles(directory="/app/uploads"), name="uploads")


@app.on_event("startup")
def create_default_admin():
    """إنشاء حساب السوبر أدمن الافتراضي إذا لم يكن موجوداً"""
    db = SessionLocal()
    try:
        admin_email = "admin@system.local"
        existing = db.query(User).filter(User.email == admin_email).first()
        if not existing:
            admin_user = User(
                name="المسؤول العام",
                email=admin_email,
                password_hash=get_password_hash("Admin@1234"),
                role=UserRole.super_admin,
            )
            db.add(admin_user)
            db.commit()
            print("✅ تم إنشاء حساب السوبر أدمن: admin@system.local / Admin@1234")
    finally:
        db.close()


@app.get("/api/health")
def health():
    return {"status": "ok", "service": "graduation-system"}
