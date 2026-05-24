from sqlalchemy import select
from sqlalchemy.orm import Session

from app.github_client import GitHubClient
from app.models import Repository
from app.schemas import RepositoryCreate


def add_repository(db: Session, payload: RepositoryCreate) -> Repository:
    full_name = f"{payload.owner}/{payload.name}"
    existing = db.scalar(select(Repository).where(Repository.full_name == full_name))
    if existing:
        return existing

    client = GitHubClient()
    repo_data = client.get_repo(payload.owner, payload.name)
    repository = Repository(
        owner=repo_data["owner"]["login"],
        name=repo_data["name"],
        full_name=repo_data["full_name"],
        default_branch=repo_data.get("default_branch"),
        html_url=repo_data.get("html_url"),
    )
    db.add(repository)
    db.commit()
    db.refresh(repository)
    return repository
