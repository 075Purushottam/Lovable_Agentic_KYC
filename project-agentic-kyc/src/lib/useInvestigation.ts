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
      if (data.case_id && !next.caseId) {
        next = { ...next, caseId: String(data.case_id) };
      }
      if (data.agent && data.status) {
        next = {
          ...next,
          status: { ...next.status, [data.agent as AgentId]: data.status as AgentStatus },
        };
      }
      if (data.agent === "COMPLIANCE_AGENT" && data.status === "COMPLETED") {
          next = { ...next, reportReady: true };
      }
      if (typeof data.risk_score === "number") {
        next = { ...next, riskScore: data.risk_score };
      }
      if (data.event === "REPORT_READY" || data.type === "REPORT_READY") {
        next = {
          ...next,
          reportReady: true,
          reportPayload: data.report ?? data.payload ?? next.reportPayload,
        };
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
            // caseId: data.case_id ?? "—",
            caseId: data.case_id ?? next.caseId ?? "—",
            riskScore: data.risk_score ?? next.riskScore,
            signals: data.signals ?? next.signals,
          },
        };
      }
      if(data.agent === "COMPLIANCE_AGENT" && (data.status === "COMPLETED" || data.status === "REPORT_READY")) {
        next = { ...next, phase: "DONE" };
        setRunning(false);
      }
      return next;
    });

    if (data.agent && data.agent_details) {
      setAgentDetails((prev) => ({ ...prev, [data.agent as AgentId]: data.agent_details }));
    }
    console.log("Received Agent Details:", agentDetails);
  });

  const start = useCallback(async (caseId?: string) => {
    setState({ ...INITIAL_STATE, status: { ...INITIAL_STATE.status }, phase: "PRE_REVIEW", decision: "Investigating", caseId: caseId ?? null, });
    setAgentDetails({});
    setRunning(true);
    try {
      await startInvestigation(caseId);
    } catch (err) {
      console.error(err);
      setRunning(false);
    }
  }, []);

  const decide = useCallback(
    async (action: "APPROVE" | "REJECT" | "ESCALATE") => {
      const caseId = state.pendingReview?.caseId;
      if (!caseId) return;
      const branchAgent: AgentId =
        action === "APPROVE" ? "APPROVE_AGENT" :
        action === "REJECT" ? "REJECT_AGENT" : "ESCALATE_AGENT";
      setState((s) => ({
        ...s,
        reviewAction: action,
        selectedRoute: action,
        phase: "POST_REVIEW",
        pendingReview: null,
        decision: `${action}`,
        status: {
          ...s.status,
          HUMAN_REVIEW_AGENT: "COMPLETED",
          [branchAgent]: "RUNNING",
        },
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
