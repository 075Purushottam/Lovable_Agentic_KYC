// import { useCallback, useEffect, useRef, useState } from "react";
// import {
//   AgentId,
//   EngineState,
//   EvidenceItem,
//   INITIAL_STATE,
//   TimelineEvent,
//   nowStamp,
// } from "./investigation";

// type Action =
//   | { type: "RESET" }
//   | { type: "PATCH"; patch: Partial<EngineState> }
//   | { type: "SET_STATUS"; agent: AgentId; status: EngineState["status"][AgentId] }
//   | { type: "META"; agent: AgentId; confidence?: number; durationMs?: number }
//   | { type: "EVENT"; event: TimelineEvent }
//   | { type: "EVIDENCE"; item: EvidenceItem }
//   | { type: "SIGNAL"; signal: string }
//   | { type: "RISK"; score: number };

// function reducer(state: EngineState, a: Action): EngineState {
//   switch (a.type) {
//     case "RESET":
//       return { ...INITIAL_STATE, status: { ...INITIAL_STATE.status } };
//     case "PATCH":
//       return { ...state, ...a.patch };
//     case "SET_STATUS":
//       return { ...state, status: { ...state.status, [a.agent]: a.status } };
//     case "META":
//       return {
//         ...state,
//         meta: {
//           ...state.meta,
//           [a.agent]: {
//             ...(state.meta[a.agent] ?? {}),
//             ...(a.confidence !== undefined ? { confidence: a.confidence } : {}),
//             ...(a.durationMs !== undefined ? { durationMs: a.durationMs } : {}),
//           },
//         },
//       };
//     case "EVENT":
//       return { ...state, events: [...state.events, a.event] };
//     case "EVIDENCE":
//       return { ...state, evidence: [...state.evidence, a.item] };
//     case "SIGNAL":
//       return state.signals.includes(a.signal)
//         ? state
//         : { ...state, signals: [...state.signals, a.signal] };
//     case "RISK":
//       return { ...state, riskScore: a.score };
//   }
// }

// export function useInvestigation() {
//   const [state, setState] = useState<EngineState>(INITIAL_STATE);
//   const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
//   const dispatch = useCallback((a: Action) => setState((s) => reducer(s, a)), []);

//   const clearTimers = () => {
//     timers.current.forEach(clearTimeout);
//     timers.current = [];
//   };

//   useEffect(() => () => clearTimers(), []);

//   const schedule = (fn: () => void, delay: number) => {
//     const t = setTimeout(fn, delay);
//     timers.current.push(t);
//   };

//   const ev = (agent: string, message: string, status?: string): TimelineEvent => ({
//     timestamp: nowStamp(),
//     agent,
//     status,
//     message,
//   });

//   const runAgent = (
//     agent: AgentId,
//     label: string,
//     duration: number,
//     startMsg: string,
//     onComplete: () => void,
//     completeMsg: string,
//     confidence?: number
//   ) => {
//     dispatch({ type: "SET_STATUS", agent, status: "RUNNING" });
//     dispatch({ type: "EVENT", event: ev(label, startMsg, "RUNNING") });
//     schedule(() => {
//       dispatch({ type: "SET_STATUS", agent, status: "COMPLETED" });
//       dispatch({
//         type: "META",
//         agent,
//         durationMs: duration,
//         ...(confidence !== undefined ? { confidence } : {}),
//       });
//       dispatch({ type: "EVENT", event: ev(label, completeMsg, "COMPLETED") });
//       onComplete();
//     }, duration);
//   };

//   const start = useCallback(() => {
//     clearTimers();
//     dispatch({ type: "RESET" });
//     dispatch({ type: "PATCH", patch: { phase: "PRE_REVIEW", decision: "Investigating" } });

