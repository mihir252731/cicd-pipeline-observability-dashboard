# CI/CD Pipeline Observability Dashboard

CI/CD Pipeline Observability Dashboard is a full-stack project that monitors GitHub Actions workflows, build failures, deployment history, runtime trends, and overall pipeline health from one dashboard.

## Tech Stack

- Backend: Python, FastAPI, SQLAlchemy, PostgreSQL, APScheduler
- Frontend: React, TypeScript, Vite, Tailwind CSS, Axios, Recharts
- Infra: Docker Compose, Terraform
- APIs: GitHub REST API for Actions workflow runs, jobs, logs, and deployments

## Features

- Connect one or more GitHub repositories
- Fetch and store GitHub Actions workflow runs
- Track build success and failure rates
- Track deployment history
- Show average build runtime
- Show failed job logs
- Classify failure reasons
- Visualize pipeline health
- Filter by repository, branch, workflow, and status

## Project Structure

- `backend/` FastAPI application
- `frontend/` React dashboard
- `terraform/` starter AWS infrastructure template
- `docker-compose.yml` local stack orchestration

## Quick Start

1. Optionally copy `backend/.env.example` to `backend/.env` and `frontend/.env.example` to `frontend/.env` for local non-Docker runs.
2. Export a GitHub token in your shell or set `GITHUB_TOKEN` in your environment.
3. Run `docker compose up --build`.

Backend runs on `http://localhost:8000`.
Frontend runs on `http://localhost:3000`.

## Environment Variables

Backend:

- `DATABASE_URL`
- `GITHUB_TOKEN`
- `GITHUB_API_URL`
- `POLL_INTERVAL_MINUTES`
- `DEFAULT_SYNC_DAYS`
- `CORS_ORIGINS`

Frontend:

- `VITE_API_BASE_URL`

Recommended GitHub token scopes:

- Fine-grained token with repository read access, Actions read access, and deployments read access for the repos you want to monitor
- Or a classic token with `repo` scope for private repositories

## API Overview

- `POST /api/repos/add`
- `GET /api/repos`
- `GET /api/workflows`
- `GET /api/workflows/{repoId}/runs`
- `GET /api/metrics/summary`
- `GET /api/failures`
- `GET /api/deployments`

## Notes

- The app is designed to monitor your own repositories using a GitHub personal access token with repository and Actions read access.
- Terraform is intentionally simple and can be extended later for a complete deployment pipeline.
