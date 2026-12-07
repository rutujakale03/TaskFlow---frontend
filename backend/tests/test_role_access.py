import unittest

from fastapi import HTTPException
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from app.database import Base, normalize_database_url
from app.models.task import PriorityEnum, StatusEnum, Task
from app.models.user import RoleEnum, User
from app.routers.auth import register_user
from app.routers.tasks import _verify_access
from app.schemas.user import UserCreate
from app.services.auth_service import ensure_admin_user, require_admin, verify_password
from app.services.task_service import get_tasks


class RoleAccessTests(unittest.TestCase):
    def setUp(self):
        self.engine = create_engine("sqlite:///:memory:")
        Base.metadata.create_all(bind=self.engine)
        self.session = sessionmaker(bind=self.engine)()

    def tearDown(self):
        self.session.close()
        self.engine.dispose()

    def create_user(self, email, role=RoleEnum.MEMBER):
        user = User(
            full_name=email.split("@")[0],
            email=email,
            hashed_password="unused-test-hash",
            role=role,
        )
        self.session.add(user)
        self.session.commit()
        self.session.refresh(user)
        return user

    def create_task(self, owner, title):
        task = Task(
            title=title,
            priority=PriorityEnum.MEDIUM,
            status=StatusEnum.TODO,
            owner_id=owner.id,
        )
        self.session.add(task)
        self.session.commit()
        self.session.refresh(task)
        return task

    def test_public_registration_cannot_assign_admin_role(self):
        payload = UserCreate.model_validate(
            {
                "full_name": "New Admin",
                "email": "new-admin@example.com",
                "password": "valid-password",
                "role": "admin",
            }
        )

        response = register_user(payload, self.session)

        self.assertEqual(response.user.role, RoleEnum.MEMBER)

    def test_admin_bootstrap_creates_or_promotes_only_configured_user(self):
        existing_member = self.create_user("member@example.com")

        promoted = ensure_admin_user(
            self.session, " MEMBER@example.com ", "a-strong-admin-password"
        )
        new_admin = ensure_admin_user(
            self.session, "admin@example.com", "another-strong-password"
        )

        self.assertEqual(promoted.id, existing_member.id)
        self.assertEqual(promoted.role, RoleEnum.ADMIN)
        self.assertTrue(verify_password("a-strong-admin-password", promoted.hashed_password))
        self.assertEqual(new_admin.role, RoleEnum.ADMIN)

    def test_member_task_scope_and_admin_task_scope(self):
        member = self.create_user("member@example.com")
        other_member = self.create_user("other@example.com")
        admin = self.create_user("admin@example.com", RoleEnum.ADMIN)
        own_task = self.create_task(member, "Own task")
        other_task = self.create_task(other_member, "Other task")

        member_tasks = get_tasks(self.session, member, user_id=other_member.id)
        admin_tasks = get_tasks(self.session, admin)

        self.assertEqual([task.id for task in member_tasks], [own_task.id])
        self.assertEqual({task.id for task in admin_tasks}, {own_task.id, other_task.id})

    def test_member_cannot_access_another_members_task_or_admin_user_list(self):
        member = self.create_user("member@example.com")
        other_member = self.create_user("other@example.com")
        other_task = self.create_task(other_member, "Private task")

        with self.assertRaises(HTTPException) as access_error:
            _verify_access(other_task, member)
        self.assertEqual(access_error.exception.status_code, 403)

        with self.assertRaises(HTTPException) as admin_error:
            require_admin(member)
        self.assertEqual(admin_error.exception.status_code, 403)

    def test_render_postgres_urls_use_installed_psycopg_driver(self):
        self.assertEqual(
            normalize_database_url("postgres://user:pass@host/db"),
            "postgresql+psycopg://user:pass@host/db",
        )
        self.assertEqual(
            normalize_database_url("postgresql://user:pass@host/db"),
            "postgresql+psycopg://user:pass@host/db",
        )
        self.assertEqual(
            normalize_database_url("postgresql+psycopg://user:pass@host/db"),
            "postgresql+psycopg://user:pass@host/db",
        )


if __name__ == "__main__":
    unittest.main()