//     // Planner
//     schedule(() => {
//       runAgent(
//         "PLANNER_AGENT",
//         "PLANNER_AGENT",
//         900,
//         "Drafting investigation plan…",
//         () => {
//           dispatch({
//             type: "EVIDENCE",
//             item: {
//               title: "Investigation Plan",
//               agent: "Planner Agent",
//               confidence: 98,
//               source: "Internal policy",
//               details: [
//                 "Pipeline: OCR → AML → Adverse Media → Risk → Compliance",
//                 "Risk thresholds: <25 approve, 25-60 review, >60 EDD",
//                 "Estimated runtime: 8s",
//               ],
//             },
//           });
//           // OCR
//           runAgent(
//             "OCR_AGENT",
//             "OCR_AGENT",
//             1100,
//             "Extracting passport MRZ and selfie match…",
//             () => {
//               dispatch({
//                 type: "EVIDENCE",
//                 item: {
//                   title: "Identity Documents",
//                   agent: "OCR Agent",
//                   confidence: 96,
//                   source: "Passport + Utility bill",
//                   details: [
//                     "MRZ checksum: VALID",
//                     "Face match score: 0.94",
//                     "Address verified against utility bill",
//                   ],
//                 },
//               });
//               // AML
//               runAgent(
//                 "AML_AGENT",
//                 "AML_AGENT",
//                 1400,
//                 "Screening global watchlists, sanctions, PEP…",
//                 () => {
//                   dispatch({ type: "SIGNAL", signal: "AML Watchlist Match" });
//                   dispatch({ type: "RISK", score: 20 });
//                   dispatch({
//                     type: "EVIDENCE",
//                     item: {
//                       title: "AML Finding",
//                       agent: "AML Agent",
//                       confidence: 91,
//                       source: "Global Watchlist",
//                       details: [
//                         "Potential match — name + DOB partial overlap",
//                         "Jurisdiction: high-risk",
//                         "Risk contribution: +20",
//                       ],
//                     },
//                   });
//                   // Adverse Media
//                   runAgent(
//                     "ADVERSE_MEDIA_AGENT",
//                     "ADVERSE_MEDIA_AGENT",
//                     1200,
//                     "Scanning 5y of news + litigation records…",
//                     () => {
//                       dispatch({ type: "SIGNAL", signal: "Adverse Media" });
//                       dispatch({ type: "RISK", score: 30 });
//                       dispatch({
//                         type: "EVIDENCE",
//                         item: {
//                           title: "Adverse Media",
//                           agent: "Adverse Media Agent",
//                           confidence: 78,
//                           source: "News + filings",
//                           details: [
//                             "2 articles referencing financial misconduct",
//                             "1 litigation record (civil, dismissed)",
//                             "Risk contribution: +10",
//                           ],
//                         },
//                       });
//                       // Risk
//                       runAgent(
//                         "RISK_AGENT",
//                         "RISK_AGENT",
//                         1000,
//                         "Computing composite risk + routing…",
//                         () => {
//                           dispatch({ type: "SIGNAL", signal: "Jurisdiction Risk" });
//                           dispatch({ type: "RISK", score: 35 });
//                           dispatch({
//                             type: "EVIDENCE",
//                             item: {
//                               title: "Risk Scoring",
//                               agent: "Risk Agent",
//                               confidence: 94,
//                               source: "Composite model",
//                               details: [
//                                 "AML +20, Adverse +10, Jurisdiction +5",
//                                 "Composite: 35 (Moderate)",
//                                 "Routing: HUMAN_REVIEW",
//                               ],
//                             },
//                           });
//                           dispatch({
//                             type: "PATCH",
//                             patch: {
//                               selectedRoute: "HUMAN_REVIEW",
//                               phase: "AWAITING_REVIEW",
//                               decision: "Awaiting Review",
//                               pendingReview: {
//                                 caseId: "KYC-3082",
//                                 riskScore: 35,
//                                 signals: [
//                                   "AML Watchlist Match",
//                                   "Adverse Media",
//                                   "Jurisdiction Risk",
//                                 ],
//                               },
//                             },
//                           });
//                           dispatch({
//                             type: "SET_STATUS",
//                             agent: "HUMAN_REVIEW_AGENT",
//                             status: "WAITING",
//                           });
//                           dispatch({
//                             type: "EVENT",
//                             event: ev(
//                               "HUMAN_REVIEW_AGENT",
//                               "⏸ Workflow paused — awaiting analyst decision",
//                               "WAITING"
//                             ),
//                           });
//                         },
//                         "Risk score 35 — routing to Human Review",
//                         94
//                       );
//                     },
//                     "2 adverse references found — confidence 78%",
//                     78
//                   );
//                 },
//                 "Potential watchlist match — confidence 91%",
//                 91
//               );
//             },
//             "Documents extracted and validated",
//             96
//           );
//         },
//         "Plan generated — 9 agents scheduled",
//         98
//       );
//     }, 200);
//   }, [dispatch]);

//   const decide = useCallback(
//     (action: "APPROVE" | "REJECT" | "ESCALATE") => {
//       if (state.phase !== "AWAITING_REVIEW") return;
//       dispatch({
//         type: "PATCH",
//         patch: { reviewAction: action, phase: "POST_REVIEW", pendingReview: null },
//       });
//       dispatch({
//         type: "SET_STATUS",
//         agent: "HUMAN_REVIEW_AGENT",
//         status: "COMPLETED",
//       });
//       dispatch({
//         type: "EVENT",
//         event: ev("HUMAN_REVIEW_AGENT", `Analyst decision: ${action}`, "COMPLETED"),
//       });

//       const branchAgent: AgentId =
//         action === "APPROVE" ? "APPROVE_AGENT" : action === "ESCALATE" ? "EDD_AGENT" : "EDD_AGENT";
//       const branchLabel = action === "APPROVE" ? "APPROVE_AGENT" : "EDD_AGENT";

