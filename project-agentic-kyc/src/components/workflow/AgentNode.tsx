import { AgentId, AgentMap, AgentMeta, AgentStatus } from "@/lib/investigation";
import {
  Brain,
  ScanLine,
  ShieldCheck,
  Newspaper,
  Gauge,
  UserCheck,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  FileCheck2,
  LucideIcon,
  ScanSearch,
} from "lucide-react";

const ICONS: Record<AgentId, LucideIcon> = {
  DOCUMENT_QUALITY_AGENT: ScanSearch,
  OCR_AGENT: ScanLine,
  AML_AGENT: ShieldCheck,
  ADVERSE_MEDIA_AGENT: Newspaper,
  RISK_AGENT: Gauge,
  HUMAN_REVIEW_AGENT: UserCheck,
  APPROVE_AGENT: CheckCircle2,
  REJECT_AGENT: XCircle,
  ESCALATE_AGENT: AlertTriangle,
  COMPLIANCE_AGENT: FileCheck2,
};


const STATUS_CLASS: Record<AgentStatus, string> = {
  IDLE: "status-idle",
  RUNNING: "status-running running",
  COMPLETED: "status-completed completed",
  WAITING: "status-waiting waiting",
  ERROR: "status-error",
};

export interface AgentNodeData {
  id: AgentId;
  label: string;
  x: number;
  y: number;
}

export const NODE_W = 224;
export const NODE_H = 104;

export function AgentNode({
  node,
  status,
  meta,
  selected,
  onClick,
}: {
  node: AgentNodeData;
  status: AgentStatus;
  meta?: AgentMeta;
  selected: boolean;
  onClick: (id: AgentId) => void;
}) {
  const Icon = ICONS[node.id];
  const statusLabel =
    status === "IDLE" ? "Idle" :
    status === "RUNNING" ? "Processing" :
    status === "COMPLETED" ? "Completed" :
    status === "WAITING" ? "Review Required" : "Error";

  return (
    <div
      onClick={() => onClick(node.id)}
      className={`agent-node ${STATUS_CLASS[status]} ${selected ? "selected" : ""}`}
      style={{ position: "absolute", left: node.x, top: node.y, width: NODE_W }}
    >
      <span className="agent-accent" />
      <div className="flex items-start gap-3">
        <div className="agent-icon">
          <Icon size={16} strokeWidth={2} />
        </div>
        <div className="flex-1 min-w-0">
          <div className="text-[13px] font-semibold leading-tight text-foreground truncate">
            {node.label}
          </div>
          <div className="mt-1.5 agent-status-pill">
            <span className="led" />
            {statusLabel}
          </div>
        </div>
      </div>
      <div className="mt-3 flex items-center justify-between text-[11px] text-muted-foreground">
        <div className="flex items-center gap-1">
          <span className="opacity-70">Confidence</span>
          <span className="mono font-semibold text-foreground/85">
            {meta?.confidence !== undefined ? `${meta.confidence}%` : "—"}
          </span>
        </div>
        <div className="flex items-center gap-1">
          <span className="opacity-70">Time</span>
          <span className="mono font-semibold text-foreground/85">
            {meta?.durationMs ? `${(meta.durationMs / 1000).toFixed(1)}s` : "—"}
          </span>
        </div>
      </div>
    </div>
  );
}

export function getStatus(map: AgentMap, id: AgentId): AgentStatus {
  return map[id] ?? "IDLE";
}
