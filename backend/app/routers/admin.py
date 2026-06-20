from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel, EmailStr
from typing import Optional
from ..database import get_db
from ..models.user import User, UserRole, UserStatus
from ..models.project import Project
from ..core.dependencies import require_admin
from ..core.security import get_password_hash, generate_random_password

router = APIRouter(prefix="/api/admin", tags=["admin"])


class CreateSupervisorRequest(BaseModel):
    name: str
    email: EmailStr
    password: str


@router.get("/dashboard")
def dashboard(
    current_user: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    total_users = db.query(User).count()
    total_students = db.query(User).filter(User.role == UserRole.student).count()
    total_supervisors = db.query(User).filter(User.role == UserRole.supervisor).count()
    total_projects = db.query(Project).count()

    return {
        "total_users": total_users,
        "total_students": total_students,
        "total_supervisors": total_supervisors,
        "total_projects": total_projects,
    }


@router.get("/users")
def list_users(
    current_user: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    users = db.query(User).all()
    return [
        {
            "id": u.id,
            "name": u.name,
            "email": u.email,
            "role": u.role.value,
            "status": u.status.value,
            "supervisor_id": u.supervisor_id,
            "supervisor_name": u.supervisor.name if u.supervisor else None,
            "created_at": u.created_at.isoformat() if u.created_at else None,
        }
        for u in users
    ]


@router.get("/projects")
def list_projects(
    current_user: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    projects = db.query(Project).all()
    return [
        {
            "id": p.id,
            "title": p.title,
            "current_stage": p.current_stage.value,
            "status": p.status.value,
            "student": {"id": p.student.id, "name": p.student.name} if p.student else None,
            "supervisor": {"id": p.supervisor.id, "name": p.supervisor.name} if p.supervisor else None,
            "created_at": p.created_at.isoformat() if p.created_at else None,
        }
        for p in projects
    ]


@router.post("/supervisors", status_code=201)
def create_supervisor(
    data: CreateSupervisorRequest,
    current_user: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    existing = db.query(User).filter(User.email == data.email).first()
    if existing:
        raise HTTPException(status_code=400, detail="البريد الإلكتروني مستخدم بالفعل")

    supervisor = User(
        name=data.name,
        email=data.email,
        password_hash=get_password_hash(data.password),
        role=UserRole.supervisor,
    )
    db.add(supervisor)
    db.commit()
    db.refresh(supervisor)
    return {"id": supervisor.id, "name": supervisor.name, "email": supervisor.email}


@router.put("/users/{user_id}/status")
def update_user_status(
    user_id: int,
    current_user: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="المستخدم غير موجود")
    if user.role == UserRole.super_admin:
        raise HTTPException(status_code=400, detail="لا يمكن تعديل حساب السوبر أدمن")

    user.status = UserStatus.inactive if user.status == UserStatus.active else UserStatus.active
    db.commit()
    return {"id": user.id, "status": user.status.value}


@router.post("/users/{user_id}/reset-password")
def reset_password(
    user_id: int,
    current_user: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="المستخدم غير موجود")

    new_password = generate_random_password()
    user.password_hash = get_password_hash(new_password)
    db.commit()
    return {"message": "تم إعادة تعيين كلمة المرور", "new_password": new_password}
