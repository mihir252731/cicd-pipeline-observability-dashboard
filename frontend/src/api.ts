import axios from "axios";
import type {
  DashboardSummary,
  Deployment,
  FailureLog,
  Repository,
  WorkflowListItem,
  WorkflowRun,
} from "./types";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8000",
});

export const dashboardApi = {
  async getRepos() {
    const { data } = await api.get<Repository[]>("/api/repos");
    return data;
  },
  async addRepo(owner: string, name: string) {
    const { data } = await api.post<Repository>("/api/repos/add", { owner, name });
    return data;
  },
  async getWorkflows() {
    const { data } = await api.get<WorkflowListItem[]>("/api/workflows");
    return data;
  },
  async getWorkflowRuns(repoId: number, params?: Record<string, string | number | undefined>) {
    const { data } = await api.get<WorkflowRun[]>(`/api/workflows/${repoId}/runs`, { params });
    return data;
  },
  async getSummary(params?: Record<string, string | number | undefined>) {
    const { data } = await api.get<DashboardSummary>("/api/metrics/summary", { params });
    return data;
  },
  async getFailures(params?: Record<string, string | number | undefined>) {
    const { data } = await api.get<FailureLog[]>("/api/failures", { params });
    return data;
  },
  async getDeployments(params?: Record<string, string | number | undefined>) {
    const { data } = await api.get<Deployment[]>("/api/deployments", { params });
    return data;
  },
  async sync() {
    const { data } = await api.post<{ message: string }>("/api/sync");
    return data;
  },
};
