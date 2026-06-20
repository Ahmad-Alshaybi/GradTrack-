from sqlalchemy import Column, Integer, String, Text, Enum, DateTime, ForeignKey, Boolean
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from ..database import Base
import enum


class ProjectStage(str, enum.Enum):
    planning = "planning"          # التخطيط
    development = "development"    # التطوير
    testing = "testing"            # الاختبار
    delivery = "delivery"          # التسليم


class ProjectStatus(str, enum.Enum):
    active = "active"
    completed = "completed"
    suspended = "suspended"


STAGE_ORDER = [
    ProjectStage.planning,
    ProjectStage.development,
    ProjectStage.testing,
    ProjectStage.delivery,
]


class Project(Base):
    __tablename__ = "projects"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(255), nullable=False)
    description = Column(Text, nullable=True)
    student_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    supervisor_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    current_stage = Column(Enum(ProjectStage), default=ProjectStage.planning)
    status = Column(Enum(ProjectStatus), default=ProjectStatus.active)
    planning_approved = Column(Boolean, default=False)
    development_approved = Column(Boolean, default=False)
    testing_approved = Column(Boolean, default=False)
    delivery_approved = Column(Boolean, default=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    # Relationships
    student = relationship("User", foreign_keys=[student_id], back_populates="projects_as_student")
    supervisor = relationship("User", foreign_keys=[supervisor_id], back_populates="projects_as_supervisor")
    approval_requests = relationship("ApprovalRequest", back_populates="project", cascade="all, delete-orphan")
    messages = relationship("Message", back_populates="project", cascade="all, delete-orphan")
