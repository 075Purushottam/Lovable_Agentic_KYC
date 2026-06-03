import { AgentId, AgentMap, AgentMeta, AgentStatus } from "@/lib/investigation";
import {
  Brain,
  ScanLine,
  ShieldAlert,
  Newspaper,
  Gauge,
  UserCheck,
  CheckCircle2,
  FileSearch,
  FileCheck2,
  LucideIcon,
} from "lucide-react";

const ICONS: Record<AgentId, LucideIcon> = {
  PLANNER_AGENT: Brain,
  OCR_AGENT: ScanLine,
  AML_AGENT: ShieldAlert,
  ADVERSE_MEDIA_AGENT: Newspaper,
  RISK_AGENT: Gauge,
  HUMAN_REVIEW_AGENT: UserCheck,
  APPROVE_AGENT: CheckCircle2,
  EDD_AGENT: FileSearch,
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

export const NODE_W = 220;
export const NODE_H = 96;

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
    status === "RUNNING" ? "Running" :
    status === "COMPLETED" ? "Complete" :
    status === "WAITING" ? "Awaiting Review" : "Error";

  return (
    <div
      onClick={() => onClick(node.id)}
      className={`agent-node ${STATUS_CLASS[status]} ${selected ? "selected" : ""}`}
      style={{ position: "absolute", left: node.x, top: node.y, width: NODE_W }}
    >
      <div className="flex items-start gap-3">
        <div className="agent-icon">
          <Icon size={16} />
        </div>
        <div className="flex-1 min-w-0">
          <div className="text-sm font-semibold leading-tight truncate">{node.label}</div>
          <div className="mt-1 agent-status-pill">
            <span className="led" />
            {statusLabel}
          </div>
        </div>
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2 text-[10px] mono text-muted-foreground">
        <div>
          <div className="opacity-60">CONF</div>
          <div className="text-foreground/90">
            {meta?.confidence !== undefined ? `${meta.confidence}%` : "—"}
          </div>
        </div>
        <div className="text-right">
          <div className="opacity-60">TIME</div>
          <div className="text-foreground/90">
            {meta?.durationMs ? `${(meta.durationMs / 1000).toFixed(1)}s` : "—"}
          </div>
        </div>
      </div>
    </div>
  );
}

export function getStatus(map: AgentMap, id: AgentId): AgentStatus {
  return map[id] ?? "IDLE";
}
