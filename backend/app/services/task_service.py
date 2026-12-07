from sqlalchemy.orm import Session
from sqlalchemy import case
from typing import Optional, List
from app.models.task import Task, StatusEnum, PriorityEnum
from app.models.user import User, RoleEnum
from app.schemas.task import TaskCreate, TaskUpdate, TaskStats

def get_tasks(
    db: Session,
    current_user: User,
    status: Optional[StatusEnum] = None,
    search: Optional[str] = None,
    sort_by: Optional[str] = "created_at",
    user_id: Optional[int] = None,
) -> List[Task]:
    query = db.query(Task)

    if current_user.role == RoleEnum.ADMIN:
        if user_id is not None:
            query = query.filter(Task.owner_id == user_id)
    else:
        query = query.filter(Task.owner_id == current_user.id)

    if status:
        query = query.filter(Task.status == status)

    if search:
        query = query.filter(Task.title.ilike(f"%{search.strip()}%"))

    if sort_by == "priority":
        priority_order = case(
            (Task.priority == PriorityEnum.HIGH, 1),
            (Task.priority == PriorityEnum.MEDIUM, 2),
            (Task.priority == PriorityEnum.LOW, 3),
            else_=4
        )
        query = query.order_by(priority_order, Task.created_at.desc())
    elif sort_by == "due_date":
        query = query.order_by(Task.due_date.asc().nulls_last(), Task.created_at.desc())
    else:
        query = query.order_by(Task.created_at.desc())

    return query.all()

def get_task_by_id(db: Session, task_id: int) -> Optional[Task]:
    return db.query(Task).filter(Task.id == task_id).first()

def create_task(db: Session, task_data: TaskCreate, current_user: User) -> Task:
    task_values = task_data.model_dump(exclude={"owner_id"})
    task_values["owner_id"] = (
        task_data.owner_id
        if current_user.role == RoleEnum.ADMIN and task_data.owner_id is not None
        else current_user.id
    )
    db_task = Task(**task_values)
    db.add(db_task)
    db.commit()
    db.refresh(db_task)
    return db_task

def update_task(
    db: Session,
    db_task: Task,
    task_data: TaskUpdate,
    current_user: User,
) -> Task:
    update_dict = task_data.model_dump(exclude_unset=True, exclude={"owner_id"})
    for key, value in update_dict.items():
        setattr(db_task, key, value)

    if current_user.role == RoleEnum.ADMIN and task_data.owner_id is not None:
        db_task.owner_id = task_data.owner_id
    db.commit()
    db.refresh(db_task)
    return db_task

def update_task_status(db: Session, db_task: Task, status: StatusEnum) -> Task:
    db_task.status = status
    db.commit()
    db.refresh(db_task)
    return db_task

def delete_task(db: Session, db_task: Task) -> None:
    db.delete(db_task)
    db.commit()

def get_task_stats(
    db: Session,
    current_user: User,
    user_id: Optional[int] = None,
) -> TaskStats:
    query = db.query(Task)
    if current_user.role == RoleEnum.ADMIN:
        if user_id is not None:
            query = query.filter(Task.owner_id == user_id)
    else:
        query = query.filter(Task.owner_id == current_user.id)

    tasks = query.all()
    total = len(tasks)
    todo = sum(1 for t in tasks if t.status == StatusEnum.TODO)
    in_progress = sum(1 for t in tasks if t.status == StatusEnum.IN_PROGRESS)
    done = sum(1 for t in tasks if t.status == StatusEnum.DONE)
    completion_rate = round((done / total * 100), 1) if total > 0 else 0.0

    return TaskStats(
        total=total,
        todo=todo,
        in_progress=in_progress,
        done=done,
        completion_rate=completion_rate
    )
