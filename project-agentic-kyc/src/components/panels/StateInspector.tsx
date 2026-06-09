import { useState } from "react";
import { ChevronDown, ChevronRight, Code2 } from "lucide-react";
import type { EngineState } from "@/lib/investigation";

export function StateInspector({
  stateData,
  fullState,
}: {
  stateData: unknown;
  fullState?: EngineState;
}) {
  const [showRaw, setShowRaw] = useState(false);
  // console.log("State Inspector - Full State:", fullState);
  // console.log("State Inspector - State Data:", stateData);
  const ocrEvidence = fullState?.evidence.find(e=> e.agent === "OCR_AGENT");
  const getValue = (prefix: string) => 
    ocrEvidence?.details
    ?.find(d => d.startsWith(prefix))
    ?.replace(prefix,"")
    ?.trim()?? "—";
  
  const customer = getValue("Name:");
  const country = getValue("Country:");
  const caseId = "KYC-2026-001";

  const signals = fullState?.signals ?? [];
  const decision = fullState?.decision ?? "—";
  const route = fullState?.selectedRoute ?? "—";
  const reviewAction = fullState?.reviewAction ?? "—";

  const agentEntries = fullState
    ? Object.entries(fullState.status).filter(([, v]) => v !== "IDLE")
    : [];

  const json = JSON.stringify(stateData, null, 2);
  const highlighted = json
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/(".*?")(\s*:)/g, '<span style="color:var(--color-primary)">$1</span>$2')
    .replace(/: (".*?")/g, ': <span style="color:var(--color-status-completed)">$1</span>')
    .replace(/: (\d+(\.\d+)?)/g, ': <span style="color:var(--color-status-waiting)">$1</span>')
    .replace(/: (true|false|null)/g, ': <span style="color:var(--color-status-error)">$1</span>');

  return (
    <div className="panel flex flex-col" style={{ height: 340 }}>
      <div className="panel-header">
        <span><span className="dot" /> Investigation Context</span>
        <button
          onClick={() => setShowRaw((v) => !v)}
          className="normal-case tracking-normal text-[11px] font-medium flex items-center gap-1 text-foreground/70 hover:text-foreground"
        >
          <Code2 size={12} /> {showRaw ? "Hide" : "Raw"} JSON
        </button>
      </div>

      <div className="overflow-auto flex-1 p-4 space-y-3 text-[12px]">
        <Row label="Current Customer" value={`${customer} · ${caseId}`} />
        <Row label="Decision" value={decision} bold />
        <Row label="Decision Path" value={`${route}${reviewAction !== "—" ? ` → ${reviewAction}` : ""}`} mono />

        <div>
          <div className="text-[10.5px] uppercase tracking-wider text-muted-foreground font-medium mb-1.5">
            Risk Signals
          </div>
          <div className="flex flex-wrap gap-1.5">
            {signals.length === 0 ? (
              <span className="text-muted-foreground">None yet</span>
            ) : (
              signals.map((s, i) => <span key={i} className="badge badge-signal">{s}</span>)
            )}
          </div>
        </div>

        <div>
          <div className="text-[10.5px] uppercase tracking-wider text-muted-foreground font-medium mb-1.5">
            Agent Outputs
          </div>
          {agentEntries.length === 0 ? (
            <div className="text-muted-foreground">No outputs yet</div>
          ) : (
            <div className="grid grid-cols-2 gap-x-3 gap-y-1">
              {agentEntries.map(([k, v]) => (
                <div key={k} className="flex items-center justify-between gap-2 text-[11.5px]">
                  <span className="truncate text-foreground/80">{k.replace(/_AGENT$/, "")}</span>
                  <span className="mono text-foreground/60">{v}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {showRaw && (
          <div>
            <div className="text-[10.5px] uppercase tracking-wider text-muted-foreground font-medium mb-1.5 flex items-center gap-1">
              <ChevronDown size={12} /> Raw State
            </div>
            <pre
              className="terminal text-[11px] leading-relaxed overflow-auto"
              dangerouslySetInnerHTML={{ __html: highlighted }}
            />
          </div>
        )}
        {!showRaw && (
          <div className="text-[11px] text-muted-foreground flex items-center gap-1">
            <ChevronRight size={12} /> Raw state available — click "Raw JSON" above
          </div>
        )}
      </div>
    </div>
  );
}

function Row({
  label,
  value,
  mono,
  bold,
}: {
  label: string;
  value: string;
  mono?: boolean;
  bold?: boolean;
}) {
  return (
    <div className="flex items-baseline justify-between gap-3 border-b border-[color:var(--color-panel-border)]/60 pb-2">
      <span className="text-[10.5px] uppercase tracking-wider text-muted-foreground font-medium">
        {label}
      </span>
      <span
        className={mono ? "mono" : ""}
        style={{ fontWeight: bold ? 600 : 500 }}
      >
        {value}
      </span>
    </div>
  );
}
