type Props = {
  label: string;
  value: string;
  accent?: "mint" | "coral" | "gold" | "sky";
  subtext?: string;
};

const accentClasses = {
  mint: "from-mint/25 to-mint/5 border-mint/20",
  coral: "from-coral/25 to-coral/5 border-coral/20",
  gold: "from-gold/25 to-gold/5 border-gold/20",
  sky: "from-sky/25 to-sky/5 border-sky/20",
};

export function StatCard({ label, value, accent = "sky", subtext }: Props) {
  return (
    <div className={`rounded-3xl border bg-gradient-to-br p-5 shadow-panel ${accentClasses[accent]}`}>
      <p className="text-sm uppercase tracking-[0.2em] text-slate-300">{label}</p>
      <p className="mt-4 text-4xl font-semibold text-white">{value}</p>
      {subtext ? <p className="mt-2 text-sm text-slate-300">{subtext}</p> : null}
    </div>
  );
}
