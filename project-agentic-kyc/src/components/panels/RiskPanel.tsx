import { useMemo } from "react";
import { TrendingUp } from "lucide-react";

export function RiskPanel({
  riskScore,
  signals,
  decision,
}: {
  riskScore: number;
  signals: string[];
  decision: string;
}) {
  const max = 100;
  const clamped = Math.min(max, Math.max(0, riskScore));
  const level = clamped < 25 ? "Low" : clamped < 60 ? "Moderate" : "High";
  const color =
    level === "Low"
      ? "var(--color-status-completed)"
      : level === "Moderate"
        ? "var(--color-status-waiting)"
        : "var(--color-status-error)";

  const R = 64;
  const C = 2 * Math.PI * R;
  const dash = useMemo(() => (clamped / max) * C, [clamped]);

  // Contribution breakdown (illustrative weights summing to risk)
  const contributions = useMemo(() => {
    const total = Math.max(1, clamped);
    return [
      { label: "AML Watchlist", value: Math.round(total * 0.55), color: "var(--color-status-error)" },
      { label: "Adverse Media", value: Math.round(total * 0.28), color: "var(--color-status-waiting)" },
      { label: "Jurisdiction", value: Math.round(total * 0.17), color: "var(--color-indigo)" },
    ];
  }, [clamped]);

  return (
    <div className="panel">
      <div className="panel-header">
        <span><span className="dot" /> Risk Intelligence</span>
        <span className="normal-case tracking-normal text-[11px] font-medium" style={{ color }}>
          {decision || "—"}
        </span>
      </div>

      <div className="p-5 space-y-5">
        <div className="flex items-center gap-5">
          <svg width={140} height={140} viewBox="0 0 160 160" className="shrink-0">
            <circle
              cx={80} cy={80} r={R}
              fill="none" strokeWidth={9}
              className="gauge-track"
            />
            <circle
              cx={80} cy={80} r={R}
              fill="none" strokeWidth={9}
              stroke={color}
              strokeLinecap="round"
              strokeDasharray={C}
              strokeDashoffset={C - dash}
              transform="rotate(-90 80 80)"
              className="gauge-fill"
            />
            <text x="80" y="76" textAnchor="middle" fill="currentColor"
              style={{ fontSize: 30, fontWeight: 700, fontFamily: "var(--font-mono)" }}>
              {clamped}
            </text>
            <text x="80" y="96" textAnchor="middle" fill="var(--color-muted-foreground)"
              style={{ fontSize: 10, letterSpacing: 1.2, fontWeight: 500 }}>
              RISK SCORE
            </text>
          </svg>

          <div className="flex-1 min-w-0 space-y-2.5">
            <div>
              <div className="text-[11px] uppercase tracking-wider text-muted-foreground font-medium">
                Risk Tier
              </div>
              <div className="text-lg font-semibold" style={{ color }}>{level}</div>
            </div>
            <div className="flex items-center gap-1.5 text-[12px] text-muted-foreground">
              <TrendingUp size={13} />
              <span>Confidence <span className="font-semibold text-foreground">94%</span></span>
            </div>
          </div>
        </div>

        {/* Risk contributions */}
        <div>
          <div className="text-[11px] uppercase tracking-wider text-muted-foreground font-medium mb-2">
            Risk Contributions
          </div>
          <div className="space-y-2">
            {contributions.map((c) => (
              <div key={c.label}>
                <div className="flex items-center justify-between text-[12px] mb-1">
                  <span className="text-foreground/85">{c.label}</span>
                  <span className="mono font-semibold">+{c.value}</span>
                </div>
                <div className="h-1.5 rounded-full bg-secondary overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{ width: `${Math.min(100, c.value * 2)}%`, background: c.color }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div>
          <div className="text-[11px] uppercase tracking-wider text-muted-foreground font-medium mb-2">
            Top Findings
          </div>
          <div className="flex flex-wrap gap-1.5">
            {signals.length === 0 ? (
              <span className="text-xs text-muted-foreground">No findings yet</span>
            ) : (
              signals.map((s, i) => (
                <span key={i} className="badge badge-signal">{s}</span>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
