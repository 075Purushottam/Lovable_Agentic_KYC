import { useMemo } from "react";
import { AgentId, EngineState } from "@/lib/investigation";
import { AgentNode, AgentNodeData, NODE_H, NODE_W } from "./AgentNode";

interface Edge {
  from: AgentId;
  to: AgentId;
  route?: "APPROVE" | "REJECT" | "ESCALATE";
  color?: string;
}

const NODES: AgentNodeData[] = [
  { id: "DOCUMENT_QUALITY_AGENT", label: "Document Validation",          x: 380, y: 30 },
  { id: "OCR_AGENT",             label: "Document Extraction",    x: 380, y: 180 },
  { id: "AML_AGENT",             label: "AML Screening",          x: 200, y: 330 },
  { id: "ADVERSE_MEDIA_AGENT",   label: "Adverse Media",          x: 560, y: 330 },
  { id: "RISK_AGENT",            label: "Risk Scoring",           x: 380, y: 480 },
  { id: "HUMAN_REVIEW_AGENT",    label: "Human Review",           x: 380, y: 630 },
  { id: "APPROVE_AGENT",         label: "Approver Agent",         x: 80,  y: 800 },
  { id: "REJECT_AGENT",          label: "Rejection Agent",        x: 380, y: 800 },
  { id: "ESCALATE_AGENT",        label: "Escalation Agent",       x: 680, y: 800 },
  { id: "COMPLIANCE_AGENT",      label: "Compliance Decision",    x: 380, y: 970 },
];

const EDGES: Edge[] = [
  { from: "DOCUMENT_QUALITY_AGENT", to: "OCR_AGENT" },
  { from: "OCR_AGENT", to: "AML_AGENT" },
  { from: "OCR_AGENT", to: "ADVERSE_MEDIA_AGENT" },
  { from: "AML_AGENT", to: "RISK_AGENT" },
  { from: "ADVERSE_MEDIA_AGENT", to: "RISK_AGENT" },
  { from: "RISK_AGENT", to: "HUMAN_REVIEW_AGENT" },
  { from: "HUMAN_REVIEW_AGENT", to: "APPROVE_AGENT", route: "APPROVE", color: "var(--color-status-completed)" },
  { from: "HUMAN_REVIEW_AGENT", to: "REJECT_AGENT", route: "REJECT", color: "var(--color-status-error)" },
  { from: "HUMAN_REVIEW_AGENT", to: "ESCALATE_AGENT", route: "ESCALATE", color: "var(--color-status-waiting)" },
  { from: "APPROVE_AGENT", to: "COMPLIANCE_AGENT", route: "APPROVE", color: "var(--color-status-completed)" },
  { from: "REJECT_AGENT", to: "COMPLIANCE_AGENT", route: "REJECT", color: "var(--color-status-error)" },
  { from: "ESCALATE_AGENT", to: "COMPLIANCE_AGENT", route: "ESCALATE", color: "var(--color-status-waiting)" },
];

const CANVAS_W = 980;
const CANVAS_H = 1120;

function nodeBottom(id: AgentId) {
  const n = NODES.find((n) => n.id === id)!;
  return { x: n.x + NODE_W / 2, y: n.y + NODE_H };
}
function nodeTop(id: AgentId) {
  const n = NODES.find((n) => n.id === id)!;
  return { x: n.x + NODE_W / 2, y: n.y };
}

function curve(from: { x: number; y: number }, to: { x: number; y: number }) {
  const dy = (to.y - from.y) * 0.5;
  return `M ${from.x} ${from.y} C ${from.x} ${from.y + dy}, ${to.x} ${to.y - dy}, ${to.x} ${to.y}`;
}

