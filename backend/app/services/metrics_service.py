from __future__ import annotations

from collections import Counter, defaultdict
from datetime import datetime, timedelta

from sqlalchemy import and_, func, select
from sqlalchemy.orm import Session

from app.models import DeploymentHistory, FailureLog, Repository, WorkflowRun
from app.schemas import DashboardSummary


def get_dashboard_summary(
    db: Session,
    repo_id: int | None = None,
    branch: str | None = None,
    workflow: str | None = None,
    status: str | None = None,
) -> DashboardSummary:
    conditions = []
    if repo_id:
        conditions.append(WorkflowRun.repository_id == repo_id)
    if branch:
        conditions.append(WorkflowRun.branch == branch)
    if workflow:
        conditions.append(WorkflowRun.workflow_name == workflow)
    if status:
        conditions.append(
            (WorkflowRun.conclusion == status) | (WorkflowRun.status == status)
        )

    query = select(WorkflowRun)
    if conditions:
        query = query.where(and_(*conditions))

    runs = db.scalars(query.order_by(WorkflowRun.run_started_at.desc().nullslast())).all()
    total_runs = len(runs)
    succeeded = sum(1 for run in runs if run.conclusion == "success")
    failed = sum(1 for run in runs if run.conclusion == "failure")
    average_runtime = round(sum(run.duration_seconds or 0 for run in runs) / total_runs, 2) if total_runs else 0.0
    success_rate = round((succeeded / total_runs) * 100, 2) if total_runs else 0.0

    status_breakdown = Counter((run.conclusion or run.status or "unknown") for run in runs)
    failure_query = select(FailureLog)
    if repo_id:
        failure_query = failure_query.where(FailureLog.repository_id == repo_id)
    failures = db.scalars(failure_query).all()
    failure_category_breakdown = Counter(failure.category for failure in failures)

    recent_cutoff = datetime.utcnow() - timedelta(days=30)
    deployment_query = select(func.count(DeploymentHistory.id)).where(DeploymentHistory.created_at_gh >= recent_cutoff)
    if repo_id:
        deployment_query = deployment_query.where(DeploymentHistory.repository_id == repo_id)
    recent_deployments = db.scalar(deployment_query) or 0

    runtime_buckets: dict[str, list[float]] = defaultdict(list)
    for run in runs:
        if run.run_started_at and run.duration_seconds is not None:
            label = run.run_started_at.strftime("%Y-%m-%d")
            runtime_buckets[label].append(run.duration_seconds)
    runtime_trend = [
        {"date": date, "averageRuntime": round(sum(values) / len(values), 2), "runs": len(values)}
        for date, values in sorted(runtime_buckets.items())[-14:]
    ]

    workflow_counter: dict[str, dict[str, int | float | str]] = {}
    for run in runs:
        name = run.workflow_name or "Unknown"
        row = workflow_counter.setdefault(name, {"workflow": name, "runs": 0, "failures": 0, "successes": 0})
        row["runs"] += 1
        if run.conclusion == "failure":
            row["failures"] += 1
        if run.conclusion == "success":
            row["successes"] += 1

    health_penalty = min(failed * 4, 60) + min(len(failure_category_breakdown) * 3, 20)
    pipeline_health_score = max(round(100 - health_penalty + (success_rate * 0.2), 2), 0)

    total_repositories = db.scalar(select(func.count(Repository.id))) or 0
    return DashboardSummary(
        total_repositories=total_repositories,
        total_runs=total_runs,
        success_rate=success_rate,
        failed_runs=failed,
        average_runtime_seconds=average_runtime,
        recent_deployments=recent_deployments,
        pipeline_health_score=pipeline_health_score,
        status_breakdown=dict(status_breakdown),
        failure_category_breakdown=dict(failure_category_breakdown),
        runtime_trend=runtime_trend,
        runs_by_workflow=list(workflow_counter.values()),
    )
