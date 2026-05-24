from __future__ import annotations

from datetime import datetime, timedelta
from typing import Any

import requests

from app.config import get_settings


class GitHubClient:
    def __init__(self) -> None:
        settings = get_settings()
        self.base_url = settings.github_api_url.rstrip("/")
        self.session = requests.Session()
        headers = {
            "Accept": "application/vnd.github+json",
            "X-GitHub-Api-Version": "2022-11-28",
        }
        if settings.github_token:
            headers["Authorization"] = f"Bearer {settings.github_token}"
        self.session.headers.update(headers)

    def _get(self, path: str, params: dict[str, Any] | None = None) -> Any:
        response = self.session.get(f"{self.base_url}{path}", params=params, timeout=30)
        response.raise_for_status()
        return response.json()

    def _get_text(self, path: str) -> str:
        response = self.session.get(f"{self.base_url}{path}", timeout=30)
        response.raise_for_status()
        return response.text

    def get_repo(self, owner: str, repo: str) -> dict[str, Any]:
        return self._get(f"/repos/{owner}/{repo}")

    def get_workflow_runs(self, owner: str, repo: str, per_page: int = 50, created_after: datetime | None = None) -> list[dict[str, Any]]:
        params: dict[str, Any] = {"per_page": per_page}
        if created_after:
            params["created"] = f">{created_after.strftime('%Y-%m-%dT%H:%M:%SZ')}"
        return self._get(f"/repos/{owner}/{repo}/actions/runs", params=params).get("workflow_runs", [])

    def get_run_jobs(self, owner: str, repo: str, run_id: int) -> list[dict[str, Any]]:
        return self._get(f"/repos/{owner}/{repo}/actions/runs/{run_id}/jobs").get("jobs", [])

    def get_job_logs(self, owner: str, repo: str, job_id: int) -> str:
        # GitHub returns logs from a redirect location. requests follows it automatically.
        return self._get_text(f"/repos/{owner}/{repo}/actions/jobs/{job_id}/logs")

    def get_deployments(self, owner: str, repo: str, per_page: int = 30) -> list[dict[str, Any]]:
        return self._get(f"/repos/{owner}/{repo}/deployments", params={"per_page": per_page})

    def get_deployment_statuses(self, owner: str, repo: str, deployment_id: int) -> list[dict[str, Any]]:
        return self._get(f"/repos/{owner}/{repo}/deployments/{deployment_id}/statuses", params={"per_page": 10})

    @staticmethod
    def default_sync_cutoff(days: int) -> datetime:
        return datetime.utcnow() - timedelta(days=days)
