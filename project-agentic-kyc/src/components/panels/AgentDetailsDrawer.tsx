
import { AGENT_LABELS, AgentDetails, AgentId } from "@/lib/investigation";
import { X } from "lucide-react";

function coerceStringArray(value: unknown): string[] {
  if (Array.isArray(value)) return value.map((item) => String(item));
  if (typeof value === "string") return [value];
  return [];
}

function coerceString(value: unknown, fallback = ""): string {
  if (Array.isArray(value)) return value.map((item) => String(item)).join("; ");
  if (typeof value === "string") return value;
  if (value == null) return fallback;
  return String(value);
}

function normalizeAgentDetails(raw?: Record<string, unknown>): AgentDetails {
  const checks = coerceStringArray(raw?.checks ?? raw?.check);
  const finding = coerceString(raw?.finding ?? raw?.output, "No finding available");
  const confidence = coerceString(raw?.confidence, "—");
  const risk_impact = coerceString(raw?.risk_impact, "—");

  return {
    input: coerceStringArray(raw?.input),
    checks,
    finding,
    confidence,
    risk_impact,
  };
}

export function AgentDetailsDrawer({
  agentId,
  liveDetails,
  onClose,
}: {
  agentId: AgentId | null;
  liveDetails?: Record<string, unknown>;
  onClose: () => void;
}) {
  if (!agentId) return null;
  const details = normalizeAgentDetails(liveDetails);
  const label = AGENT_LABELS[agentId];
  return (
    <div
      className="fixed top-0 right-0 h-full z-50 animate-slide-in-right"
      style={{ width: 420, maxWidth: "100vw" }}
    >
      <div className="panel h-full flex flex-col" style={{ borderRadius: 0, borderRight: "none" }}>
        <div className="panel-header">
          <span><span className="dot" /> Agent Inspector</span>
          <button className="btn-ghost !p-1.5" onClick={onClose} aria-label="Close">
            <X size={14} />
          </button>
        </div>
        <div className="p-5 overflow-auto flex-1 space-y-5">
          <div>
            <div className="text-[10.5px] uppercase tracking-wider text-muted-foreground font-medium">
              {agentId}
            </div>
            <h2 className="text-xl font-semibold mt-1 tracking-tight">{label}</h2>
          </div>

          <Section title="Input Received">
            <ul className="space-y-1">
              {details.input.map((i, k) => (
                <li key={k} className="text-[13px] flex gap-2">
                  <span className="text-muted-foreground">›</span>{i}
                </li>
              ))}
            </ul>
          </Section>

          <Section title="Checks Performed">
            <ul className="space-y-1">
              {details.checks.map((i, k) => (
                <li key={k} className="text-[13px] flex gap-2">
                  <span style={{ color: "var(--color-status-completed)" }}>✓</span>{i}
                </li>
              ))}
            </ul>
          </Section>

          <Section title="Finding">
            <p className="text-[13px] text-foreground/90 leading-relaxed">{details.finding}</p>
          </Section>

          <div className="grid grid-cols-2 gap-3">
            <Metric label="Confidence" value={details.confidence} color="var(--color-status-completed)" />
            <Metric label="Risk Impact" value={details.risk_impact} color="var(--color-status-waiting)" />
          </div>

          <Section title="Reasoning Chain">
            <div
              className="rounded-lg p-3 bg-secondary border border-[color:var(--color-panel-border)]"
            >
              <div className="mono text-[12px] space-y-1 text-foreground/85">
                <div className="font-semibold">{label}</div>
                <div className="pl-4">├── {details.checks[0]}</div>
                {details.checks[1] && <div className="pl-4">├── {details.checks[1]}</div>}
                {details.checks[2] && <div className="pl-4">├── {details.checks[2]}</div>}
                <div className="pl-4">▼</div>
                <div className="pl-4 font-semibold" style={{ color: "var(--color-status-waiting)" }}>
                  {details.risk_impact}
                </div>
              </div>
            </div>
          </Section>
        </div>
      </div>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="text-[10.5px] uppercase tracking-wider text-muted-foreground font-medium mb-2">
        {title}
      </div>
      {children}
    </div>
  );
}

function Metric({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <div className="rounded-md p-3 bg-secondary border border-[color:var(--color-panel-border)]">
      <div className="text-[10.5px] uppercase tracking-wider text-muted-foreground font-medium">{label}</div>
      <div className="mono text-lg font-semibold mt-1" style={{ color }}>{value}</div>
    </div>
  );
}

