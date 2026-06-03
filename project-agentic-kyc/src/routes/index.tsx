// import { createFileRoute } from "@tanstack/react-router";
// import { useState } from "react";
// import { Activity, Shield } from "lucide-react";
// import { useInvestigation } from "@/lib/useInvestigation";
// import type { AgentId } from "@/lib/investigation";
// import { WorkflowGraph } from "@/components/workflow/WorkflowGraph";
// import { RiskPanel } from "@/components/panels/RiskPanel";
// import { TimelinePanel } from "@/components/panels/TimelinePanel";
// import { EventLog } from "@/components/panels/EventLog";
// import { EvidencePanel } from "@/components/panels/EvidencePanel";
// import { StateInspector } from "@/components/panels/StateInspector";
// import { HumanReviewWorkbench } from "@/components/panels/HumanReviewWorkbench";
// import { AgentDetailsDrawer } from "@/components/panels/AgentDetailsDrawer";
// import { ControlPanel } from "@/components/ControlPanel";

// export const Route = createFileRoute("/")({
//   head: () => ({
//     meta: [
//       { title: "Sentinel · AI Investigation Command Center" },
//       { name: "description", content: "Live AI agent orchestration for KYC, AML and compliance investigations." },
//       { property: "og:title", content: "Sentinel · AI Investigation Command Center" },
//       { property: "og:description", content: "Live AI agent orchestration for KYC, AML and compliance investigations." },
//     ],
//   }),
//   component: Index,
// });

// function Index() {
//   const { state, start, decide, reset } = useInvestigation();
//   const [selectedAgent, setSelectedAgent] = useState<AgentId | null>(null);

//   const running = state.phase !== "IDLE" && state.phase !== "DONE";

//   return (
//     <div className="min-h-screen cyber-grid">
//       {/* Header */}
//       <header className="border-b border-[color:var(--color-panel-border)] backdrop-blur-md sticky top-0 z-40"
//         style={{ background: "oklch(0.16 0.025 250 / 0.7)" }}
//       >
//         <div className="max-w-[1600px] mx-auto px-6 py-3 flex items-center justify-between">
//           <div className="flex items-center gap-3">
//             <div className="w-9 h-9 rounded-lg grid place-items-center"
//               style={{
//                 background: "linear-gradient(135deg, var(--color-primary), oklch(0.5 0.2 270))",
//                 boxShadow: "0 0 20px -2px var(--color-primary)",
//               }}>
//               <Shield size={18} className="text-background" />
//             </div>
//             <div>
//               <div className="font-semibold tracking-tight leading-none">SENTINEL</div>
//               <div className="text-[10px] mono uppercase tracking-widest text-muted-foreground mt-1">
//                 AI Investigation · Command Center
//               </div>
//             </div>
//           </div>
//           <div className="flex items-center gap-4">
//             <div className="hidden md:flex items-center gap-2 text-[10px] mono uppercase tracking-widest text-muted-foreground">
//               <Activity size={12} className="text-primary" />
//               <span>Case KYC-3082 · {state.decision || "Idle"}</span>
//             </div>
//             <ControlPanel onStart={start} onReset={reset} running={running} />
//           </div>
//         </div>
//       </header>

//       <main className="max-w-[1600px] mx-auto px-6 py-6 grid gap-6 lg:grid-cols-[1fr_400px]">
//         {/* Left: Workflow Graph */}
//         <div className="space-y-6 min-w-0">
//           <WorkflowGraph
//             state={state}
//             selectedAgent={selectedAgent}
//             onAgentClick={(id) => setSelectedAgent(id)}
//           />
//           <div className="grid gap-6 md:grid-cols-2">
//             <EventLog events={state.events} />
//             <StateInspector
//               stateData={{
//                 phase: state.phase,
//                 riskScore: state.riskScore,
//                 signals: state.signals,
//                 decision: state.decision,
//                 selectedRoute: state.selectedRoute,
//                 reviewAction: state.reviewAction,
//                 agents: state.status,
//               }}
//             />
//           </div>
//         </div>

