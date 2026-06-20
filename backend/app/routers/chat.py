from fastapi import APIRouter, Depends, HTTPException, WebSocket, WebSocketDisconnect
from sqlalchemy.orm import Session
from pydantic import BaseModel
from ..database import get_db, SessionLocal
from ..models.project import Project
from ..models.message import Message
from ..models.user import User, UserRole
from ..core.dependencies import get_current_user
from ..core.security import decode_token
from ..websocket.manager import manager

router = APIRouter(tags=["chat"])


@router.get("/api/projects/{project_id}/messages")
def get_messages(
    project_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    # تحقق من الصلاحية
    project = _get_project_for_user(project_id, current_user, db)
    messages = db.query(Message).filter(Message.project_id == project_id).order_by(Message.created_at).all()
    return [
        {
            "id": m.id,
            "body": m.body,
            "sender": {"id": m.sender.id, "name": m.sender.name, "role": m.sender.role.value},
            "created_at": m.created_at.isoformat() if m.created_at else None,
        }
        for m in messages
    ]


class SendMessageRequest(BaseModel):
    body: str


@router.post("/api/projects/{project_id}/messages", status_code=201)
async def send_message(
    project_id: int,
    data: SendMessageRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    project = _get_project_for_user(project_id, current_user, db)
    if not data.body.strip():
        raise HTTPException(status_code=400, detail="الرسالة لا يمكن أن تكون فارغة")

    msg = Message(project_id=project_id, user_id=current_user.id, body=data.body.strip())
    db.add(msg)
    db.commit()
    db.refresh(msg)

    payload = {
        "type": "new_message",
        "data": {
            "id": msg.id,
            "project_id": project_id,
            "body": msg.body,
            "sender": {"id": current_user.id, "name": current_user.name, "role": current_user.role.value},
            "created_at": msg.created_at.isoformat() if msg.created_at else None,
        },
    }
    await manager.broadcast_to_project(project_id, payload, exclude_user_id=current_user.id)

    return payload["data"]


@router.websocket("/ws/projects/{project_id}")
async def websocket_chat(
    websocket: WebSocket,
    project_id: int,
    token: str,
):
    # Authenticate via query param token
    payload = decode_token(token)
    if not payload:
        await websocket.close(code=4001)
        return

    user_id = int(payload.get("sub", 0))
    db = SessionLocal()
    try:
        user = db.query(User).filter(User.id == user_id).first()
        if not user:
            await websocket.close(code=4001)
            return

        project = _get_project_for_user(project_id, user, db)
    finally:
        db.close()

    await manager.connect(websocket, user_id)
    manager.join_project_room(user_id, project_id)

    try:
        while True:
            data = await websocket.receive_text()
            # Keep-alive / ping handling
    except WebSocketDisconnect:
        manager.leave_project_room(user_id, project_id)
        manager.disconnect(websocket, user_id)


@router.websocket("/ws/notifications")
async def websocket_notifications(websocket: WebSocket, token: str):
    payload = decode_token(token)
    if not payload:
        await websocket.close(code=4001)
        return

    user_id = int(payload.get("sub", 0))
    await manager.connect(websocket, user_id)
    try:
        while True:
            await websocket.receive_text()
    except WebSocketDisconnect:
        manager.disconnect(websocket, user_id)


def _get_project_for_user(project_id: int, user: User, db: Session) -> Project:
    project = db.query(Project).filter(Project.id == project_id).first()
    if not project:
        raise HTTPException(status_code=404, detail="المشروع غير موجود")
    if user.role == UserRole.student and project.student_id != user.id:
        raise HTTPException(status_code=403, detail="غير مصرح")
    if user.role == UserRole.supervisor and project.supervisor_id != user.id:
        raise HTTPException(status_code=403, detail="غير مصرح")
    return project
