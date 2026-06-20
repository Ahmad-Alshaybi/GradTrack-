from sqlalchemy import Column, Integer, String, Boolean, Enum, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from ..database import Base
import enum


class UserRole(str, enum.Enum):
    student = "student"
    supervisor = "supervisor"
    super_admin = "super_admin"


class UserStatus(str, enum.Enum):
    active = "active"
    inactive = "inactive"


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(255), nullable=False)
    email = Column(String(255), unique=True, index=True, nullable=False)
    password_hash = Column(String(255), nullable=False)
    role = Column(Enum(UserRole), nullable=False)
    status = Column(Enum(UserStatus), default=UserStatus.active)
    supervisor_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    # Relationships
    supervisor = relationship("User", remote_side=[id], back_populates="students")
    students = relationship("User", back_populates="supervisor")
    projects_as_student = relationship("Project", foreign_keys="Project.student_id", back_populates="student")
    projects_as_supervisor = relationship("Project", foreign_keys="Project.supervisor_id", back_populates="supervisor")
    messages = relationship("Message", back_populates="sender")
    notifications = relationship("Notification", back_populates="user")
