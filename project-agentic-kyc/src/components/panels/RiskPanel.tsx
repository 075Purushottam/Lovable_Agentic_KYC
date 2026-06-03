import { useMemo } from "react";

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

  // gauge math
  const R = 70;
  const C = 2 * Math.PI * R;
  const dash = useMemo(() => (clamped / max) * C, [clamped]);

  return (
    <div className="panel">
      <div className="panel-header">
        <span><span className="dot" /> Risk Intelligence</span>
        <span className="normal-case tracking-normal text-[10px]">{decision || "—"}</span>
      </div>
      <div className="p-4">
        <div className="flex items-center gap-4">
          <svg width={160} height={160} viewBox="0 0 160 160">
            <circle
              cx={80} cy={80} r={R}
              fill="none" strokeWidth={10}
              className="gauge-track"
            />
            <circle
              cx={80} cy={80} r={R}
              fill="none" strokeWidth={10}
              stroke={color}
              strokeLinecap="round"
              strokeDasharray={C}
              strokeDashoffset={C - dash}
              transform="rotate(-90 80 80)"
              className="gauge-fill"
              style={{ color }}
            />
            <text x="80" y="78" textAnchor="middle" fill="currentColor"
              style={{ fontSize: 36, fontWeight: 700, fontFamily: "var(--font-mono)" }}>
              {clamped}
            </text>
            <text x="80" y="100" textAnchor="middle" fill="var(--color-muted-foreground)"
              style={{ fontSize: 10, letterSpacing: 2 }}>
              {level.toUpperCase()} RISK
            </text>
          </svg>
          <div className="flex-1 space-y-2">
            <div className="text-[10px] mono uppercase tracking-widest text-muted-foreground">
              Active signals
            </div>
            <div className="flex flex-wrap gap-1.5">
              {signals.length === 0 ? (
                <span className="text-xs text-muted-foreground">No signals yet</span>
              ) : (
                signals.map((s, i) => (
                  <span key={i} className="badge badge-signal">{s}</span>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
