import { Gauge, ShieldAlert, TimerReset, Workflow } from "lucide-react";
import type { DashboardSummary } from "../types";

type Props = {
  summary: DashboardSummary;
};

const cards = [
  {
    label: "Pipeline Health Score",
    icon: Gauge,
    key: "pipeline_health_score",
    formatter: (value: number) => `${value}/100`,
    description: "Composite score balancing success rate, recent failures, and failure diversity.",
  },
  {
    label: "Failed Runs",
    icon: ShieldAlert,
    key: "failed_runs",
    formatter: (value: number) => `${value}`,
    description: "Recent failures that need attention.",
  },
  {
    label: "Average Runtime",
    icon: TimerReset,
    key: "average_runtime_seconds",
    formatter: (value: number) => `${Math.round(value)} sec`,
    description: "Mean runtime across the filtered workflows.",
  },
  {
    label: "Tracked Runs",
    icon: Workflow,
    key: "total_runs",
    formatter: (value: number) => `${value}`,
    description: "Workflow executions available in the dashboard.",
  },
] as const;

export function PipelineHealthPage({ summary }: Props) {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      {cards.map((card) => {
        const Icon = card.icon;
        const value = Number(summary[card.key]);
        return (
          <div key={card.label} className="rounded-3xl border border-white/10 bg-slate/80 p-6 shadow-panel">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-semibold text-white">{card.label}</h3>
              <Icon className="text-sky" size={22} />
            </div>
            <p className="mt-4 text-4xl font-semibold text-white">{card.formatter(value)}</p>
            <p className="mt-3 text-sm text-slate-300">{card.description}</p>
          </div>
        );
      })}
    </div>
  );
}