//         {/* Right: Intelligence Stack */}
//         <aside className="space-y-6">
//           <RiskPanel
//             riskScore={state.riskScore}
//             signals={state.signals}
//             decision={state.decision}
//           />
//           <HumanReviewWorkbench
//             pendingReview={state.pendingReview}
//             onApprove={() => decide("APPROVE")}
//             onReject={() => decide("REJECT")}
//             onEscalate={() => decide("ESCALATE")}
//           />
//           <TimelinePanel events={state.events} />
//           <EvidencePanel evidence={state.evidence} />
//         </aside>
//       </main>

//       <AgentDetailsDrawer
//         agentId={selectedAgent}
//         onClose={() => setSelectedAgent(null)}
//       />
//     </div>
//   );
// }

import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Activity, Shield } from "lucide-react";
import { useInvestigation } from "@/lib/useInvestigation";
import type { AgentId } from "@/lib/investigation";
import { WorkflowGraph } from "@/components/workflow/WorkflowGraph";
import { RiskPanel } from "@/components/panels/RiskPanel";
import { TimelinePanel } from "@/components/panels/TimelinePanel";
import { EventLog } from "@/components/panels/EventLog";
import { EvidencePanel } from "@/components/panels/EvidencePanel";
import { StateInspector } from "@/components/panels/StateInspector";
import { HumanReviewWorkbench } from "@/components/panels/HumanReviewWorkbench";
import { AgentDetailsDrawer } from "@/components/panels/AgentDetailsDrawer";
import { ControlPanel } from "@/components/ControlPanel";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Sentinel · AI Investigation Command Center" },
      { name: "description", content: "Live AI agent orchestration for KYC, AML and compliance investigations." },
      { property: "og:title", content: "Sentinel · AI Investigation Command Center" },
      { property: "og:description", content: "Live AI agent orchestration for KYC, AML and compliance investigations." },
    ],
  }),
  component: Index,
});

function Index() {
  const { state, agentDetails, start, decide, reset, running: backendRunning } = useInvestigation();
  const [selectedAgent, setSelectedAgent] = useState<AgentId | null>(null);
  // console.log("Investigation state:", state);
  const running = backendRunning || (state.phase !== "IDLE" && state.phase !== "DONE");

  return (
    <div className="min-h-screen cyber-grid">
      {/* Header */}
      <header className="border-b border-[color:var(--color-panel-border)] backdrop-blur-md sticky top-0 z-40"
        style={{ background: "oklch(0.16 0.025 250 / 0.7)" }}
      >
        <div className="max-w-[1600px] mx-auto px-6 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg grid place-items-center"
              style={{
                background: "linear-gradient(135deg, var(--color-primary), oklch(0.5 0.2 270))",
                boxShadow: "0 0 20px -2px var(--color-primary)",
              }}>
              <Shield size={18} className="text-background" />
            </div>
            <div>
              <div className="font-semibold tracking-tight leading-none">SENTINEL</div>
              <div className="text-[10px] mono uppercase tracking-widest text-muted-foreground mt-1">
                AI Investigation · Command Center
              </div>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="hidden md:flex items-center gap-2 text-[10px] mono uppercase tracking-widest text-muted-foreground">
              <Activity size={12} className="text-primary" />
              <span>Case KYC-3082 · {state.decision || "Idle"}</span>
            </div>
            <ControlPanel onStart={start} onReset={reset} running={running} />
          </div>
        </div>
      </header>

      <main className="max-w-[1600px] mx-auto px-6 py-6 grid gap-6 lg:grid-cols-[1fr_400px]">
        {/* Left: Workflow Graph */}
        <div className="space-y-6 min-w-0">
          <WorkflowGraph
            state={state}
            selectedAgent={selectedAgent}
            onAgentClick={(id) => setSelectedAgent(id)}
          />
          <div className="grid gap-6 md:grid-cols-2">
            <EventLog events={state.events} />
            <StateInspector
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
          </div>
        </div>

        {/* Right: Intelligence Stack */}
        <aside className="space-y-6">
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
          <TimelinePanel events={state.events} />
          <EvidencePanel evidence={state.evidence} />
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

