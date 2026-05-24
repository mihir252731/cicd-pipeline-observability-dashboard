from contextlib import asynccontextmanager

from apscheduler.schedulers.background import BackgroundScheduler
from fastapi import Depends, FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import distinct, select
from sqlalchemy.orm import Session

from app.config import get_settings
from app.database import Base, engine, get_db, SessionLocal
from app.failure_classifier import FAILURE_PATTERNS
from app.models import DeploymentHistory, FailureLog, FailureSignature, Repository, WorkflowRun
from app.schemas import (
    DashboardSummary,
    DeploymentRead,
    FailureLogRead,
    MessageResponse,
    RepositoryCreate,
    RepositoryRead,
    WorkflowListItem,
    WorkflowRunRead,
)
from app.services.metrics_service import get_dashboard_summary
from app.services.repository_service import add_repository
from app.services.sync_service import sync_all_repositories, sync_repository

settings = get_settings()
scheduler = BackgroundScheduler()


def scheduled_sync() -> None:
    db = SessionLocal()
    try:
        sync_all_repositories(db)
    finally:
        db.close()


def seed_failure_signatures() -> None:
    db = SessionLocal()
    try:
        existing_categories = {
            category for (category,) in db.execute(select(FailureSignature.category)).all()
        }
        for pattern in FAILURE_PATTERNS:
            if pattern.category in existing_categories:
                continue
            db.add(
                FailureSignature(
                    category=pattern.category,
                    pattern=pattern.pattern,
                    description=pattern.description,
                )
            )
        db.commit()
    finally:
        db.close()


@asynccontextmanager
async def lifespan(_: FastAPI):
    Base.metadata.create_all(bind=engine)
    seed_failure_signatures()
    if not scheduler.running:
        scheduler.add_job(
            scheduled_sync,
            "interval",
            minutes=settings.poll_interval_minutes,
            id="github-repo-sync",
            replace_existing=True,
        )
        scheduler.start()
    yield
    if scheduler.running:
        scheduler.shutdown(wait=False)


app = FastAPI(title=settings.app_name, lifespan=lifespan)
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
def healthcheck() -> dict[str, str]:
    return {"status": "ok"}


@app.post("/api/repos/add", response_model=RepositoryRead)
def create_repository(payload: RepositoryCreate, db: Session = Depends(get_db)) -> Repository:
    try:
        repository = add_repository(db, payload)
    except Exception as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc

    sync_repository(db, repository.id)
    db.refresh(repository)
    return repository


@app.get("/api/repos", response_model=list[RepositoryRead])
def list_repositories(db: Session = Depends(get_db)) -> list[Repository]:
    return db.scalars(select(Repository).order_by(Repository.full_name)).all()


@app.get("/api/workflows", response_model=list[WorkflowListItem])
def list_workflows(db: Session = Depends(get_db)) -> list[WorkflowListItem]:
    rows = db.execute(
        select(
            WorkflowRun.repository_id,
            WorkflowRun.workflow_name,
            WorkflowRun.workflow_id,
        )
        .where(WorkflowRun.workflow_name.is_not(None))
        .distinct(WorkflowRun.repository_id, WorkflowRun.workflow_name, WorkflowRun.workflow_id)
        .order_by(WorkflowRun.repository_id, WorkflowRun.workflow_name)
    ).all()
    return [
        WorkflowListItem(repository_id=row.repository_id, workflow_name=row.workflow_name, workflow_id=row.workflow_id)
        for row in rows
    ]


@app.get("/api/workflows/{repo_id}/runs", response_model=list[WorkflowRunRead])
def list_workflow_runs(
    repo_id: int,
    branch: str | None = Query(default=None),
    workflow: str | None = Query(default=None),
    status: str | None = Query(default=None),
    limit: int = Query(default=50, le=200),
    db: Session = Depends(get_db),
) -> list[WorkflowRun]:
    query = select(WorkflowRun).where(WorkflowRun.repository_id == repo_id)
    if branch:
        query = query.where(WorkflowRun.branch == branch)
    if workflow:
        query = query.where(WorkflowRun.workflow_name == workflow)
    if status:
        query = query.where((WorkflowRun.conclusion == status) | (WorkflowRun.status == status))
    query = query.order_by(WorkflowRun.run_started_at.desc().nullslast()).limit(limit)
    return db.scalars(query).all()


@app.get("/api/metrics/summary", response_model=DashboardSummary)
def summary_metrics(
    repo_id: int | None = Query(default=None),
    branch: str | None = Query(default=None),
    workflow: str | None = Query(default=None),
    status: str | None = Query(default=None),
    db: Session = Depends(get_db),
) -> DashboardSummary:
    return get_dashboard_summary(db, repo_id=repo_id, branch=branch, workflow=workflow, status=status)


@app.get("/api/failures", response_model=list[FailureLogRead])
def list_failures(
    repo_id: int | None = Query(default=None),
    branch: str | None = Query(default=None),
    workflow: str | None = Query(default=None),
    category: str | None = Query(default=None),
    db: Session = Depends(get_db),
) -> list[FailureLog]:
    query = select(FailureLog)
    if repo_id:
        query = query.where(FailureLog.repository_id == repo_id)
    if branch:
        query = query.where(FailureLog.branch == branch)
    if workflow:
        query = query.where(FailureLog.workflow_name == workflow)
    if category:
        query = query.where(FailureLog.category == category)
    query = query.order_by(FailureLog.created_at.desc())
    return db.scalars(query).all()


@app.get("/api/deployments", response_model=list[DeploymentRead])
def list_deployments(
    repo_id: int | None = Query(default=None),
    environment: str | None = Query(default=None),
    db: Session = Depends(get_db),
) -> list[DeploymentHistory]:
    query = select(DeploymentHistory)
    if repo_id:
        query = query.where(DeploymentHistory.repository_id == repo_id)
    if environment:
        query = query.where(DeploymentHistory.environment == environment)
    query = query.order_by(DeploymentHistory.created_at_gh.desc().nullslast())
    return db.scalars(query).all()


@app.post("/api/sync", response_model=MessageResponse)
def trigger_sync(db: Session = Depends(get_db)) -> MessageResponse:
    synced = sync_all_repositories(db)
    return MessageResponse(message=f"Synced {synced} repositories.")
