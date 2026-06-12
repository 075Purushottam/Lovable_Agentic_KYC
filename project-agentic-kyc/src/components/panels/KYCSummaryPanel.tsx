import { EngineState } from "@/lib/investigation";
import { CheckCircle2, Circle, AlertTriangle, Loader2 } from "lucide-react";

type CheckState = "complete" | "pending" | "review" | "running";

function Step({ label, state }: { label: string; state: CheckState }) {
  const Icon =
    state === "complete" ? CheckCircle2 :
    state === "review" ? AlertTriangle :
    state === "running" ? Loader2 : Circle;
  const color =
    state === "complete" ? "var(--color-status-completed)" :
    state === "review" ? "var(--color-status-waiting)" :
    state === "running" ? "var(--color-status-running)" :
    "var(--color-muted-foreground)";
  return (
    <li className="flex items-center gap-2.5 text-[13px]">
      <Icon
        size={15}
        style={{ color }}
        className={state === "running" ? "animate-spin" : ""}
      />
      <span
        className={state === "pending" ? "text-muted-foreground" : "text-foreground"}
        style={{ fontWeight: state === "complete" || state === "review" ? 500 : 400 }}
      >
        {label}
      </span>
    </li>
  );
}

export function KYCSummaryPanel({ state }: { state: EngineState }) {
  const s = state.status;
  const ocrEvidence = state.evidence.find(e=> e.agent === "OCR_AGENT");
  const getValue = (prefix: string) => 
    ocrEvidence?.details
    ?.find(d => d.startsWith(prefix))
    ?.replace(prefix,"")
    ?.trim()?? "—";
  
  const customer = getValue("Name:");
  const country = getValue("Country:");
  const map = (id: keyof typeof s, isReviewLabel = false): CheckState => {
    const v = s[id];
    if (v === "COMPLETED") return "complete";
    if (v === "WAITING") return "review";
    if (v === "RUNNING") return "running";
    if (isReviewLabel && state.phase === "AWAITING_REVIEW") return "review";
    return "pending";
  };

  const checks: Array<{ label: string; state: CheckState }> = [
    { label: "Document Validation", state: map("DOCUMENT_QUALITY_AGENT") },
    { label: "Document Extraction", state: map("OCR_AGENT") },
    { label: "AML Screening", state: map("AML_AGENT") },
    { label: "Adverse Media Scan", state: map("ADVERSE_MEDIA_AGENT") },
    { label: "Risk Assessment", state: map("RISK_AGENT") },
    { label: "Human Review", state: map("HUMAN_REVIEW_AGENT", true) },
    { label: "Compliance Decision", state: map("COMPLIANCE_AGENT") },
  ];

  const completed = checks.filter((c) => c.state === "complete").length;
  const total = checks.length;
  const pct = Math.round((completed / total) * 100);

  const tier =
    state.riskScore < 25 ? "Low" :
    state.riskScore < 60 ? "Medium" : "High";
  const tierColor =
    tier === "Low" ? "var(--color-status-completed)" :
    tier === "Medium" ? "var(--color-status-waiting)" :
    "var(--color-status-error)";

  return (
    <div className="panel">
      <div className="panel-header">
        <span><span className="dot" /> Investigation Status</span>
        <span className="normal-case tracking-normal text-[11px] font-medium text-foreground/70">
          {completed} of {total} complete
        </span>
      </div>

      <div className="p-4 grid gap-4">
        {/* Customer summary */}
        <div className="space-y-3">
          <div>
            <div className="text-[11px] uppercase tracking-wider text-muted-foreground font-medium">
              Customer
            </div>
            <div className="text-[15px] font-semibold mt-0.5">{customer}</div>
          </div>

          <div className="grid grid-cols-2 gap-3 text-[12px]">
            <Field label="Case ID" value="KYC-2026-001" mono />
            <Field label="Jurisdiction" value={country} />
            <Field label="Risk Tier" value={tier} valueColor={tierColor} bold />
            <Field
              label="Current Stage"
              value={state.decision || "Idle"}
            />
          </div>

          <div>
            <div className="flex items-center justify-between text-[11px] mb-1.5">
              <span className="text-muted-foreground font-medium">Processing Progress</span>
              <span className="mono font-semibold">{pct}%</span>
            </div>
            <div className="h-1.5 rounded-full bg-secondary overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{
                  width: `${pct}%`,
                  background: "linear-gradient(90deg, var(--color-primary), var(--color-indigo))",
                }}
              />
            </div>
          </div>
        </div>

        {/* Checklist */}
        <div>
          <div className="text-[11px] uppercase tracking-wider text-muted-foreground font-medium mb-2.5">
            Investigation Checklist
          </div>
          <ul className="space-y-2">
            {checks.map((c, i) => (
              <Step key={i} label={c.label} state={c.state} />
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

function Field({
  label,
  value,
  mono,
  bold,
  valueColor,
}: {
  label: string;
  value: string;
  mono?: boolean;
  bold?: boolean;
  valueColor?: string;
}) {
  return (
    <div>
      <div className="text-[10.5px] uppercase tracking-wider text-muted-foreground font-medium">
        {label}
      </div>
      <div
        className={`mt-0.5 ${mono ? "mono" : ""}`}
        style={{
          color: valueColor ?? "inherit",
          fontWeight: bold ? 600 : 500,
          fontSize: 13,
        }}
      >
        {value}
      </div>
    </div>
  );
}
