import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { ShieldCheck, Sparkles, PanelLeftClose, PanelLeftOpen, ClipboardList, RotateCcw } from "lucide-react";

import { useInvestigation } from "@/lib/useInvestigation";
import type { AgentId } from "@/lib/investigation";
import { WorkflowGraph } from "@/components/workflow/WorkflowGraph";
import { RiskPanel } from "@/components/panels/RiskPanel";

import { EvidencePanel } from "@/components/panels/EvidencePanel";
import { StateInspector } from "@/components/panels/StateInspector";
import { HumanReviewWorkbench } from "@/components/panels/HumanReviewWorkbench";
import { AgentDetailsDrawer } from "@/components/panels/AgentDetailsDrawer";
import { InvestigationSidebar } from "@/components/panels/InvestigationSidebar";
// import { ControlPanel } from "@/components/ControlPanel";
import { InvestigationReport } from "@/components/panels/InvestigationReport";
import { DocumentIntake } from "@/components/DocumentIntake";
export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Agentic KYC Intelligence Platform" },
      { name: "description", content: "AI-powered customer due diligence for modern financial institutions." },
      { property: "og:title", content: "Agentic KYC Intelligence Platform" },
      { property: "og:description", content: "AI-powered customer due diligence for modern financial institutions." },
    ],
  }),
  component: Index,
});

