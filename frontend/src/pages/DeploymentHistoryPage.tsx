import type { Deployment, Repository } from "../types";
import { EmptyState } from "../components/EmptyState";

type Props = {
  deployments: Deployment[];
  repos: Repository[];
};

export function DeploymentHistoryPage({ deployments, repos }: Props) {
  if (!deployments.length) {
    return <EmptyState title="No deployments found" description="Deployment history will show here for repositories that use the GitHub deployments API." />;
  }

  return (
    <div className="grid gap-4 xl:grid-cols-2">
      {deployments.map((deployment) => (
        <article key={deployment.id} className="rounded-3xl border border-white/10 bg-slate/80 p-5 shadow-panel">
          <div className="flex items-center justify-between gap-3">
            <p className="text-xs uppercase tracking-[0.35em] text-sky/70">
              {repos.find((repo) => repo.id === deployment.repository_id)?.full_name ?? deployment.repository_id}
            </p>
            <span className={`rounded-full px-3 py-1 text-xs font-semibold ${deployment.state === "success" ? "bg-mint text-ink" : deployment.state === "failure" ? "bg-coral text-white" : "bg-gold text-ink"}`}>
              {deployment.state ?? "unknown"}
            </span>
          </div>
          <h3 className="mt-3 text-2xl font-semibold text-white">{deployment.environment ?? "No environment set"}</h3>
          <div className="mt-4 grid gap-2 text-sm text-slate-300">
            <p>Ref: {deployment.ref ?? "-"}</p>
            <p>SHA: {deployment.sha?.slice(0, 8) ?? "-"}</p>
            <p>Task: {deployment.task ?? "-"}</p>
            <p>Actor: {deployment.creator_login ?? "-"}</p>
            <p>Created: {deployment.created_at_gh ? new Date(deployment.created_at_gh).toLocaleString() : "-"}</p>
          </div>
        </article>
      ))}
    </div>
  );
}
