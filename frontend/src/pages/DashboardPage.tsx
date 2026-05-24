import { Bar, BarChart, CartesianGrid, Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis, AreaChart, Area } from "recharts";
import type { DashboardSummary, FailureLog } from "../types";
import { EmptyState } from "../components/EmptyState";
import { StatCard } from "../components/StatCard";

type Props = {
  summary: DashboardSummary;
  failures: FailureLog[];
};

const colors = ["#8ef0c7", "#ff7b72", "#f6c453", "#6ecbff", "#b0b9c8"];

export function DashboardPage({ summary, failures }: Props) {
  const statusData = Object.entries(summary.status_breakdown).map(([name, value]) => ({ name, value }));
  const failureData = Object.entries(summary.failure_category_breakdown).map(([name, value]) => ({ name, value }));

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Repositories" value={String(summary.total_repositories)} accent="sky" />
        <StatCard label="Workflow Runs" value={String(summary.total_runs)} accent="mint" />
        <StatCard label="Success Rate" value={`${summary.success_rate}%`} accent="gold" />
        <StatCard label="Pipeline Health" value={`${summary.pipeline_health_score}`} accent="coral" subtext="Composite score based on failures and run health" />
      </div>
      <div className="grid gap-6 xl:grid-cols-[1.4fr_1fr]">
        <div className="rounded-3xl border border-white/10 bg-slate/80 p-5 shadow-panel">
          <h3 className="text-xl font-semibold text-white">Average Runtime Trend</h3>
          <p className="mt-2 text-sm text-slate-300">Track daily average build runtime and run count.</p>
          <div className="mt-6 h-80">
            <ResponsiveContainer>
              <AreaChart data={summary.runtime_trend}>
                <defs>
                  <linearGradient id="runtime" x1="0" x2="0" y1="0" y2="1">
                    <stop offset="0%" stopColor="#6ecbff" stopOpacity={0.9} />
                    <stop offset="100%" stopColor="#6ecbff" stopOpacity={0.1} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="rgba(255,255,255,0.08)" vertical={false} />
                <XAxis dataKey="date" stroke="#b0b9c8" />
                <YAxis stroke="#b0b9c8" />
                <Tooltip />
                <Area type="monotone" dataKey="averageRuntime" stroke="#6ecbff" fill="url(#runtime)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="rounded-3xl border border-white/10 bg-slate/80 p-5 shadow-panel">
          <h3 className="text-xl font-semibold text-white">Status Breakdown</h3>
          <p className="mt-2 text-sm text-slate-300">Quick view of workflow outcomes.</p>
          <div className="mt-6 h-80">
            <ResponsiveContainer>
              <PieChart>
                <Pie data={statusData} dataKey="value" nameKey="name" innerRadius={68} outerRadius={110}>
                  {statusData.map((entry, index) => (
                    <Cell key={entry.name} fill={colors[index % colors.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
      <div className="grid gap-6 xl:grid-cols-[1.2fr_1fr]">
        <div className="rounded-3xl border border-white/10 bg-slate/80 p-5 shadow-panel">
          <h3 className="text-xl font-semibold text-white">Workflow Reliability</h3>
          <p className="mt-2 text-sm text-slate-300">Compare successes and failures across workflows.</p>
          <div className="mt-6 h-80">
            <ResponsiveContainer>
              <BarChart data={summary.runs_by_workflow}>
                <CartesianGrid stroke="rgba(255,255,255,0.08)" vertical={false} />
                <XAxis dataKey="workflow" stroke="#b0b9c8" />
                <YAxis stroke="#b0b9c8" />
                <Tooltip />
                <Legend />
                <Bar dataKey="successes" fill="#8ef0c7" radius={[8, 8, 0, 0]} />
                <Bar dataKey="failures" fill="#ff7b72" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="rounded-3xl border border-white/10 bg-slate/80 p-5 shadow-panel">
          <h3 className="text-xl font-semibold text-white">Failure Categories</h3>
          <p className="mt-2 text-sm text-slate-300">Grouped error signatures for faster root-cause analysis.</p>
          {failureData.length ? (
            <div className="mt-6 space-y-3">
              {failureData.map((item, index) => (
                <div key={item.name} className="rounded-2xl border border-white/10 bg-white/5 p-4">
                  <div className="flex items-center justify-between gap-4">
                    <span className="text-sm text-white">{item.name}</span>
                    <span className="rounded-full px-3 py-1 text-xs font-semibold" style={{ backgroundColor: colors[index % colors.length], color: "#0b1320" }}>
                      {item.value}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="mt-6">
              <EmptyState title="No failures yet" description="Once failed jobs are ingested, categorized signatures will show here." />
            </div>
          )}
        </div>
      </div>
      <div className="rounded-3xl border border-white/10 bg-slate/80 p-5 shadow-panel">
        <h3 className="text-xl font-semibold text-white">Latest Failure Excerpts</h3>
        <div className="mt-5 grid gap-4 lg:grid-cols-2">
          {failures.slice(0, 4).map((failure) => (
            <article key={failure.id} className="rounded-2xl border border-coral/20 bg-coral/10 p-4">
              <div className="flex items-center justify-between gap-3">
                <span className="rounded-full bg-coral px-3 py-1 text-xs font-semibold text-ink">{failure.category}</span>
                <span className="text-xs text-slate-300">{new Date(failure.created_at).toLocaleString()}</span>
              </div>
              <h4 className="mt-3 text-lg font-semibold text-white">{failure.job_name ?? "Failed job"}</h4>
              <p className="mt-2 text-sm text-slate-200 whitespace-pre-line">{failure.raw_excerpt}</p>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}
