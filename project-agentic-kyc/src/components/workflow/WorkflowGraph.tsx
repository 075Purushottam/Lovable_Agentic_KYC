import { useMemo } from "react";
import { AgentId, EngineState } from "@/lib/investigation";
import { AgentNode, AgentNodeData, NODE_H, NODE_W } from "./AgentNode";

interface Edge {
  from: AgentId;
  to: AgentId;
  /** route this edge belongs to ("APPROVE" | "HUMAN_REVIEW" | "EDD" | undefined = always-on) */
  route?: "APPROVE" | "HUMAN_REVIEW" | "EDD" | "ESCALATE" | "REJECT";
  color?: string;
}

// const NODES: AgentNodeData[] = [
//   { id: "PLANNER_AGENT",        label: "Planner Agent",        x: 380, y: 30 },
//   { id: "OCR_AGENT",             label: "OCR Agent",            x: 380, y: 180 },
//   { id: "AML_AGENT",             label: "AML Screening",        x: 200, y: 330 },
//   { id: "ADVERSE_MEDIA_AGENT",   label: "Adverse Media",        x: 560, y: 330 },
//   { id: "RISK_AGENT",            label: "Risk Scoring",         x: 380, y: 480 },
//   { id: "APPROVE_AGENT",         label: "Approve",              x: 80,  y: 630 },
//   { id: "HUMAN_REVIEW_AGENT",    label: "Human Review",         x: 380, y: 630 },
//   { id: "EDD_AGENT",             label: "Enhanced Due Diligence", x: 680, y: 630 },
//   { id: "COMPLIANCE_AGENT",      label: "Compliance Agent",     x: 380, y: 800 },
// ];
const NODES: AgentNodeData[] = [
  { id: "PLANNER_AGENT",        label: "Planner Agent",        x: 380, y: 30 },
  { id: "OCR_AGENT",             label: "OCR Agent",            x: 380, y: 180 },
  { id: "AML_AGENT",             label: "AML Screening",        x: 200, y: 330 },
  { id: "ADVERSE_MEDIA_AGENT",   label: "Adverse Media",        x: 560, y: 330 },
  { id: "RISK_AGENT",            label: "Risk Scoring",         x: 380, y: 480 },
  { id: "HUMAN_REVIEW_AGENT",    label: "Human Review",         x: 380, y: 630 },
  { id: "APPROVE_AGENT",         label: "Approve",              x: 200,  y: 800 },
  { id: "EDD_AGENT",             label: "Enhanced Due Diligence", x: 560, y: 800 },
  { id: "COMPLIANCE_AGENT",      label: "Compliance Agent",     x: 380, y: 970 },
];

// const EDGES: Edge[] = [
//   { from: "PLANNER_AGENT", to: "OCR_AGENT" },
//   { from: "OCR_AGENT", to: "AML_AGENT" },
//   { from: "OCR_AGENT", to: "ADVERSE_MEDIA_AGENT" },
//   { from: "AML_AGENT", to: "RISK_AGENT" },
//   { from: "ADVERSE_MEDIA_AGENT", to: "RISK_AGENT" },
//   { from: "RISK_AGENT", to: "APPROVE_AGENT", route: "HUMAN_REVIEW", color: "var(--color-status-completed)" },
//   { from: "RISK_AGENT", to: "HUMAN_REVIEW_AGENT", route: "HUMAN_REVIEW", color: "var(--color-status-waiting)" },
//   { from: "RISK_AGENT", to: "EDD_AGENT", route: "HUMAN_REVIEW", color: "var(--color-status-error)" },
//   { from: "APPROVE_AGENT", to: "COMPLIANCE_AGENT", route: "APPROVE", color: "var(--color-status-completed)" },
//   { from: "HUMAN_REVIEW_AGENT", to: "COMPLIANCE_AGENT", route: "ESCALATE", color: "var(--color-status-completed)" },
//   { from: "EDD_AGENT", to: "COMPLIANCE_AGENT", route: "REJECT", color: "var(--color-status-error)" },
// ];
const EDGES: Edge[] = [
  { from: "PLANNER_AGENT", to: "OCR_AGENT"},
  { from: "OCR_AGENT", to: "AML_AGENT" },
  { from: "OCR_AGENT", to: "ADVERSE_MEDIA_AGENT" },
  { from: "AML_AGENT", to: "RISK_AGENT" },
  { from: "ADVERSE_MEDIA_AGENT", to: "RISK_AGENT" },
  { from: "RISK_AGENT", to: "HUMAN_REVIEW_AGENT" },
  { from: "HUMAN_REVIEW_AGENT", to: "APPROVE_AGENT", route: "APPROVE", color: "var(--color-status-completed)" },
  { from: "HUMAN_REVIEW_AGENT", to: "EDD_AGENT", route: "ESCALATE", color: "var(--color-status-waiting)" },
  { from: "APPROVE_AGENT", to: "COMPLIANCE_AGENT", route: "APPROVE" },
  { from: "EDD_AGENT", to: "COMPLIANCE_AGENT", route: "ESCALATE" },
];

const CANVAS_W = 980;
const CANVAS_H = 950;

function nodeCenter(id: AgentId) {
  const n = NODES.find((n) => n.id === id)!;
  return { x: n.x + NODE_W / 2, y: n.y + NODE_H / 2 };
}
function nodeBottom(id: AgentId) {
  const n = NODES.find((n) => n.id === id)!;
  return { x: n.x + NODE_W / 2, y: n.y + NODE_H };
}
function nodeTop(id: AgentId) {
  const n = NODES.find((n) => n.id === id)!;
  return { x: n.x + NODE_W / 2, y: n.y };
}

