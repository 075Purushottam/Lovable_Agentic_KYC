export type AgentStatus = "IDLE" | "RUNNING" | "COMPLETED" | "WAITING" | "ERROR";

export type AgentId =
  | "DOCUMENT_QUALITY_AGENT"
  | "OCR_AGENT"
  | "AML_AGENT"
  | "ADVERSE_MEDIA_AGENT"
  | "RISK_AGENT"
  | "HUMAN_REVIEW_AGENT"
  | "APPROVE_AGENT"
  | "REJECT_AGENT"
  | "ESCALATE_AGENT"
  | "COMPLIANCE_AGENT";


export type AgentMap = Record<AgentId, AgentStatus>;

export interface TimelineEvent {
  timestamp: string;
  agent: string;
  status?: string;
  message: string;
}

export interface EvidenceItem {
  title: string;
  agent: string;
  confidence?: number;
  source?: string;
  details: string[];
}

export interface AgentMeta {
  confidence?: number;
  durationMs?: number;
}

export interface AgentDetails {
  input: string[];
  checks: string[];
  finding: string;
  confidence: string;
  risk_impact: string;
}

export const AGENT_ORDER: AgentId[] = [
  "DOCUMENT_QUALITY_AGENT",
  "OCR_AGENT",
  "AML_AGENT",
  "ADVERSE_MEDIA_AGENT",
  "RISK_AGENT",
  "HUMAN_REVIEW_AGENT",
  "APPROVE_AGENT",
  "REJECT_AGENT",
  "ESCALATE_AGENT",
  "COMPLIANCE_AGENT",
];

export const AGENT_LABELS: Record<AgentId, string> = {
  DOCUMENT_QUALITY_AGENT: "Document Validation",
  OCR_AGENT: "Document Extraction",
  AML_AGENT: "AML Screening",
  ADVERSE_MEDIA_AGENT: "Adverse Media",
  RISK_AGENT: "Risk Scoring",
  HUMAN_REVIEW_AGENT: "Human Review",
  APPROVE_AGENT: "Approver Agent",
  REJECT_AGENT: "Rejection Agent",
  ESCALATE_AGENT: "Escalation Agent",
  COMPLIANCE_AGENT: "Compliance Agent",
};

export const INITIAL_STATUS: AgentMap = {
  DOCUMENT_QUALITY_AGENT: "IDLE",
  OCR_AGENT: "IDLE",
  AML_AGENT: "IDLE",
  ADVERSE_MEDIA_AGENT: "IDLE",
  RISK_AGENT: "IDLE",
  HUMAN_REVIEW_AGENT: "IDLE",
  APPROVE_AGENT: "IDLE",
  REJECT_AGENT: "IDLE",
  ESCALATE_AGENT: "IDLE",
  COMPLIANCE_AGENT: "IDLE",
};


export const AGENT_DETAILS: Record<AgentId, AgentDetails> = {
  DOCUMENT_QUALITY_AGENT: {
    input: ["Case ID: KYC-3082", "Customer Profile", "Investigation Scope"],
    checks: ["Determine agent sequence", "Allocate resources", "Define risk thresholds"],
    finding: "Standard KYC pipeline plan generated with parallel OCR + AML branches.",
    confidence: "98%",
    risk_impact: "+0",
  },
  OCR_AGENT: {
    input: ["Passport scan (PDF)", "Proof of address", "Selfie image"],
    checks: ["MRZ extraction", "Face match", "Document authenticity"],
    finding: "All three documents extracted cleanly. MRZ checksum valid.",
    confidence: "96%",
    risk_impact: "+0",
  },
  AML_AGENT: {
    input: ["Customer Name", "DOB", "Nationality", "Address"],
    checks: ["Global watchlist", "OFAC sanctions", "PEP screening", "Interpol notices"],
    finding: "Potential watchlist match — name + DOB partial overlap.",
    confidence: "91%",
    risk_impact: "+20",
  },
  ADVERSE_MEDIA_AGENT: {
    input: ["Customer Name", "Known aliases", "Jurisdictions"],
    checks: ["News scan (5y)", "Litigation records", "Regulatory filings"],
    finding: "2 adverse news articles referenced subject — financial misconduct allegations.",
    confidence: "78%",
    risk_impact: "+10",
  },
  RISK_AGENT: {
    input: ["AML signals", "Adverse media signals", "Jurisdiction risk"],
    checks: ["Weighted risk model", "Threshold evaluation", "Routing decision"],
    finding: "Composite risk score: 35 (Moderate). Routing to Human Review.",
    confidence: "94%",
    risk_impact: "Score: 35",
  },
  HUMAN_REVIEW_AGENT: {
    input: ["Case summary", "Evidence dossier", "Risk explainability"],
    checks: ["Analyst approve / reject / escalate"],
    finding: "Awaiting analyst decision.",
    confidence: "—",
    risk_impact: "—",
  },
  APPROVE_AGENT: {
    input: ["Analyst decision: APPROVE"],
    checks: ["Decision logging", "Audit trail entry"],
    finding: "Case approved by analyst. Forwarding to Compliance.",
    confidence: "100%",
    risk_impact: "—",
  },
  REJECT_AGENT: {
    input: ["Analyst decision: REJECT"],
    checks: ["Decision logging", "Customer notification", "Audit trail entry"],
    finding: "Case rejected by analyst. Application denied.",
    confidence: "100%",
    risk_impact: "—",
  },
  ESCALATE_AGENT: {
    input: ["Analyst decision: ESCALATE"],
    checks: ["Source of funds review", "Beneficial owner deep dive", "Site visit"],
    finding: "Escalated for enhanced due diligence and senior review.",
    confidence: "—",
    risk_impact: "—",
  },

  COMPLIANCE_AGENT: {
    input: ["Final case decision", "Full evidence chain"],
    checks: ["Regulatory report", "SAR filing eval", "Case closure"],
    finding: "Compliance package generated. Case closed.",
    confidence: "100%",
    risk_impact: "—",
  },
};

export interface EngineState {
  status: AgentMap;
  events: TimelineEvent[];
  evidence: EvidenceItem[];
  riskScore: number;
  signals: string[];
  decision: string;
  pendingReview: {
    caseId: string;
    riskScore: number;
    signals: string[];
  } | null;
  reviewAction: "APPROVE" | "REJECT" | "ESCALATE" | null;
  selectedRoute: "APPROVE" | "REJECT" | "ESCALATE" | null;
  phase: "IDLE" | "PRE_REVIEW" | "AWAITING_REVIEW" | "POST_REVIEW" | "DONE";
  meta: Partial<Record<AgentId, AgentMeta>>;
  caseId: string | null;
  reportReady: boolean;
  reportPayload: Record<string, unknown> | null;
}

export const INITIAL_STATE: EngineState = {
  status: { ...INITIAL_STATUS },
  events: [],
  evidence: [],
  riskScore: 0,
  signals: [],
  decision: "",
  pendingReview: null,
  reviewAction: null,
  selectedRoute: null,
  phase: "IDLE",
  meta: {},
  caseId: null,
  reportReady: false,
  reportPayload: null
};

export function nowStamp() {
  const d = new Date();
  return d.toTimeString().slice(0, 8);
}
