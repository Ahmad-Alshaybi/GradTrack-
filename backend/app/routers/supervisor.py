from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import Optional
from ..database import get_db
from ..models.user import User, UserRole
from ..models.project import Project, ProjectStage, STAGE_ORDER
from ..models.approval_request import ApprovalRequest, ApprovalStatus
from ..models.notification import Notification
from ..core.dependencies import require_supervisor
from ..core.security import get_password_hash, generate_random_password
from ..websocket.manager import manager

router = APIRouter(prefix="/api/supervisor", tags=["supervisor"])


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
        "student": {"id": p.student.id, "name": p.student.name, "email": p.student.email} if p.student else None,
        "created_at": p.created_at.isoformat() if p.created_at else None,
    }


@router.get("/dashboard")
def dashboard(
    current_user: User = Depends(require_supervisor),
    db: Session = Depends(get_db),
):
    projects = db.query(Project).filter(Project.supervisor_id == current_user.id).all()
    students = db.query(User).filter(
        User.supervisor_id == current_user.id,
        User.role == UserRole.student,
    ).all()
    pending_approvals = db.query(ApprovalRequest).join(Project).filter(
        Project.supervisor_id == current_user.id,
        ApprovalRequest.status == ApprovalStatus.pending,
    ).count()

    return {
        "total_projects": len(projects),
        "total_students": len(students),
        "pending_approvals": pending_approvals,
        "projects_by_stage": {
            stage.value: sum(1 for p in projects if p.current_stage == stage)
            for stage in ProjectStage
        },
    }


@router.get("/projects")
def list_projects(
    current_user: User = Depends(require_supervisor),
    db: Session = Depends(get_db),
):
    projects = db.query(Project).filter(Project.supervisor_id == current_user.id).all()
    return [project_to_dict(p) for p in projects]


@router.get("/projects/{project_id}")
def get_project(
    project_id: int,
    current_user: User = Depends(require_supervisor),
    db: Session = Depends(get_db),
):
    project = db.query(Project).filter(
        Project.id == project_id,
        Project.supervisor_id == current_user.id,
    ).first()
    if not project:
        raise HTTPException(status_code=404, detail="المشروع غير موجود أو لا يتبع لك")

    # أضف طلبات الاعتماد
    result = project_to_dict(project)
    result["approval_requests"] = [
        {
            "id": ar.id,
            "stage": ar.stage,
            "status": ar.status.value,
            "student_notes": ar.student_notes,
            "supervisor_notes": ar.supervisor_notes,
            "created_at": ar.created_at.isoformat() if ar.created_at else None,
        }
        for ar in project.approval_requests
    ]
    return result


class ApprovalAction(BaseModel):
    supervisor_notes: Optional[str] = None


@router.post("/approval-requests/{request_id}/approve")
async def approve_request(
    request_id: int,
    data: ApprovalAction,
    current_user: User = Depends(require_supervisor),
    db: Session = Depends(get_db),
):
    ar = db.query(ApprovalRequest).filter(ApprovalRequest.id == request_id).first()
    if not ar:
        raise HTTPException(status_code=404, detail="طلب الاعتماد غير موجود")

    project = db.query(Project).filter(
        Project.id == ar.project_id,
        Project.supervisor_id == current_user.id,
    ).first()
    if not project:
        raise HTTPException(status_code=403, detail="لا يمكنك اعتماد مشروع لا يتبع لك")

    if ar.status != ApprovalStatus.pending:
        raise HTTPException(status_code=400, detail="الطلب تمت معالجته مسبقاً")

    ar.status = ApprovalStatus.approved
    ar.supervisor_notes = data.supervisor_notes

    # تحديث حالة المرحلة المعتمدة
    stage = ar.stage
    if stage == ProjectStage.planning.value:
        project.planning_approved = True
    elif stage == ProjectStage.development.value:
        project.development_approved = True
    elif stage == ProjectStage.testing.value:
        project.testing_approved = True
    elif stage == ProjectStage.delivery.value:
        project.delivery_approved = True

    # الانتقال للمرحلة التالية إذا لم تكن الأخيرة
    current_idx = next((i for i, s in enumerate(STAGE_ORDER) if s.value == stage), None)
    if current_idx is not None and current_idx < len(STAGE_ORDER) - 1:
        project.current_stage = STAGE_ORDER[current_idx + 1]

    # إرسال إشعار للطالب
    notification = Notification(
        user_id=project.student_id,
        project_id=project.id,
        type="approval_approved",
        title="تمت الموافقة على طلب الاعتماد",
        body=f"تمت الموافقة على مرحلة {stage} لمشروع {project.title}",
    )
    db.add(notification)
    db.commit()

    await manager.send_notification(project.student_id, {
        "id": notification.id,
        "type": notification.type,
        "title": notification.title,
        "body": notification.body,
        "project_id": project.id,
    })

    return {"message": "تمت الموافقة على طلب الاعتماد", "new_stage": project.current_stage.value}


@router.post("/approval-requests/{request_id}/reject")
async def reject_request(
    request_id: int,
    data: ApprovalAction,
    current_user: User = Depends(require_supervisor),
    db: Session = Depends(get_db),
):
    ar = db.query(ApprovalRequest).filter(ApprovalRequest.id == request_id).first()
    if not ar:
        raise HTTPException(status_code=404, detail="طلب الاعتماد غير موجود")

    project = db.query(Project).filter(
        Project.id == ar.project_id,
        Project.supervisor_id == current_user.id,
    ).first()
    if not project:
        raise HTTPException(status_code=403, detail="لا يمكنك رفض مشروع لا يتبع لك")

    if ar.status != ApprovalStatus.pending:
        raise HTTPException(status_code=400, detail="الطلب تمت معالجته مسبقاً")

    ar.status = ApprovalStatus.rejected
    ar.supervisor_notes = data.supervisor_notes

    notification = Notification(
        user_id=project.student_id,
        project_id=project.id,
        type="approval_rejected",
        title="تم رفض طلب الاعتماد",
        body=f"تم رفض مرحلة {ar.stage} لمشروع {project.title}. ملاحظات المشرف: {data.supervisor_notes or 'لا توجد'}",
    )
    db.add(notification)
    db.commit()

    await manager.send_notification(project.student_id, {
        "id": notification.id,
        "type": notification.type,
        "title": notification.title,
        "body": notification.body,
        "project_id": project.id,
    })

    return {"message": "تم رفض طلب الاعتماد"}


@router.get("/students")
def list_students(
    current_user: User = Depends(require_supervisor),
    db: Session = Depends(get_db),
):
    students = db.query(User).filter(
        User.supervisor_id == current_user.id,
        User.role == UserRole.student,
    ).all()
    return [
        {"id": s.id, "name": s.name, "email": s.email, "status": s.status.value}
        for s in students
    ]


@router.post("/students/{student_id}/reset-password")
def reset_student_password(
    student_id: int,
    current_user: User = Depends(require_supervisor),
    db: Session = Depends(get_db),
):
    student = db.query(User).filter(
        User.id == student_id,
        User.supervisor_id == current_user.id,
        User.role == UserRole.student,
    ).first()
    if not student:
        raise HTTPException(status_code=404, detail="الطالب غير موجود أو لا يتبع لك")

    new_password = generate_random_password()
    student.password_hash = get_password_hash(new_password)
    db.commit()

    return {"message": "تم إعادة تعيين كلمة المرور", "new_password": new_password}
