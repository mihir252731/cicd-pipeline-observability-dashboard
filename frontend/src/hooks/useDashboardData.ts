import { useEffect, useState } from "react";
import { dashboardApi } from "../api";
import type {
  DashboardSummary,
  Deployment,
  FailureLog,
  Repository,
  WorkflowListItem,
} from "../types";

export type Filters = {
  repoId?: number;
  branch?: string;
  workflow?: string;
  status?: string;
};

const defaultSummary: DashboardSummary = {
  total_repositories: 0,
  total_runs: 0,
  success_rate: 0,
  failed_runs: 0,
  average_runtime_seconds: 0,
  recent_deployments: 0,
  pipeline_health_score: 0,
  status_breakdown: {},
  failure_category_breakdown: {},
  runtime_trend: [],
  runs_by_workflow: [],
};

export function useDashboardData(filters: Filters, refreshIndex = 0) {
  const [repos, setRepos] = useState<Repository[]>([]);
  const [workflows, setWorkflows] = useState<WorkflowListItem[]>([]);
  const [summary, setSummary] = useState<DashboardSummary>(defaultSummary);
  const [failures, setFailures] = useState<FailureLog[]>([]);
  const [deployments, setDeployments] = useState<Deployment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      setError(null);
      try {
        const params = {
          repo_id: filters.repoId,
          branch: filters.branch || undefined,
          workflow: filters.workflow || undefined,
          status: filters.status || undefined,
        };
        const [reposData, workflowsData, summaryData, failuresData, deploymentsData] = await Promise.all([
          dashboardApi.getRepos(),
          dashboardApi.getWorkflows(),
          dashboardApi.getSummary(params),
          dashboardApi.getFailures(params),
          dashboardApi.getDeployments({ repo_id: filters.repoId }),
        ]);
        if (!active) {
          return;
        }
        setRepos(reposData);
        setWorkflows(workflowsData);
        setSummary(summaryData);
        setFailures(failuresData);
        setDeployments(deploymentsData);
      } catch (err) {
        if (active) {
          setError("Unable to load dashboard data. Check the backend and GitHub token.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    load();
    return () => {
      active = false;
    };
  }, [filters.branch, filters.repoId, filters.status, filters.workflow, refreshIndex]);

  return { repos, workflows, summary, failures, deployments, loading, error };
}