/** S-curve cubic between two points (vertical flow) */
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
  console.log("WorkflowGraph state:", state);
  const { status, meta, selectedRoute, reviewAction, phase } = state;
  
  const edgeStates = useMemo(() => {
    return EDGES.map((e, i) => {
      const fromStatus = status[e.from];
      const toStatus = status[e.to];

      // route-gated visibility
      
      let routeActive = true;
      if (e.route) {
        if (e.route === "APPROVE") {
          routeActive = selectedRoute === "APPROVE" || reviewAction === "APPROVE";
        } else if (e.route === "HUMAN_REVIEW") {
          routeActive = selectedRoute === "HUMAN_REVIEW";
        } else if (e.route === "EDD") {
          routeActive =
            selectedRoute === "EDD" || reviewAction === "ESCALATE" || reviewAction === "REJECT";
        }
      }

      // human_review -> compliance edge: only when actually approved (not strictly used)
      let dim = false;
      let active = false;
      let completed = false;

      if (e.from === "HUMAN_REVIEW_AGENT" && e.to === "APPROVE_AGENT") {
        // dim = reviewAction !== "APPROVE"; // we route via approve/edd branches
        const approved = reviewAction === "APPROVE";
        completed = approved;
      } else if (e.route && !routeActive) {
        dim = true;
      } else {
        // active when source running OR transferring (source complete & target running)
        if (fromStatus === "RUNNING") active = true;
        if (fromStatus === "COMPLETED" && (toStatus === "RUNNING" || toStatus === "WAITING")) active = true;
        if (fromStatus === "COMPLETED" && toStatus === "COMPLETED") completed = true;
        if (fromStatus === "IDLE") dim = true;
      }

      // pause: when awaiting review, freeze human_review outgoing
      if (phase === "AWAITING_REVIEW" && e.from === "HUMAN_REVIEW_AGENT") {
        active = false;
      }

      if (e.to === "COMPLIANCE_AGENT" && toStatus === "COMPLETED") {
        console.log("Compliance completed, marking edge complete");
        phase === "DONE";
      }

      const a = nodeBottom(e.from);
      const b = nodeTop(e.to);
      const path = curve(a, b);
      const color = e.color ?? "var(--color-primary)";

      return { i, e, path, color, active, completed, dim };
    });
  }, [status, selectedRoute, reviewAction, phase]);

  return (
    <div className="relative panel p-0 overflow-hidden">
      <div className="panel-header">
        <div className="flex items-center">
          <span className="dot" />
          Workflow Orchestration · live
        </div>
        <div className="flex items-center gap-3 normal-case tracking-normal">
          <LegendDot color="var(--color-status-running)" label="Running" />
          <LegendDot color="var(--color-status-completed)" label="Complete" />
          <LegendDot color="var(--color-status-waiting)" label="Awaiting" />
          <LegendDot color="var(--color-status-error)" label="Risk" />
        </div>
      </div>

      <div className="relative cyber-grid-fine scanline-overlay" style={{ height: 760, overflow: "auto" }}>
        <div style={{ position: "relative", width: CANVAS_W, height: CANVAS_H, margin: "0 auto" }}>
          {/* SVG energy wires */}
          <svg
            width={CANVAS_W}
            height={CANVAS_H}
            style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
          >
            <defs>
              <radialGradient id="particleGrad" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="white" stopOpacity="1" />
                <stop offset="60%" stopColor="white" stopOpacity="0.6" />
                <stop offset="100%" stopColor="white" stopOpacity="0" />
              </radialGradient>
            </defs>

            {edgeStates.map(({ i, path, color, active, completed, dim }) => (
              <g key={i} className={dim ? "wire-dim" : ""}>
                {/* base wire */}
                <path d={path} className="wire-base" />
                {/* glow wire (active or completed) */}
                {(active || completed) && (
                  <path
                    d={path}
                    className={`wire-glow wire-active ${active ? "wire-flow" : ""}`}
                    style={{
                      stroke: color,
                      strokeWidth: completed ? 3 : 2.5,
                      color,
                      opacity: completed ? 0.9 : 1,
                    }}
                  />
                )}
                {/* particles traveling along path when active */}
                {active && (
                  <>
                    {[0, 0.4, 0.8].map((delay, k) => (
                      <circle
                        key={k}
                        r={3}
                        fill="url(#particleGrad)"
                        style={{ color }}
                      >
                        <animateMotion
                          dur="1.6s"
                          repeatCount="indefinite"
                          begin={`${delay}s`}
                          path={path}
                          rotate="auto"
                        />
                      </circle>
                    ))}
                  </>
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

          {/* Completion overlay */}
          {phase === "DONE" && (
            <div className="absolute inset-0 grid place-items-center pointer-events-none">
              <div
                className="mono text-xs px-4 py-2 rounded-full animate-fade-in"
                style={{
                  background: "color-mix(in oklab, var(--color-status-completed) 18%, transparent)",
                  color: "var(--color-status-completed)",
                  border: "1px solid var(--color-status-completed)",
                  boxShadow: "0 0 30px -4px var(--color-status-completed)",
                  position: "absolute",
                  bottom: 16,
                }}
              >
                ✓ INVESTIGATION COMPLETE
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
    <div className="flex items-center gap-1.5 text-[10px] mono text-muted-foreground">
      <span
        className="inline-block w-1.5 h-1.5 rounded-full"
        style={{ background: color, boxShadow: `0 0 6px ${color}` }}
      />
      {label}
    </div>
  );
}