function Index() {
  const { state, agentDetails, start, decide, reset, running: backendRunning } = useInvestigation();
  const [selectedAgent, setSelectedAgent] = useState<AgentId | null>(null);
  const [summaryOpen, setSummaryOpen] = useState(true);


  const running = backendRunning || (state.phase !== "IDLE" && state.phase !== "DONE");
  console.log("Running:", running, "Phase:", state.phase);

  const tier =
    state.riskScore < 25 ? "Low" :
    state.riskScore < 60 ? "Medium" : "High";
  const tierColor =
    tier === "Low" ? "var(--color-status-completed)" :
    tier === "Medium" ? "var(--color-status-waiting)" :
    "var(--color-status-error)";

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header
        className="border-b border-[color:var(--color-panel-border)] sticky top-0 z-40 bg-background/85 backdrop-blur"
      >
        <div className="max-w-[1600px] mx-auto px-6 py-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div
              className="w-9 h-9 rounded-lg grid place-items-center shrink-0"
              style={{
                background: "linear-gradient(135deg, var(--color-primary), var(--color-indigo))",
                boxShadow: "0 1px 0 oklch(1 0 0 / 0.2) inset, var(--shadow-sm)",
              }}
            >
              <ShieldCheck size={17} className="text-white" />
            </div>
            <div className="min-w-0">
              <div className="font-semibold tracking-tight leading-none text-[15px] flex items-center gap-1.5">
                Agentic KYC Intelligence Platform
                <Sparkles size={12} className="text-[color:var(--color-indigo)]" />
              </div>
              <div className="text-[11px] text-muted-foreground mt-0.5 font-medium">
                AI-Powered Customer Due Diligence
              </div>
            </div>
          </div>

          <div className="hidden lg:flex items-center gap-5">
            <HeaderStat label="Current Investigation" value="KYC-2026-001" mono />
            <HeaderStat
              label="Risk Score"
              value={state.riskScore ? String(state.riskScore) : "—"}
              color={tierColor}
              bold
            />
            <HeaderStat
              label="Decision"
              value={state.decision || "Idle"}
              color={tierColor}
            />
          </div>

          {/* <ControlPanel onStart={start} onReset={reset} running={running} /> */}
         <button
            className="btn-ghost"
            onClick={reset}
            disabled={running}
            title="Reset investigation"
          >
            <RotateCcw size={14} /> Reset
          </button>
        </div>
      </header>
      <div className="max-w-[1600px] mx-auto px-4 lg:px-6 pt-5">
        <DocumentIntake
          onStart={(cid) => start(cid)}
          onReset={reset}
          running={running}
          investigationActive={running || state.phase === "AWAITING_REVIEW"}
        />
      </div>

      <main
        className="max-w-[1600px] mx-auto px-4 lg:px-6 py-5 grid gap-5 transition-[grid-template-columns] duration-300 ease-in-out"
        style={{
          gridTemplateColumns: `${summaryOpen ? "320px" : "44px"} minmax(0,1fr) 380px`,
        }}
      >
        {/* Left: collapsible context sidebar (Summary + Timeline) */}
        <aside className="min-w-0">
          <div className="sticky top-[68px]">
            {summaryOpen ? (
              <div className="animate-fade-in">
                <div className="flex items-center justify-between mb-2">
                  <div className="text-[11px] uppercase tracking-wider text-muted-foreground font-semibold">
                    Investigation Context
                  </div>
                  <button
                    onClick={() => setSummaryOpen(false)}
                    className="p-1.5 rounded-md hover:bg-secondary text-muted-foreground hover:text-foreground transition-colors"
                    aria-label="Collapse sidebar"
                    title="Collapse sidebar"
                  >
                    <PanelLeftClose size={15} />
                  </button>
                </div>
                <InvestigationSidebar state={state} />
              </div>
            ) : (
              <button
                onClick={() => setSummaryOpen(true)}
                className="panel w-11 h-[240px] flex flex-col items-center justify-between py-3 hover:border-[color:var(--color-primary)] transition-colors group"
                aria-label="Expand sidebar"
                title="Expand sidebar"
              >
                <PanelLeftOpen size={16} className="text-muted-foreground group-hover:text-foreground" />
                <div
                  className="text-[10px] uppercase tracking-[0.2em] font-semibold text-muted-foreground group-hover:text-foreground"
                  style={{ writingMode: "vertical-rl", transform: "rotate(180deg)" }}
                >
                  Context
                </div>
                <ClipboardList size={16} className="text-muted-foreground group-hover:text-foreground" />
              </button>
            )}
          </div>
        </aside>

        {/* Center: workflow graph (primary focus) */}
        <div className="min-w-0">
          <WorkflowGraph
            state={state}
            selectedAgent={selectedAgent}
            onAgentClick={(id) => setSelectedAgent(id)}
          />
        </div>

        {/* Right: Decision support */}
        <aside className="space-y-5 min-w-0">
          <RiskPanel
            riskScore={state.riskScore}
            signals={state.signals}
            decision={state.decision}
          />
          <HumanReviewWorkbench
            pendingReview={state.pendingReview}
            onApprove={() => decide("APPROVE")}
            onReject={() => decide("REJECT")}
            onEscalate={() => decide("ESCALATE")}
          />
          <EvidencePanel evidence={state.evidence} />
          <StateInspector
            fullState={state}
            stateData={{
              phase: state.phase,
              riskScore: state.riskScore,
              signals: state.signals,
              decision: state.decision,
              selectedRoute: state.selectedRoute,
              reviewAction: state.reviewAction,
              agents: state.status,
            }}
          />
          <InvestigationReport state={state} />
        </aside>
      </main>


      <AgentDetailsDrawer
        agentId={selectedAgent}
        liveDetails={selectedAgent ? agentDetails[selectedAgent] : undefined}
        onClose={() => setSelectedAgent(null)}
      />
    </div>
  );
}

function HeaderStat({
  label,
  value,
  mono,
  color,
  bold,
}: {
  label: string;
  value: string;
  mono?: boolean;
  color?: string;
  bold?: boolean;
}) {
  return (
    <div className="text-right">
      <div className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium leading-none">
        {label}
      </div>
      <div
        className={`mt-1 leading-none ${mono ? "mono" : ""}`}
        style={{ color: color ?? "inherit", fontWeight: bold ? 700 : 600, fontSize: 13 }}
      >
        {value}
      </div>
    </div>
  );
}
