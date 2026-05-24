from datetime import datetime

from pydantic import BaseModel, Field


class RepositoryCreate(BaseModel):
    owner: str = Field(..., min_length=1)
    name: str = Field(..., min_length=1)


class RepositoryRead(BaseModel):
    id: int
    owner: str
    name: str
    full_name: str
    default_branch: str | None
    html_url: str | None
    is_active: bool

    class Config:
        from_attributes = True


class WorkflowRunRead(BaseModel):
    id: int
    github_run_id: int
    repository_id: int
    workflow_name: str | None
    status: str | None
    conclusion: str | None
    branch: str | None
    event: str | None
    actor_login: str | None
    commit_message: str | None
    html_url: str | None
    run_started_at: datetime | None
    updated_at: datetime | None
    duration_seconds: float | None

    class Config:
        from_attributes = True


class FailureLogRead(BaseModel):
    id: int
    repository_id: int
    workflow_run_id: int
    category: str
    summary: str | None
    raw_excerpt: str | None
    job_name: str | None
    branch: str | None
    workflow_name: str | None
    created_at: datetime

    class Config:
        from_attributes = True


class DeploymentRead(BaseModel):
    id: int
    repository_id: int
    github_deployment_id: int
    environment: str | None
    ref: str | None
    sha: str | None
    task: str | None
    creator_login: str | None
    state: str | None
    created_at_gh: datetime | None
    updated_at_gh: datetime | None

    class Config:
        from_attributes = True


class WorkflowListItem(BaseModel):
    repository_id: int
    workflow_name: str
    workflow_id: int | None


class DashboardSummary(BaseModel):
    total_repositories: int
    total_runs: int
    success_rate: float
    failed_runs: int
    average_runtime_seconds: float
    recent_deployments: int
    pipeline_health_score: float
    status_breakdown: dict[str, int]
    failure_category_breakdown: dict[str, int]
    runtime_trend: list[dict[str, str | float | int]]
    runs_by_workflow: list[dict[str, str | float | int]]


class MessageResponse(BaseModel):
    message: str
