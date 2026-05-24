import { Activity, AlertTriangle, Boxes, Database, GitBranch, Rocket } from "lucide-react";
import { NavLink } from "react-router-dom";
import type { PropsWithChildren } from "react";

const navItems = [
  { to: "/", label: "Dashboard", icon: Activity },
  { to: "/repositories", label: "Repositories", icon: Database },
  { to: "/workflow-runs", label: "Workflow Runs", icon: GitBranch },
  { to: "/failure-logs", label: "Failure Logs", icon: AlertTriangle },
  { to: "/deployment-history", label: "Deployment History", icon: Rocket },
  { to: "/pipeline-health", label: "Pipeline Health", icon: Boxes },
];

export function Layout({ children }: PropsWithChildren) {
  return (
    <div className="min-h-screen bg-grid text-white">
      <div className="mx-auto flex min-h-screen max-w-7xl gap-6 px-4 py-6 lg:px-6">
        <aside className="hidden w-72 shrink-0 rounded-3xl border border-white/10 bg-ink/80 p-5 shadow-panel backdrop-blur lg:block">
          <div className="mb-8">
            <p className="text-xs uppercase tracking-[0.35em] text-mint/70">Platform Engineering</p>
            <h1 className="mt-3 text-3xl font-semibold leading-tight">CI/CD Pipeline Observability</h1>
            <p className="mt-3 text-sm text-slate-300">
              Monitor GitHub Actions runs, deployment history, and failure patterns from one dashboard.
            </p>
          </div>
          <nav className="space-y-2">
            {navItems.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-2xl px-4 py-3 text-sm transition ${
                    isActive ? "bg-mint text-ink" : "bg-white/5 text-slate-200 hover:bg-white/10"
                  }`
                }
              >
                <Icon size={18} />
                <span>{label}</span>
              </NavLink>
            ))}
          </nav>
        </aside>
        <main className="flex-1">{children}</main>
      </div>
      <nav className="sticky bottom-0 z-20 border-t border-white/10 bg-ink/90 p-3 backdrop-blur lg:hidden">
        <div className="mx-auto grid max-w-7xl grid-cols-3 gap-2">
          {navItems.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `flex flex-col items-center rounded-2xl px-2 py-3 text-xs ${
                  isActive ? "bg-mint text-ink" : "bg-white/5 text-slate-200"
                }`
              }
            >
              <Icon size={16} />
              <span className="mt-1 text-center">{label}</span>
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  );
}
