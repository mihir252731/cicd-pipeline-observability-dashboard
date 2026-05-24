export type Repository = {
  id: number;
  owner: string;
  name: string;
  full_name: string;
  default_branch?: string | null;
  html_url?: string | null;
  is_active: boolean;
};

export type WorkflowRun = {
  id: number;
  github_run_id: number;
  repository_id: number;
  workflow_name?: string | null;
  status?: string | null;
  conclusion?: string | null;
  branch?: string | null;
  event?: string | null;
  actor_login?: string | null;
  commit_message?: string | null;
  html_url?: string | null;
  run_started_at?: string | null;
  updated_at?: string | null;
  duration_seconds?: number | null;
};

export type WorkflowListItem = {
  repository_id: number;
  workflow_name: string;
  workflow_id?: number | null;
};

export type FailureLog = {
  id: number;
  repository_id: number;
  workflow_run_id: number;
  category: string;
  summary?: string | null;
  raw_excerpt?: string | null;
  job_name?: string | null;
  branch?: string | null;
  workflow_name?: string | null;
  created_at: string;
};

export type Deployment = {
  id: number;
  repository_id: number;
  github_deployment_id: number;
  environment?: string | null;
  ref?: string | null;
  sha?: string | null;
  task?: string | null;
  creator_login?: string | null;
  state?: string | null;
  created_at_gh?: string | null;
  updated_at_gh?: string | null;
};

export type DashboardSummary = {
  total_repositories: number;
  total_runs: number;
  success_rate: number;
  failed_runs: number;
  average_runtime_seconds: number;
  recent_deployments: number;
  pipeline_health_score: number;
  status_breakdown: Record<string, number>;
  failure_category_breakdown: Record<string, number>;
  runtime_trend: Array<{ date: string; averageRuntime: number; runs: number }>;
  runs_by_workflow: Array<{ workflow: string; runs: number; failures: number; successes: number }>;
};
