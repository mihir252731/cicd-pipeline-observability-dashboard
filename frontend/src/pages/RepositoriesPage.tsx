import { useState } from "react";
import { dashboardApi } from "../api";
import type { Repository } from "../types";
import { EmptyState } from "../components/EmptyState";

type Props = {
  repos: Repository[];
  onRefresh: () => Promise<void>;
};

export function RepositoriesPage({ repos, onRefresh }: Props) {
  const [owner, setOwner] = useState("");
  const [name, setName] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setSubmitting(true);
    setMessage(null);
    try {
      await dashboardApi.addRepo(owner.trim(), name.trim());
      setOwner("");
      setName("");
      setMessage("Repository added and synced.");
      await onRefresh();
    } catch {
      setMessage("Unable to add repository. Confirm the repo exists and the GitHub token has access.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">
      <form onSubmit={handleSubmit} className="grid gap-4 rounded-3xl border border-white/10 bg-slate/80 p-6 shadow-panel md:grid-cols-[1fr_1fr_auto]">
        <div>
          <label className="mb-2 block text-sm text-slate-300">Owner</label>
          <input value={owner} onChange={(event) => setOwner(event.target.value)} placeholder="your-github-username" className="w-full rounded-2xl border border-white/10 bg-ink px-4 py-3 text-white outline-none" />
        </div>
        <div>
          <label className="mb-2 block text-sm text-slate-300">Repository</label>
          <input value={name} onChange={(event) => setName(event.target.value)} placeholder="inventory-project" className="w-full rounded-2xl border border-white/10 bg-ink px-4 py-3 text-white outline-none" />
        </div>
        <button type="submit" disabled={submitting} className="rounded-2xl bg-mint px-5 py-3 font-semibold text-ink transition hover:opacity-90 disabled:opacity-50">
          {submitting ? "Adding..." : "Connect Repository"}
        </button>
      </form>
      {message ? <p className="text-sm text-slate-300">{message}</p> : null}
      {repos.length ? (
        <div className="grid gap-4 md:grid-cols-2">
          {repos.map((repo) => (
            <a key={repo.id} href={repo.html_url ?? "#"} target="_blank" rel="noreferrer" className="rounded-3xl border border-white/10 bg-white/5 p-5 shadow-panel">
              <p className="text-xs uppercase tracking-[0.35em] text-sky/70">Connected Repo</p>
              <h3 className="mt-3 text-2xl font-semibold text-white">{repo.full_name}</h3>
              <p className="mt-2 text-sm text-slate-300">Default branch: {repo.default_branch ?? "unknown"}</p>
            </a>
          ))}
        </div>
      ) : (
        <EmptyState title="No repositories connected" description="Add your own GitHub repositories to start ingesting workflow runs and deployment history." />
      )}
    </div>
  );
}
