import type { Repository, WorkflowRun } from "../types";
import { EmptyState } from "../components/EmptyState";

type Props = {
  repos: Repository[];
  runs: WorkflowRun[];
};

export function WorkflowRunsPage({ repos, runs }: Props) {
  if (!runs.length) {
    return <EmptyState title="No workflow runs found" description="Sync repositories to populate workflow history." />;
  }

  return (
    <div className="overflow-hidden rounded-3xl border border-white/10 bg-slate/80 shadow-panel">
      <div className="overflow-x-auto">
        <table className="min-w-full text-left">
          <thead className="bg-white/5 text-xs uppercase tracking-[0.25em] text-slate-300">
            <tr>
              <th className="px-5 py-4">Repository</th>
              <th className="px-5 py-4">Workflow</th>
              <th className="px-5 py-4">Commit</th>
              <th className="px-5 py-4">Branch</th>
              <th className="px-5 py-4">Status</th>
              <th className="px-5 py-4">Runtime</th>
              <th className="px-5 py-4">Started</th>
            </tr>
          </thead>
          <tbody>
            {runs.map((run) => (
              <tr key={run.id} className="border-t border-white/10">
                <td className="px-5 py-4 text-sm text-white">{repos.find((repo) => repo.id === run.repository_id)?.full_name ?? run.repository_id}</td>
                <td className="px-5 py-4 text-sm text-white">
                  <a href={run.html_url ?? "#"} target="_blank" rel="noreferrer" className="hover:text-sky">
                    {run.workflow_name ?? "Unknown workflow"}
                  </a>
                </td>
                <td className="px-5 py-4 text-sm text-slate-300">
                  <div className="max-w-xs">
                    <p className="truncate text-white">{run.commit_message ?? "-"}</p>
                    <p className="mt-1 text-xs text-slate-400">{run.actor_login ?? "-"}</p>
                  </div>
                </td>
                <td className="px-5 py-4 text-sm text-slate-300">{run.branch ?? "-"}</td>
                <td className="px-5 py-4 text-sm">
                  <span className={`rounded-full px-3 py-1 ${run.conclusion === "success" ? "bg-mint text-ink" : run.conclusion === "failure" ? "bg-coral text-white" : "bg-gold text-ink"}`}>
                    {run.conclusion ?? run.status ?? "unknown"}
                  </span>
                </td>
                <td className="px-5 py-4 text-sm text-slate-300">{run.duration_seconds ? `${Math.round(run.duration_seconds)} sec` : "-"}</td>
                <td className="px-5 py-4 text-sm text-slate-300">{run.run_started_at ? new Date(run.run_started_at).toLocaleString() : "-"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
