from datetime import datetime

from sqlalchemy import Boolean, DateTime, Float, ForeignKey, Integer, String, Text, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base


class Repository(Base):
    __tablename__ = "repositories"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    owner: Mapped[str] = mapped_column(String(120), nullable=False)
    name: Mapped[str] = mapped_column(String(200), nullable=False)
    full_name: Mapped[str] = mapped_column(String(255), nullable=False, unique=True, index=True)
    default_branch: Mapped[str | None] = mapped_column(String(120))
    html_url: Mapped[str | None] = mapped_column(String(500))
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
    updated_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    workflow_runs: Mapped[list["WorkflowRun"]] = relationship(back_populates="repository", cascade="all, delete-orphan")
    deployments: Mapped[list["DeploymentHistory"]] = relationship(back_populates="repository", cascade="all, delete-orphan")


class WorkflowRun(Base):
    __tablename__ = "workflow_runs"
    __table_args__ = (UniqueConstraint("github_run_id", name="uq_workflow_runs_github_run_id"),)

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    repository_id: Mapped[int] = mapped_column(ForeignKey("repositories.id"), nullable=False, index=True)
    github_run_id: Mapped[int] = mapped_column(Integer, nullable=False, index=True)
    workflow_id: Mapped[int | None] = mapped_column(Integer)
    workflow_name: Mapped[str | None] = mapped_column(String(255))
    run_number: Mapped[int | None] = mapped_column(Integer)
    event: Mapped[str | None] = mapped_column(String(120))
    status: Mapped[str | None] = mapped_column(String(80), index=True)
    conclusion: Mapped[str | None] = mapped_column(String(80), index=True)
    branch: Mapped[str | None] = mapped_column(String(255), index=True)
    head_sha: Mapped[str | None] = mapped_column(String(120))
    commit_message: Mapped[str | None] = mapped_column(Text)
    actor_login: Mapped[str | None] = mapped_column(String(120))
    html_url: Mapped[str | None] = mapped_column(String(500))
    run_started_at: Mapped[datetime | None] = mapped_column(DateTime)
    updated_at: Mapped[datetime | None] = mapped_column(DateTime)
    created_at_gh: Mapped[datetime | None] = mapped_column(DateTime)
    duration_seconds: Mapped[float | None] = mapped_column(Float)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)

    repository: Mapped["Repository"] = relationship(back_populates="workflow_runs")
    jobs: Mapped[list["WorkflowJob"]] = relationship(back_populates="workflow_run", cascade="all, delete-orphan")


class WorkflowJob(Base):
    __tablename__ = "workflow_jobs"
    __table_args__ = (UniqueConstraint("github_job_id", name="uq_workflow_jobs_github_job_id"),)

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    workflow_run_id: Mapped[int] = mapped_column(ForeignKey("workflow_runs.id"), nullable=False, index=True)
    github_job_id: Mapped[int] = mapped_column(Integer, nullable=False, index=True)
    name: Mapped[str | None] = mapped_column(String(255))
    status: Mapped[str | None] = mapped_column(String(80), index=True)
    conclusion: Mapped[str | None] = mapped_column(String(80), index=True)
    started_at: Mapped[datetime | None] = mapped_column(DateTime)
    completed_at: Mapped[datetime | None] = mapped_column(DateTime)
    runner_name: Mapped[str | None] = mapped_column(String(120))
    html_url: Mapped[str | None] = mapped_column(String(500))
    duration_seconds: Mapped[float | None] = mapped_column(Float)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)

    workflow_run: Mapped["WorkflowRun"] = relationship(back_populates="jobs")
    failure_logs: Mapped[list["FailureLog"]] = relationship(back_populates="workflow_job", cascade="all, delete-orphan")


class FailureSignature(Base):
    __tablename__ = "failure_signatures"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    category: Mapped[str] = mapped_column(String(120), unique=True, nullable=False)
    pattern: Mapped[str] = mapped_column(Text, nullable=False)
    description: Mapped[str | None] = mapped_column(Text)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)


class FailureLog(Base):
    __tablename__ = "failure_logs"
    __table_args__ = (UniqueConstraint("workflow_job_id", name="uq_failure_logs_workflow_job_id"),)

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    workflow_job_id: Mapped[int] = mapped_column(ForeignKey("workflow_jobs.id"), nullable=False, index=True)
    workflow_run_id: Mapped[int] = mapped_column(ForeignKey("workflow_runs.id"), nullable=False, index=True)
    repository_id: Mapped[int] = mapped_column(ForeignKey("repositories.id"), nullable=False, index=True)
    category: Mapped[str] = mapped_column(String(120), index=True)
    summary: Mapped[str | None] = mapped_column(Text)
    raw_excerpt: Mapped[str | None] = mapped_column(Text)
    job_name: Mapped[str | None] = mapped_column(String(255))
    branch: Mapped[str | None] = mapped_column(String(255), index=True)
    workflow_name: Mapped[str | None] = mapped_column(String(255))
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)

    workflow_job: Mapped["WorkflowJob"] = relationship(back_populates="failure_logs")


class DeploymentHistory(Base):
    __tablename__ = "deployment_history"
    __table_args__ = (UniqueConstraint("github_deployment_id", name="uq_deployments_github_deployment_id"),)

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    repository_id: Mapped[int] = mapped_column(ForeignKey("repositories.id"), nullable=False, index=True)
    github_deployment_id: Mapped[int] = mapped_column(Integer, nullable=False, index=True)
    environment: Mapped[str | None] = mapped_column(String(120), index=True)
    ref: Mapped[str | None] = mapped_column(String(255), index=True)
    sha: Mapped[str | None] = mapped_column(String(120))
    task: Mapped[str | None] = mapped_column(String(120))
    creator_login: Mapped[str | None] = mapped_column(String(120))
    state: Mapped[str | None] = mapped_column(String(80), index=True)
    created_at_gh: Mapped[datetime | None] = mapped_column(DateTime)
    updated_at_gh: Mapped[datetime | None] = mapped_column(DateTime)
    payload: Mapped[str | None] = mapped_column(Text)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)

    repository: Mapped["Repository"] = relationship(back_populates="deployments")