//       runAgent(
//         branchAgent,
//         branchLabel,
//         900,
//         action === "APPROVE"
//           ? "Logging approval and audit trail…"
//           : action === "ESCALATE"
//             ? "Triggering enhanced due diligence…"
//             : "Logging rejection rationale…",
//         () => {
//           runAgent(
//             "COMPLIANCE_AGENT",
//             "COMPLIANCE_AGENT",
//             1100,
//             "Generating compliance report + case closure…",
//             () => {
//               dispatch({
//                 type: "EVIDENCE",
//                 item: {
//                   title: "Compliance Package",
//                   agent: "Compliance Agent",
//                   confidence: 100,
//                   source: "Final report",
//                   details: [
//                     `Final decision: ${action}`,
//                     "Regulatory report generated",
//                     action === "REJECT" ? "SAR filing recommended" : "No SAR required",
//                   ],
//                 },
//               });
//               dispatch({
//                 type: "PATCH",
//                 patch: {
//                   phase: "DONE",
//                   decision:
//                     action === "APPROVE"
//                       ? "Approved"
//                       : action === "REJECT"
//                         ? "Rejected"
//                         : "Escalated → EDD",
//                 },
//               });
//             },
//             `Investigation complete — ${action}`,
//             100
//           );
//         },
//         action === "APPROVE" ? "Approval logged" : "Branch action logged"
//       );
//     },
//     [state.phase, dispatch]
//   );

//   const reset = useCallback(() => {
//     clearTimers();
//     dispatch({ type: "RESET" });
//   }, [dispatch]);

//   return { state, start, decide, reset };
// }
import { useCallback, useState } from "react";
import {
  AgentId,
  AgentStatus,
  EngineState,
  INITIAL_STATE,
  TimelineEvent,
  nowStamp,
} from "./investigation";
import { startInvestigation, submitReview } from "./api";
import { useWebSocket } from "@/hooks/useWebSocket";

/** Live agent_details payload, keyed by AgentId (free-form from backend). */
export type AgentDetailsMap = Partial<Record<AgentId, Record<string, unknown>>>;

function normalizeEvent(data: any): TimelineEvent {
  const message =
    data.message ??
    data.event ??
    data.description ??
    (typeof data === "string" ? data : JSON.stringify(data));
  return {
    timestamp: data.timestamp ?? nowStamp(),
    agent: data.agent ?? "SYSTEM",
    status: data.status,
    message: String(message),
  };
}

export function useInvestigation() {
  const [state, setState] = useState<EngineState>(INITIAL_STATE);
  const [agentDetails, setAgentDetails] = useState<AgentDetailsMap>({});
  const [running, setRunning] = useState(false);

  useWebSocket((data: any) => {
    setState((prev) => {
      let next: EngineState = { ...prev, events: [...prev.events, normalizeEvent(data)] };

      if (data.agent && data.status) {
        next = {
          ...next,
          status: { ...next.status, [data.agent as AgentId]: data.status as AgentStatus },
        };
      }
      if (typeof data.risk_score === "number") {
        next = { ...next, riskScore: data.risk_score };
      }
      if (data.signal && !next.signals.includes(data.signal)) {
        next = { ...next, signals: [...next.signals, data.signal] };
      }
      if (data.final_decision) {
        next = { ...next, decision: data.final_decision, phase: "DONE" };
      }
      if (data.evidence) {
        next = { ...next, evidence: [...next.evidence, data.evidence] };
      }
      if (data.route) {
        next = { ...next, selectedRoute: data.route };
      }
      if (data.status === "WAITING") {
        next = {
          ...next,
          phase: "AWAITING_REVIEW",
          decision: "Awaiting Review",
          pendingReview: {
            caseId: data.case_id ?? "—",
            riskScore: data.risk_score ?? next.riskScore,
            signals: data.signals ?? next.signals,
          },
        };
      }
      return next;
    });

    if (data.agent && data.agent_details) {
      setAgentDetails((prev) => ({ ...prev, [data.agent as AgentId]: data.agent_details }));
    }
  });

  const start = useCallback(async () => {
    setState({ ...INITIAL_STATE, status: { ...INITIAL_STATE.status }, phase: "PRE_REVIEW", decision: "Investigating" });
    setAgentDetails({});
    setRunning(true);
    try {
      await startInvestigation();
    } catch (err) {
      console.error(err);
      setRunning(false);
    }
  }, []);

  const decide = useCallback(
    async (action: "APPROVE" | "REJECT" | "ESCALATE") => {
      const caseId = state.pendingReview?.caseId;
      if (!caseId) return;
      setState((s) => ({
        ...s,
        reviewAction: action,
        phase: "POST_REVIEW",
        pendingReview: null,
      }));
      try {
        await submitReview(caseId, action);
      } catch (err) {
        console.error(err);
      }
    },
    [state.pendingReview],
  );

  const reset = useCallback(() => {
    setState({ ...INITIAL_STATE, status: { ...INITIAL_STATE.status } });
    setAgentDetails({});
    setRunning(false);
  }, []);

  return { state, agentDetails, start, decide, reset, running };
}
