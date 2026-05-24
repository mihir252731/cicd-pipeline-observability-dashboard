from __future__ import annotations

import json
from datetime import datetime

from sqlalchemy import delete, select
from sqlalchemy.orm import Session

from app.config import get_settings
from app.failure_classifier import classify_failure
from app.github_client import GitHubClient
from app.models import DeploymentHistory, FailureLog, Repository, WorkflowJob, WorkflowRun
from app.utils import calculate_duration_seconds, parse_github_datetime


def sync_all_repositories(db: Session) -> int:
    repositories = db.scalars(select(Repository).where(Repository.is_active.is_(True))).all()
    synced = 0
    for repository in repositories:
        sync_repository(db, repository.id)
        synced += 1
    return synced


def sync_repository(db: Session, repository_id: int) -> None:
    repository = db.get(Repository, repository_id)
    if not repository:
        return

    client = GitHubClient()
    settings = get_settings()
    cutoff = client.default_sync_cutoff(settings.default_sync_days)

    runs = client.get_workflow_runs(repository.owner, repository.name, created_after=cutoff)
    for run_data in runs:
        workflow_run = db.scalar(select(WorkflowRun).where(WorkflowRun.github_run_id == run_data["id"]))
        if workflow_run is None:
            workflow_run = WorkflowRun(repository_id=repository.id, github_run_id=run_data["id"])
            db.add(workflow_run)

        started_at = parse_github_datetime(run_data.get("run_started_at"))
        updated_at = parse_github_datetime(run_data.get("updated_at"))
        workflow_run.workflow_id = run_data.get("workflow_id")
        workflow_run.workflow_name = run_data.get("name")
        workflow_run.run_number = run_data.get("run_number")
        workflow_run.event = run_data.get("event")
        workflow_run.status = run_data.get("status")
        workflow_run.conclusion = run_data.get("conclusion")
        workflow_run.branch = run_data.get("head_branch")
        workflow_run.head_sha = run_data.get("head_sha")
        workflow_run.commit_message = run_data.get("display_title")
        workflow_run.actor_login = (run_data.get("actor") or {}).get("login")
        workflow_run.html_url = run_data.get("html_url")
        workflow_run.run_started_at = started_at
        workflow_run.updated_at = updated_at
        workflow_run.created_at_gh = parse_github_datetime(run_data.get("created_at"))
        workflow_run.duration_seconds = calculate_duration_seconds(started_at, updated_at)
        db.flush()

        sync_run_jobs(db, client, repository, workflow_run)

    deployments = client.get_deployments(repository.owner, repository.name)
    for deployment in deployments:
        row = db.scalar(select(DeploymentHistory).where(DeploymentHistory.github_deployment_id == deployment["id"]))
        if row is None:
            row = DeploymentHistory(repository_id=repository.id, github_deployment_id=deployment["id"])
            db.add(row)

        statuses = client.get_deployment_statuses(repository.owner, repository.name, deployment["id"])
        latest_status = statuses[0] if statuses else {}
        row.environment = deployment.get("environment")
        row.ref = deployment.get("ref")
        row.sha = deployment.get("sha")
        row.task = deployment.get("task")
        row.creator_login = (deployment.get("creator") or {}).get("login")
        row.state = latest_status.get("state")
        row.created_at_gh = parse_github_datetime(deployment.get("created_at"))
        row.updated_at_gh = parse_github_datetime(latest_status.get("updated_at"))
        row.payload = json.dumps(deployment.get("payload") or {})

    repository.updated_at = datetime.utcnow()
    db.commit()


def sync_run_jobs(db: Session, client: GitHubClient, repository: Repository, workflow_run: WorkflowRun) -> None:
    jobs = client.get_run_jobs(repository.owner, repository.name, workflow_run.github_run_id)
    for job_data in jobs:
        job = db.scalar(select(WorkflowJob).where(WorkflowJob.github_job_id == job_data["id"]))
        if job is None:
            job = WorkflowJob(workflow_run_id=workflow_run.id, github_job_id=job_data["id"])
            db.add(job)

        started_at = parse_github_datetime(job_data.get("started_at"))
        completed_at = parse_github_datetime(job_data.get("completed_at"))
        job.name = job_data.get("name")
        job.status = job_data.get("status")
        job.conclusion = job_data.get("conclusion")
        job.started_at = started_at
        job.completed_at = completed_at
        job.runner_name = job_data.get("runner_name")
        job.html_url = job_data.get("html_url")
        job.duration_seconds = calculate_duration_seconds(started_at, completed_at)
        db.flush()

        if job.conclusion == "failure":
            store_failure_log(db, client, repository, workflow_run, job)
        else:
            db.execute(delete(FailureLog).where(FailureLog.workflow_job_id == job.id))


def store_failure_log(db: Session, client: GitHubClient, repository: Repository, workflow_run: WorkflowRun, job: WorkflowJob) -> None:
    try:
        raw_logs = client.get_job_logs(repository.owner, repository.name, job.github_job_id)
    except Exception:
        raw_logs = "Failed to fetch logs from GitHub."

    category, excerpt = classify_failure(raw_logs)
    failure_log = db.scalar(select(FailureLog).where(FailureLog.workflow_job_id == job.id))
    if failure_log is None:
        failure_log = FailureLog(
            workflow_job_id=job.id,
            workflow_run_id=workflow_run.id,
            repository_id=repository.id,
            category=category,
        )
        db.add(failure_log)

    failure_log.category = category
    failure_log.summary = excerpt.splitlines()[0] if excerpt else category
    failure_log.raw_excerpt = excerpt
    failure_log.job_name = job.name
    failure_log.branch = workflow_run.branch
    failure_log.workflow_name = workflow_run.workflow_name
