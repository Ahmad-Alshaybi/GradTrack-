from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import Optional
from ..database import get_db
from ..models.user import User
from ..models.project import Project, ProjectStage, STAGE_ORDER
from ..models.approval_request import ApprovalRequest, ApprovalStatus
from ..core.dependencies import require_student

router = APIRouter(prefix="/api/student", tags=["student"])


class ProjectCreate(BaseModel):
    title: str
    description: Optional[str] = None


class ProjectUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None


class ApprovalRequestCreate(BaseModel):
    student_notes: Optional[str] = None


def project_to_dict(p: Project) -> dict:
    return {
        "id": p.id,
        "title": p.title,
        "description": p.description,
        "current_stage": p.current_stage.value,
        "status": p.status.value,
        "planning_approved": p.planning_approved,
        "development_approved": p.development_approved,
        "testing_approved": p.testing_approved,
        "delivery_approved": p.delivery_approved,
        "supervisor": {"id": p.supervisor.id, "name": p.supervisor.name} if p.supervisor else None,
        "created_at": p.created_at.isoformat() if p.created_at else None,
    }


@router.get("/projects")
def list_projects(
    current_user: User = Depends(require_student),
    db: Session = Depends(get_db),
):
    projects = db.query(Project).filter(Project.student_id == current_user.id).all()
    return [project_to_dict(p) for p in projects]


@router.post("/projects", status_code=201)
def create_project(
    data: ProjectCreate,
    current_user: User = Depends(require_student),
    db: Session = Depends(get_db),
):
    if not current_user.supervisor_id:
        raise HTTPException(status_code=400, detail="لا يوجد مشرف مرتبط بحسابك، تواصل مع المسؤول")

    project = Project(
        title=data.title,
        description=data.description,
        student_id=current_user.id,
        supervisor_id=current_user.supervisor_id,
    )
    db.add(project)
    db.commit()
    db.refresh(project)
    return project_to_dict(project)


@router.get("/projects/{project_id}")
def get_project(
    project_id: int,
    current_user: User = Depends(require_student),
    db: Session = Depends(get_db),
):
    project = db.query(Project).filter(
        Project.id == project_id,
        Project.student_id == current_user.id,
    ).first()
    if not project:
        raise HTTPException(status_code=404, detail="المشروع غير موجود")
    return project_to_dict(project)


@router.put("/projects/{project_id}")
def update_project(
    project_id: int,
    data: ProjectUpdate,
    current_user: User = Depends(require_student),
    db: Session = Depends(get_db),
):
    project = db.query(Project).filter(
        Project.id == project_id,
        Project.student_id == current_user.id,
    ).first()
    if not project:
        raise HTTPException(status_code=404, detail="المشروع غير موجود")

    # لا يمكن تعديل العنوان أو الوصف بعد اعتماد مرحلة التخطيط
    if project.planning_approved:
        raise HTTPException(status_code=400, detail="لا يمكن تعديل المشروع بعد اعتماد مرحلة التخطيط")

    if data.title is not None:
        project.title = data.title
    if data.description is not None:
        project.description = data.description

    db.commit()
    db.refresh(project)
    return project_to_dict(project)


@router.post("/projects/{project_id}/approval-request", status_code=201)
def create_approval_request(
    project_id: int,
    data: ApprovalRequestCreate,
    current_user: User = Depends(require_student),
    db: Session = Depends(get_db),
):
    project = db.query(Project).filter(
        Project.id == project_id,
        Project.student_id == current_user.id,
    ).first()
    if not project:
        raise HTTPException(status_code=404, detail="المشروع غير موجود")

    # التحقق من عدم وجود طلب معلّق لنفس المشروع
    existing_pending = db.query(ApprovalRequest).filter(
        ApprovalRequest.project_id == project_id,
        ApprovalRequest.status == ApprovalStatus.pending,
    ).first()
    if existing_pending:
        raise HTTPException(status_code=400, detail="يوجد طلب اعتماد معلّق لهذا المشروع")

    approval = ApprovalRequest(
        project_id=project_id,
        stage=project.current_stage.value,
        status=ApprovalStatus.pending,
        student_notes=data.student_notes,
    )
    db.add(approval)
    db.commit()
    db.refresh(approval)

    return {
        "id": approval.id,
        "project_id": approval.project_id,
        "stage": approval.stage,
        "status": approval.status.value,
        "student_notes": approval.student_notes,
        "created_at": approval.created_at.isoformat() if approval.created_at else None,
    }


@router.get("/profile")
def get_profile(current_user: User = Depends(require_student)):
    return {
        "id": current_user.id,
        "name": current_user.name,
        "email": current_user.email,
        "role": current_user.role.value,
        "supervisor_id": current_user.supervisor_id,
        "supervisor_name": current_user.supervisor.name if current_user.supervisor else None,
    }
