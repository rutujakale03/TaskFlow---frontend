from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from typing import List, Optional
from app.database import get_db
from app.models.task import StatusEnum
from app.models.user import User, RoleEnum
from app.schemas.task import (
    TaskCreate, TaskUpdate, TaskStatusUpdate, TaskResponse, TaskStats
)
from app.services import task_service
from app.services.auth_service import get_current_user

router = APIRouter(prefix="/api/tasks", tags=["Tasks"])

def _verify_access(task, current_user: User):
    if not task:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Task not found")
    if current_user.role != RoleEnum.ADMIN and task.owner_id != current_user.id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Access denied")

@router.get("/stats", response_model=TaskStats)
def read_task_stats(
    user_id: Optional[int] = Query(None),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return task_service.get_task_stats(db, current_user, user_id=user_id)

@router.get("", response_model=List[TaskResponse])
def read_tasks(
    status: Optional[StatusEnum] = Query(None),
    search: Optional[str] = Query(None),
    sort_by: Optional[str] = Query("created_at"),
    user_id: Optional[int] = Query(None),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return task_service.get_tasks(
        db, current_user, status=status, search=search, sort_by=sort_by, user_id=user_id
    )

@router.post("", response_model=TaskResponse, status_code=status.HTTP_201_CREATED)
def create_new_task(
    task: TaskCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return task_service.create_task(db, task, current_user)

@router.put("/{task_id}", response_model=TaskResponse)
def update_existing_task(
    task_id: int,
    task_update: TaskUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    db_task = task_service.get_task_by_id(db, task_id)
    _verify_access(db_task, current_user)
    return task_service.update_task(db, db_task, task_update, current_user)

@router.patch("/{task_id}/status", response_model=TaskResponse)
def patch_task_status(
    task_id: int,
    payload: TaskStatusUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    db_task = task_service.get_task_by_id(db, task_id)
    _verify_access(db_task, current_user)
    return task_service.update_task_status(db, db_task, payload.status)

@router.delete("/{task_id}", status_code=status.HTTP_204_NO_CONTENT)
def remove_task(
    task_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    db_task = task_service.get_task_by_id(db, task_id)
    _verify_access(db_task, current_user)
    task_service.delete_task(db, db_task)
    return None