export function WorkflowGraph({
  state,
  selectedAgent,
  onAgentClick,
}: {
  state: EngineState;
  selectedAgent: AgentId | null;
  onAgentClick: (id: AgentId) => void;
}) {
  const { status, meta, selectedRoute, reviewAction, phase } = state;
  const decided = reviewAction ?? selectedRoute;

  const edgeStates = useMemo(() => {
    return EDGES.map((e, i) => {
      const fromStatus = status[e.from];
      const toStatus = status[e.to];

      const routeActive = e.route ? decided === e.route : true;

      let dim = false;
      let active = false;
      let completed = false;

      if (e.route && !routeActive) {
        dim = true;
      } else {
        if (fromStatus === "RUNNING") active = true;
        if (fromStatus === "COMPLETED" && (toStatus === "RUNNING" || toStatus === "WAITING")) active = true;
        if (fromStatus === "COMPLETED" && toStatus === "COMPLETED") completed = true;
        if (fromStatus === "IDLE") dim = true;
      }

      if (phase === "AWAITING_REVIEW" && e.from === "HUMAN_REVIEW_AGENT") {
        active = false;
        dim = true;
      }

      if(e.to === "COMPLIANCE_AGENT" && toStatus === "COMPLETED") {
          
        console.log("Investigation complete!");
      }

      const a = nodeBottom(e.from);
      const b = nodeTop(e.to);
      const path = curve(a, b);
      const color = e.color ?? "var(--color-primary)";

      return { i, e, path, color, active, completed, dim };
    });
  }, [status, decided, phase]);


  return (
    <div className="panel p-0 overflow-hidden">
      <div className="panel-header">
        <div className="flex items-center">
          <span className="dot" />
          Process Intelligence · Live Orchestration
        </div>
        <div className="flex items-center gap-4 normal-case tracking-normal">
          <LegendDot color="var(--color-status-running)" label="Processing" />
          <LegendDot color="var(--color-status-completed)" label="Complete" />
          <LegendDot color="var(--color-status-waiting)" label="Review" />
          <LegendDot color="var(--color-status-error)" label="Escalation" />
        </div>
      </div>

      <div className="relative cyber-grid-fine" style={{ height: 720, overflow: "auto" }}>
        <div style={{ position: "relative", width: CANVAS_W, height: CANVAS_H, margin: "0 auto" }}>
          <svg
            width={CANVAS_W}
            height={CANVAS_H}
            style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
          >
            <defs>
              <marker id="arrowHead" viewBox="0 0 10 10" refX="8" refY="5"
                markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M0,0 L10,5 L0,10 z" fill="currentColor" />
              </marker>
            </defs>

            {edgeStates.map(({ i, path, color, active, completed, dim }) => (
              <g key={i} className={dim ? "wire-dim" : ""}>
                {/* Dotted base path */}
                <path d={path} className="wire-base" />
                {/* Solid colored path for active / complete routes */}
                {(active || completed) && (
                  <path
                    d={path}
                    className={`wire-glow wire-active ${active ? "wire-flow" : ""}`}
                    style={{
                      stroke: color,
                      strokeWidth: completed ? 2 : 2,
                      color,
                      opacity: completed ? 0.85 : 1,
                    }}
                  />
                )}
                {/* Data packet indicator traveling along active edges */}
                {active && (
                  <g style={{ color }}>
                    <rect width="14" height="6" rx="2" fill="currentColor" opacity="0.9">
                      <animateMotion dur="2.2s" repeatCount="indefinite" path={path} rotate="auto" />
                    </rect>
                  </g>
                )}
              </g>
            ))}
          </svg>

          {/* Nodes */}
          {NODES.map((n) => (
            <AgentNode
              key={n.id}
              node={n}
              status={status[n.id] ?? "IDLE"}
              meta={meta[n.id]}
              selected={selectedAgent === n.id}
              onClick={onAgentClick}
            />
          ))}

          {phase === "DONE" && (
            <div className="absolute inset-x-0 bottom-4 grid place-items-center pointer-events-none">
              <div
                className="text-xs font-medium px-3.5 py-1.5 rounded-full animate-fade-in flex items-center gap-2"
                style={{
                  background: "color-mix(in oklab, var(--color-status-completed) 10%, white)",
                  color: "var(--color-status-completed)",
                  border: "1px solid color-mix(in oklab, var(--color-status-completed) 35%, var(--panel-border))",
                }}
              >
                <span className="w-1.5 h-1.5 rounded-full bg-current" />
                Investigation Complete
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function LegendDot({ color, label }: { color: string; label: string }) {
  return (
    <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground font-medium">
      <span
        className="inline-block w-1.5 h-1.5 rounded-full"
        style={{ background: color }}
      />
      {label}
    </div>
  );
}
