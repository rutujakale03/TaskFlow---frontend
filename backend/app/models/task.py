from sqlalchemy import Column, Integer, String, Text, Date, DateTime, Enum as SqlEnum, ForeignKey
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
import enum
from app.database import Base

class PriorityEnum(str, enum.Enum):
    LOW = "Low"
    MEDIUM = "Medium"
    HIGH = "High"

class StatusEnum(str, enum.Enum):
    TODO = "To Do"
    IN_PROGRESS = "In Progress"
    DONE = "Done"

class Task(Base):
    __tablename__ = "tasks"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    title = Column(String(200), nullable=False, index=True)
    description = Column(Text, nullable=True)
    priority = Column(
        SqlEnum(
            PriorityEnum,
            name="priority_enum",
            values_callable=lambda enum_type: [priority.value for priority in enum_type],
        ),
        default=PriorityEnum.MEDIUM,
        nullable=False,
    )
    status = Column(
        SqlEnum(
            StatusEnum,
            name="status_enum",
            values_callable=lambda enum_type: [status.value for status in enum_type],
        ),
        default=StatusEnum.TODO,
        nullable=False,
        index=True,
    )
    due_date = Column(Date, nullable=True)
    owner_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now(), nullable=False)

    owner = relationship("User", back_populates="tasks")
