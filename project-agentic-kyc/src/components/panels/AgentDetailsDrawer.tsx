// import { AGENT_DETAILS, AGENT_LABELS, AgentId } from "@/lib/investigation";
// import { X } from "lucide-react";

// export function AgentDetailsDrawer({
//   agentId,
//   onClose,
// }: {
//   agentId: AgentId | null;
//   onClose: () => void;
// }) {
//   if (!agentId) return null;
//   const details = AGENT_DETAILS[agentId];
//   const label = AGENT_LABELS[agentId];

//   return (
//     <div
//       className="fixed top-0 right-0 h-full z-50 animate-slide-in-right"
//       style={{ width: 420, maxWidth: "100vw" }}
//     >
//       <div className="panel h-full flex flex-col" style={{ borderRadius: 0, borderRight: "none" }}>
//         <div className="panel-header">
//           <span><span className="dot" /> Agent Inspector</span>
//           <button className="btn-ghost !p-1.5" onClick={onClose} aria-label="Close">
//             <X size={14} />
//           </button>
//         </div>
//         <div className="p-5 overflow-auto flex-1 space-y-5">
//           <div>
//             <div className="text-[10px] mono uppercase tracking-widest text-muted-foreground">
//               {agentId}
//             </div>
//             <h2 className="text-2xl font-semibold mt-1">{label}</h2>
//           </div>

//           <Section title="Input Received">
//             <ul className="space-y-1">
//               {details.input.map((i, k) => (
//                 <li key={k} className="text-sm flex gap-2">
//                   <span className="text-primary mono">›</span>{i}
//                 </li>
//               ))}
//             </ul>
//           </Section>

//           <Section title="Checks Performed">
//             <ul className="space-y-1">
//               {details.checks.map((i, k) => (
//                 <li key={k} className="text-sm flex gap-2">
//                   <span style={{ color: "var(--color-status-completed)" }} className="mono">✓</span>{i}
//                 </li>
//               ))}
//             </ul>
//           </Section>

//           <Section title="Finding">
//             <p className="text-sm text-foreground/90 leading-relaxed">{details.finding}</p>
//           </Section>

//           <div className="grid grid-cols-2 gap-3">
//             <Metric label="Confidence" value={details.confidence} color="var(--color-status-completed)" />
//             <Metric label="Risk Impact" value={details.risk_impact} color="var(--color-status-waiting)" />
//           </div>

//           <Section title="Reasoning Chain">
//             <div className="rounded-lg p-3" style={{ background: "oklch(0.22 0.03 250 / 0.5)", border: "1px solid var(--color-panel-border)" }}>
//               <div className="mono text-xs space-y-1 text-foreground/85">
//                 <div>{label}</div>
//                 <div className="pl-4">├── {details.checks[0]}</div>
//                 {details.checks[1] && <div className="pl-4">├── {details.checks[1]}</div>}
//                 {details.checks[2] && <div className="pl-4">├── {details.checks[2]}</div>}
//                 <div className="pl-4">▼</div>
//                 <div className="pl-4" style={{ color: "var(--color-status-waiting)" }}>
//                   {details.risk_impact}
//                 </div>
//               </div>
//             </div>
//           </Section>
//         </div>
//       </div>
//     </div>
//   );
// }

// function Section({ title, children }: { title: string; children: React.ReactNode }) {
//   return (
//     <div>
//       <div className="text-[10px] mono uppercase tracking-widest text-muted-foreground mb-2">
//         {title}
//       </div>
//       {children}
//     </div>
//   );
// }

// function Metric({ label, value, color }: { label: string; value: string; color: string }) {
//   return (
//     <div className="rounded-md p-3" style={{ background: "oklch(0.22 0.03 250 / 0.5)", border: "1px solid var(--color-panel-border)" }}>
//       <div className="text-[10px] mono uppercase tracking-widest text-muted-foreground">{label}</div>
//       <div className="mono text-lg font-semibold mt-1" style={{ color }}>{value}</div>
//     </div>
//   );
// }
import { AGENT_DETAILS, AGENT_LABELS, AgentDetails, AgentId } from "@/lib/investigation";
import { X } from "lucide-react";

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
  // Prefer live agent_details streamed from the backend, fall back to the static reference.
  const merged: AgentDetails = {
    ...AGENT_DETAILS[agentId],
    ...((liveDetails ?? {}) as Partial<AgentDetails>),
  };
  const details = merged;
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
            <div className="text-[10px] mono uppercase tracking-widest text-muted-foreground">
              {agentId}
            </div>
            <h2 className="text-2xl font-semibold mt-1">{label}</h2>
          </div>

          <Section title="Input Received">
            <ul className="space-y-1">
              {details.input.map((i, k) => (
                <li key={k} className="text-sm flex gap-2">
                  <span className="text-primary mono">›</span>{i}
                </li>
              ))}
            </ul>
          </Section>

          <Section title="Checks Performed">
            <ul className="space-y-1">
              {details.checks.map((i, k) => (
                <li key={k} className="text-sm flex gap-2">
                  <span style={{ color: "var(--color-status-completed)" }} className="mono">✓</span>{i}
                </li>
              ))}
            </ul>
          </Section>

          <Section title="Finding">
            <p className="text-sm text-foreground/90 leading-relaxed">{details.finding}</p>
          </Section>

          <div className="grid grid-cols-2 gap-3">
            <Metric label="Confidence" value={details.confidence} color="var(--color-status-completed)" />
            <Metric label="Risk Impact" value={details.risk_impact} color="var(--color-status-waiting)" />
          </div>

          <Section title="Reasoning Chain">
            <div className="rounded-lg p-3" style={{ background: "oklch(0.22 0.03 250 / 0.5)", border: "1px solid var(--color-panel-border)" }}>
              <div className="mono text-xs space-y-1 text-foreground/85">
                <div>{label}</div>
                <div className="pl-4">├── {details.checks[0]}</div>
                {details.checks[1] && <div className="pl-4">├── {details.checks[1]}</div>}
                {details.checks[2] && <div className="pl-4">├── {details.checks[2]}</div>}
                <div className="pl-4">▼</div>
                <div className="pl-4" style={{ color: "var(--color-status-waiting)" }}>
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
      <div className="text-[10px] mono uppercase tracking-widest text-muted-foreground mb-2">
        {title}
      </div>
      {children}
    </div>
  );
}

function Metric({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <div className="rounded-md p-3" style={{ background: "oklch(0.22 0.03 250 / 0.5)", border: "1px solid var(--color-panel-border)" }}>
      <div className="text-[10px] mono uppercase tracking-widest text-muted-foreground">{label}</div>
      <div className="mono text-lg font-semibold mt-1" style={{ color }}>{value}</div>
    </div>
  );
}
