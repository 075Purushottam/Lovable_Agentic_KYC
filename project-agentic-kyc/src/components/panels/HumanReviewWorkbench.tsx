import { CheckCircle2, XCircle, AlertTriangle, Clock } from "lucide-react";

interface PendingReview {
  caseId: string;
  riskScore: number;
  signals: string[];
}

export function HumanReviewWorkbench({
  pendingReview,
  onApprove,
  onReject,
  onEscalate,
}: {
  pendingReview: PendingReview | null;
  onApprove: () => void;
  onReject: () => void;
  onEscalate: () => void;
}) {
  const has = Boolean(pendingReview);

  return (
    <div className="panel">
      <div className="panel-header">
        <span>
          <span
            className="dot"
            style={{
              background: has ? "var(--color-status-waiting)" : "var(--color-status-idle)",
            }}
          />
          Human Review Queue
        </span>
        <span
          className="normal-case tracking-normal text-[11px] font-medium"
          style={{ color: has ? "var(--color-status-waiting)" : "var(--color-muted-foreground)" }}
        >
          {has ? "1 awaiting decision" : "empty"}
        </span>
      </div>
      <div className="p-4">
        {has ? (
          <div className="space-y-4 animate-fade-in">
            <div
              className="rounded-lg p-3 flex items-start gap-2.5"
              style={{
                background: "color-mix(in oklab, var(--color-status-waiting) 8%, white)",
                border: "1px solid color-mix(in oklab, var(--color-status-waiting) 28%, var(--color-panel-border))",
              }}
            >
              <Clock size={15} style={{ color: "var(--color-status-waiting)" }} className="mt-0.5 shrink-0" />
              <div className="text-[12.5px] text-foreground/85 leading-snug">
                Analyst decision required. Risk model flagged this case for manual review.
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              <Stat label="Case ID" value={pendingReview!.caseId} mono />
              <Stat
                label="Risk Score"
                value={String(pendingReview!.riskScore)}
                color="var(--color-status-waiting)"
                bold
              />
              <Stat label="Status" value="Awaiting" color="var(--color-status-waiting)" />
            </div>

            <div>
              <div className="text-[10.5px] uppercase tracking-wider text-muted-foreground font-medium mb-1.5">
                Risk Signals
              </div>
              <div className="flex flex-wrap gap-1.5">
                {pendingReview!.signals.map((s, i) => (
                  <span key={i} className="badge badge-signal">{s}</span>
                ))}
              </div>
            </div>

            <div className="flex gap-2 pt-1">
              <button className="btn-ghost btn-approve flex-1 justify-center" onClick={onApprove}>
                <CheckCircle2 size={14} /> Approve
              </button>
              <button className="btn-ghost btn-escalate flex-1 justify-center" onClick={onEscalate}>
                <AlertTriangle size={14} /> Escalate
              </button>
              <button className="btn-ghost btn-reject flex-1 justify-center" onClick={onReject}>
                <XCircle size={14} /> Reject
              </button>
            </div>
          </div>
        ) : (
          <div className="text-[12.5px] text-muted-foreground py-3 leading-relaxed">
            No pending reviews. Cases requiring analyst judgment will appear here.
          </div>
        )}
      </div>
    </div>
  );
}

function Stat({
  label,
  value,
  color,
  mono,
  bold,
}: {
  label: string;
  value: string;
  color?: string;
  mono?: boolean;
  bold?: boolean;
}) {
  return (
    <div
      className="rounded-md px-3 py-2 bg-secondary border border-[color:var(--color-panel-border)]"
    >
      <div className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium">
        {label}
      </div>
      <div
        className={`mt-0.5 ${mono ? "mono" : ""}`}
        style={{ color: color ?? "inherit", fontWeight: bold ? 700 : 600, fontSize: 13 }}
      >
        {value}
      </div>
    </div>
  );
}
