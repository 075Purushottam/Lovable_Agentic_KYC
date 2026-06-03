import { CheckCircle2, XCircle, AlertTriangle } from "lucide-react";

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
        <span><span className="dot" style={{ background: has ? "var(--color-status-waiting)" : undefined, boxShadow: has ? "0 0 8px var(--color-status-waiting)" : undefined }} /> Human Review Queue</span>
        <span className="normal-case tracking-normal text-[10px]">
          {has ? "1 awaiting" : "empty"}
        </span>
      </div>
      <div className="p-4">
        {has ? (
          <div className="space-y-3 animate-fade-in">
            <div className="grid grid-cols-3 gap-3">
              <Stat label="Case ID" value={pendingReview!.caseId} />
              <Stat label="Risk Score" value={String(pendingReview!.riskScore)} color="var(--color-status-waiting)" />
              <Stat label="Status" value="Awaiting" color="var(--color-status-waiting)" />
            </div>
            <div>
              <div className="text-[10px] mono uppercase tracking-widest text-muted-foreground mb-1.5">
                Risk Signals
              </div>
              <div className="flex flex-wrap gap-1.5">
                {pendingReview!.signals.map((s, i) => (
                  <span key={i} className="badge badge-signal">{s}</span>
                ))}
              </div>
            </div>
            <div className="flex gap-2 pt-2">
              <button className="btn-ghost btn-approve" onClick={onApprove}>
                <CheckCircle2 size={14} /> Approve
              </button>
              <button className="btn-ghost btn-reject" onClick={onReject}>
                <XCircle size={14} /> Reject
              </button>
              <button className="btn-ghost btn-escalate" onClick={onEscalate}>
                <AlertTriangle size={14} /> Escalate to EDD
              </button>
            </div>
          </div>
        ) : (
          <div className="text-xs text-muted-foreground py-4">
            No pending reviews. Workflow will pause here when risk is moderate.
          </div>
        )}
      </div>
    </div>
  );
}

function Stat({ label, value, color }: { label: string; value: string; color?: string }) {
  return (
    <div
      className="rounded-md px-3 py-2"
      style={{ background: "oklch(0.22 0.03 250 / 0.5)", border: "1px solid var(--color-panel-border)" }}
    >
      <div className="text-[10px] mono uppercase tracking-widest text-muted-foreground">{label}</div>
      <div className="mono font-semibold mt-0.5" style={{ color: color ?? "inherit" }}>{value}</div>
    </div>
  );
}
