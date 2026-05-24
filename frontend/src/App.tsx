import { useEffect, useState } from "react";
import { Route, Routes, useLocation } from "react-router-dom";
import { dashboardApi } from "./api";
import { EmptyState } from "./components/EmptyState";
import { FiltersBar } from "./components/FiltersBar";
import { Layout } from "./components/Layout";
import { LoadingState } from "./components/LoadingState";
import { SectionHeader } from "./components/SectionHeader";
import { DashboardPage } from "./pages/DashboardPage";
import { DeploymentHistoryPage } from "./pages/DeploymentHistoryPage";
import { FailureLogsPage } from "./pages/FailureLogsPage";
import { PipelineHealthPage } from "./pages/PipelineHealthPage";
import { RepositoriesPage } from "./pages/RepositoriesPage";
import { WorkflowRunsPage } from "./pages/WorkflowRunsPage";
import { useDashboardData, type Filters } from "./hooks/useDashboardData";
import type { WorkflowRun } from "./types";

const pageMeta: Record<string, { eyebrow: string; title: string; description: string }> = {
  "/": {
    eyebrow: "Overview",
    title: "Pipeline Performance At A Glance",
    description: "Track workflow success rates, failure signatures, runtime trends, and deployment visibility from a single command center.",
  },
  "/repositories": {
    eyebrow: "Repositories",
    title: "Connect GitHub Repositories",
    description: "Add your own repositories so the backend can monitor GitHub Actions workflow runs, logs, and deployments.",
  },
  "/workflow-runs": {
    eyebrow: "Workflow Runs",
    title: "Inspect Build And CI History",
    description: "Review recent workflow executions across branches, workflows, and outcome states.",
  },
  "/failure-logs": {
    eyebrow: "Failure Logs",
    title: "Root-Cause Faster",
    description: "Grouped failure reasons and extracted log snippets shorten the path from red pipeline to actionable fix.",
  },
  "/deployment-history": {
    eyebrow: "Deployments",
    title: "Review Deployment Activity",
    description: "Surface environment deployments and state changes so CI and release visibility stay in one place.",
  },
  "/pipeline-health": {
    eyebrow: "Health",
    title: "Assess Pipeline Health",
    description: "Use aggregate metrics to understand reliability, speed, and overall delivery health.",
  },
};

export default function App() {
  const [filters, setFilters] = useState<Filters>({});
  const [syncMessage, setSyncMessage] = useState<string | null>(null);
  const [runs, setRuns] = useState<WorkflowRun[]>([]);
  const [refreshIndex, setRefreshIndex] = useState(0);
  const { repos, workflows, summary, failures, deployments, loading, error } = useDashboardData(filters, refreshIndex);
  const location = useLocation();
  const meta = pageMeta[location.pathname] ?? pageMeta["/"];

  async function refreshRuns(currentFilters: Filters, repoId?: number) {
    if (!repoId) {
      setRuns([]);
      return;
    }
    const data = await dashboardApi.getWorkflowRuns(repoId, {
      branch: currentFilters.branch,
      workflow: currentFilters.workflow,
      status: currentFilters.status,
      limit: 100,
    });
    setRuns(data);
  }

  useEffect(() => {
    refreshRuns(filters, filters.repoId).catch(() => setRuns([]));
  }, [filters, refreshIndex]);

  async function handleSync() {
    const response = await dashboardApi.sync();
    setSyncMessage(response.message);
    setRefreshIndex((value) => value + 1);
  }

  return (
    <Layout>
      <SectionHeader
        eyebrow={meta.eyebrow}
        title={meta.title}
        description={meta.description}
        action={
          <button onClick={handleSync} className="rounded-2xl bg-sky px-5 py-3 font-semibold text-ink transition hover:opacity-90">
            Sync Now
          </button>
        }
      />
      <div className="space-y-6">
        <FiltersBar repos={repos} workflows={workflows} filters={filters} onChange={setFilters} />
        {syncMessage ? <p className="text-sm text-slate-300">{syncMessage}</p> : null}
        {loading ? <LoadingState /> : null}
        {!loading && error ? <EmptyState title="Data source unavailable" description={error} /> : null}
        {!loading && !error ? (
          <Routes>
            <Route path="/" element={<DashboardPage summary={summary} failures={failures} />} />
            <Route path="/repositories" element={<RepositoriesPage repos={repos} onRefresh={async () => setRefreshIndex((value) => value + 1)} />} />
            <Route path="/workflow-runs" element={<WorkflowRunsPage repos={repos} runs={runs} />} />
            <Route path="/failure-logs" element={<FailureLogsPage failures={failures} />} />
            <Route path="/deployment-history" element={<DeploymentHistoryPage deployments={deployments} repos={repos} />} />
            <Route path="/pipeline-health" element={<PipelineHealthPage summary={summary} />} />
          </Routes>
        ) : null}
      </div>
    </Layout>
  );
}
