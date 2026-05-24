import type { FailureLog } from "../types";
import { EmptyState } from "../components/EmptyState";

type Props = {
  failures: FailureLog[];
};

export function FailureLogsPage({ failures }: Props) {
  if (!failures.length) {
    return <EmptyState title="No failure logs" description="Failed job logs will appear here after the first failing run is ingested." />;
  }

  return (
    <div className="space-y-4">
      {failures.map((failure) => (
        <article key={failure.id} className="rounded-3xl border border-white/10 bg-slate/80 p-5 shadow-panel">
          <div className="flex flex-wrap items-center gap-3">
            <span className="rounded-full bg-coral px-3 py-1 text-xs font-semibold text-white">{failure.category}</span>
            <span className="rounded-full bg-white/10 px-3 py-1 text-xs text-slate-300">{failure.workflow_name ?? "Unknown workflow"}</span>
            <span className="rounded-full bg-white/10 px-3 py-1 text-xs text-slate-300">{failure.branch ?? "Unknown branch"}</span>
          </div>
          <h3 className="mt-4 text-xl font-semibold text-white">{failure.job_name ?? "Failed job"}</h3>
          <p className="mt-2 text-sm text-slate-300">{failure.summary}</p>
          <pre className="mt-4 overflow-x-auto rounded-2xl bg-ink p-4 text-sm leading-6 text-slate-200 whitespace-pre-wrap">
            {failure.raw_excerpt}
          </pre>
        </article>
      ))}
    </div>
  );
}
