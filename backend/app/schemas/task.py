from pydantic import BaseModel, Field
from typing import Optional
from datetime import date, datetime
from app.models.task import PriorityEnum, StatusEnum
from app.schemas.user import UserResponse

class TaskBase(BaseModel):
    title: str = Field(..., min_length=1, max_length=200)
    description: Optional[str] = Field(None, max_length=2000)
    priority: PriorityEnum = PriorityEnum.MEDIUM
    status: StatusEnum = StatusEnum.TODO
    due_date: Optional[date] = None

class TaskCreate(TaskBase):
    owner_id: Optional[int] = None  # Admin can assign to a specific person

class TaskUpdate(BaseModel):
    title: Optional[str] = Field(None, min_length=1, max_length=200)
    description: Optional[str] = Field(None, max_length=2000)
    priority: Optional[PriorityEnum] = None
    status: Optional[StatusEnum] = None
    due_date: Optional[date] = None
    owner_id: Optional[int] = None

class TaskStatusUpdate(BaseModel):
    status: StatusEnum

class TaskResponse(TaskBase):
    id: int
    owner_id: int
    owner: Optional[UserResponse] = None
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

class TaskStats(BaseModel):
    total: int
    todo: int
    in_progress: int
    done: int
    completion_rate: float
