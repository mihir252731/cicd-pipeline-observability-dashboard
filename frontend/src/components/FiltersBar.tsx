import type { Repository, WorkflowListItem } from "../types";
import type { Filters } from "../hooks/useDashboardData";

type Props = {
  repos: Repository[];
  workflows: WorkflowListItem[];
  filters: Filters;
  onChange: (filters: Filters) => void;
};

export function FiltersBar({ repos, workflows, filters, onChange }: Props) {
  const filteredWorkflows = filters.repoId
    ? workflows.filter((workflow) => workflow.repository_id === filters.repoId)
    : workflows;

  return (
    <div className="grid gap-4 rounded-3xl border border-white/10 bg-white/5 p-4 md:grid-cols-4">
      <label className="space-y-2 text-sm">
        <span className="text-slate-300">Repository</span>
        <select
          value={filters.repoId ?? ""}
          onChange={(event) =>
            onChange({ ...filters, repoId: event.target.value ? Number(event.target.value) : undefined, workflow: undefined })
          }
          className="w-full rounded-2xl border border-white/10 bg-ink px-3 py-2 text-white outline-none"
        >
          <option value="">All repositories</option>
          {repos.map((repo) => (
            <option key={repo.id} value={repo.id}>
              {repo.full_name}
            </option>
          ))}
        </select>
      </label>
      <label className="space-y-2 text-sm">
        <span className="text-slate-300">Workflow</span>
        <select
          value={filters.workflow ?? ""}
          onChange={(event) => onChange({ ...filters, workflow: event.target.value || undefined })}
          className="w-full rounded-2xl border border-white/10 bg-ink px-3 py-2 text-white outline-none"
        >
          <option value="">All workflows</option>
          {filteredWorkflows.map((workflow) => (
            <option key={`${workflow.repository_id}-${workflow.workflow_name}`} value={workflow.workflow_name}>
              {workflow.workflow_name}
            </option>
          ))}
        </select>
      </label>
      <label className="space-y-2 text-sm">
        <span className="text-slate-300">Branch</span>
        <input
          value={filters.branch ?? ""}
          onChange={(event) => onChange({ ...filters, branch: event.target.value || undefined })}
          placeholder="main"
          className="w-full rounded-2xl border border-white/10 bg-ink px-3 py-2 text-white outline-none"
        />
      </label>
      <label className="space-y-2 text-sm">
        <span className="text-slate-300">Status</span>
        <select
          value={filters.status ?? ""}
          onChange={(event) => onChange({ ...filters, status: event.target.value || undefined })}
          className="w-full rounded-2xl border border-white/10 bg-ink px-3 py-2 text-white outline-none"
        >
          <option value="">Any status</option>
          <option value="success">success</option>
          <option value="failure">failure</option>
          <option value="cancelled">cancelled</option>
          <option value="in_progress">in_progress</option>
          <option value="completed">completed</option>
        </select>
      </label>
    </div>
  );
}
