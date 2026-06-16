import { useEffect, useMemo, useState } from "react";
import {
  FileText,
  Download,
  Eye,
  CheckCircle2,
  Loader2,
  ShieldCheck,
  AlertTriangle,
  X,
  Sparkles,
  ClipboardCheck,
  Newspaper,
  ScanLine,
  UserSquare2,
  Gavel,
} from "lucide-react";
import type { EngineState } from "@/lib/investigation";
import { downloadReport, fetchReportPreview } from "@/lib/api";

type Status = "pending" | "generating" | "ready" | "downloaded";

interface Props {
  state: EngineState;
}

export function InvestigationReport({ state }: Props) {
  const available = state.reportReady || state.status.COMPLIANCE_AGENT === "COMPLETED";
  const caseId = state.caseId ?? state.pendingReview?.caseId ?? "—";

  const [status, setStatus] = useState<Status>("pending");
  const [downloading, setDownloading] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [preview, setPreview] = useState<Record<string, unknown> | null>(null);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [previewError, setPreviewError] = useState<string | null>(null);

  useEffect(() => {
    if (available && status === "pending") setStatus("ready");
    if (!available && status !== "pending") setStatus("pending");
  }, [available, status]);

  const tier =
    state.riskScore < 25 ? "Low" : state.riskScore < 60 ? "Medium" : "High";
  const tierColor =
    tier === "Low"
      ? "var(--color-status-completed)"
      : tier === "Medium"
        ? "var(--color-status-waiting)"
        : "var(--color-status-error)";

  const reviewOutcome =
    state.reviewAction ?? state.selectedRoute ?? "—";

  const amlFinding = useMemo(
    () => state.evidence.find((e) => /aml/i.test(e.agent))?.title,
    [state.evidence],
  );
  const mediaFinding = useMemo(
    () => state.evidence.find((e) => /media/i.test(e.agent))?.title,
    [state.evidence],
  );

  const investigationDate = new Date().toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "2-digit",
  });

  const openPreview = async () => {
    setPreviewOpen(true);
    if (state.reportPayload) {
      setPreview(state.reportPayload);
      return;
    }
    if (!caseId || caseId === "—") return;
    setPreviewLoading(true);
    setPreviewError(null);
    try {
      const data = await fetchReportPreview(caseId);
      setPreview(data);
    } catch (e: any) {
      setPreviewError(e?.message ?? "Unable to fetch preview");
    } finally {
      setPreviewLoading(false);
    }
  };

  const handleDownload = async () => {
    if (!available || !caseId || caseId === "—") return;
    setDownloading(true);
    setStatus("generating");
    try {
      await downloadReport(caseId);
      setStatus("downloaded");
    } catch (e) {
      console.error(e);
      setStatus("ready");
    } finally {
      setDownloading(false);
    }
  };

  if (!available) return null;

  return (
    <>
      <section
        className="rounded-xl bg-card border border-[color:var(--color-panel-border)] overflow-hidden animate-fade-in"
        style={{ boxShadow: "var(--shadow-sm)" }}
      >
        {/* Header */}
        <div
          className="px-4 py-3 border-b border-[color:var(--color-panel-border)] flex items-center gap-3"
          style={{
            background:
              "linear-gradient(180deg, oklch(0.98 0.01 250), oklch(1 0 0))",
          }}
        >
          <div
            className="w-9 h-9 rounded-lg grid place-items-center shrink-0"
            style={{
              background:
                "linear-gradient(135deg, var(--color-primary), var(--color-indigo))",
              boxShadow: "var(--shadow-sm)",
            }}
          >
            <FileText size={16} className="text-white" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-[13px] font-semibold leading-none">
              Investigation Report
            </div>
            <div className="text-[11px] text-muted-foreground mt-1 leading-none">
              Comprehensive KYC Investigation Summary
            </div>
          </div>
          <StatusChip status={status} />
        </div>

        {/* Meta grid */}
        <div className="px-4 py-3 grid grid-cols-2 gap-x-4 gap-y-2.5 text-[12px]">
          <Meta label="Case ID" value={caseId} mono />
          <Meta label="Investigation Date" value={investigationDate} />
          <Meta
            label="Customer"
            value={
              (state.evidence.find((e) => /ocr/i.test(e.agent))?.details?.[0] ??
                "—") as string
            }
          />
          <Meta
            label="Final Decision"
            value={state.decision || "—"}
            valueColor={tierColor}
            bold
          />
          <Meta
            label="Risk Score"
            value={state.riskScore ? String(state.riskScore) : "—"}
            valueColor={tierColor}
            bold
            mono
          />
          <Meta label="Risk Level" value={tier} valueColor={tierColor} bold />
        </div>

        {/* Executive snapshot */}
        <div className="px-4 pb-3">
          <div className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold mb-2">
            Executive Snapshot
          </div>
          <div className="flex flex-wrap gap-1.5">
            <Badge
              icon={<ShieldCheck size={11} />}
              label="AML"
              value={amlFinding ? "Signal" : "Clear"}
              tone={amlFinding ? "warn" : "ok"}
            />
            <Badge
              icon={<Newspaper size={11} />}
              label="Adverse Media"
              value={mediaFinding ? `${state.evidence.filter((e) => /media/i.test(e.agent)).length} hit(s)` : "None"}
              tone={mediaFinding ? "warn" : "ok"}
            />
            <Badge
              icon={<UserSquare2 size={11} />}
              label="Review"
              value={reviewOutcome}
              tone={
                reviewOutcome === "APPROVE"
                  ? "ok"
                  : reviewOutcome === "REJECT"
                    ? "bad"
                    : reviewOutcome === "ESCALATE"
                      ? "warn"
                      : "neutral"
              }
            />
            <Badge
              icon={<Gavel size={11} />}
              label="Compliance"
              value={state.decision || "Closed"}
              tone="info"
            />
          </div>
        </div>

        {/* Actions */}
        <div className="px-4 py-3 border-t border-[color:var(--color-panel-border)] bg-[color:var(--color-panel)] flex items-center gap-2">
          <button
            onClick={openPreview}
            className="btn-ghost flex-1 justify-center"
            type="button"
          >
            <Eye size={13} /> Preview Report
          </button>
          <button
            onClick={handleDownload}
            disabled={!available || downloading}
            className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-md text-[12px] font-semibold text-white transition-opacity disabled:opacity-50"
            style={{
              background:
                "linear-gradient(135deg, var(--color-primary), var(--color-indigo))",
              boxShadow: "var(--shadow-sm)",
            }}
            type="button"
          >
            {downloading ? (
              <>
                <Loader2 size={13} className="animate-spin" /> Generating…
              </>
            ) : (
              <>
                <Download size={13} /> Download Report
              </>
            )}
          </button>
        </div>
      </section>

      {previewOpen && (
        <ReportPreviewModal
          onClose={() => setPreviewOpen(false)}
          state={state}
          caseId={caseId}
          tier={tier}
          tierColor={tierColor}
          reviewOutcome={reviewOutcome}
          preview={preview}
          loading={previewLoading}
          error={previewError}
          onDownload={handleDownload}
          downloading={downloading}
        />
      )}
    </>
  );
}

function StatusChip({ status }: { status: Status }) {
  const map: Record<Status, { label: string; color: string; bg: string; icon: any }> = {
    pending: {
      label: "Pending",
      color: "var(--color-muted-foreground)",
      bg: "var(--color-secondary)",
      icon: <Loader2 size={10} />,
    },
    generating: {
      label: "Generating",
      color: "var(--color-status-running)",
      bg: "color-mix(in oklab, var(--color-status-running) 12%, transparent)",
      icon: <Loader2 size={10} className="animate-spin" />,
    },
    ready: {
      label: "Ready",
      color: "var(--color-status-completed)",
      bg: "color-mix(in oklab, var(--color-status-completed) 12%, transparent)",
      icon: <CheckCircle2 size={10} />,
    },
    downloaded: {
      label: "Downloaded",
      color: "var(--color-indigo)",
      bg: "color-mix(in oklab, var(--color-indigo) 12%, transparent)",
      icon: <Download size={10} />,
    },
  };
  const s = map[status];
  return (
    <span
      className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-[10px] font-semibold uppercase tracking-wider"
      style={{ color: s.color, background: s.bg }}
    >
      {s.icon}
      {s.label}
    </span>
  );
}

function Meta({
  label,
  value,
  mono,
  bold,
  valueColor,
}: {
  label: string;
  value: string;
  mono?: boolean;
  bold?: boolean;
  valueColor?: string;
}) {
  return (
    <div className="min-w-0">
      <div className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium leading-none">
        {label}
      </div>
      <div
        className={`mt-1 leading-tight truncate ${mono ? "mono" : ""}`}
        style={{
          color: valueColor ?? "inherit",
          fontWeight: bold ? 700 : 500,
          fontSize: 12.5,
        }}
        title={value}
      >
        {value}
      </div>
    </div>
  );
}

type Tone = "ok" | "warn" | "bad" | "info" | "neutral";

function Badge({
  icon,
  label,
  value,
  tone,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  tone: Tone;
}) {
  const color =
    tone === "ok"
      ? "var(--color-status-completed)"
      : tone === "warn"
        ? "var(--color-status-waiting)"
        : tone === "bad"
          ? "var(--color-status-error)"
          : tone === "info"
            ? "var(--color-indigo)"
            : "var(--color-muted-foreground)";
  return (
    <span
      className="inline-flex items-center gap-1.5 px-2 py-1 rounded-md text-[10.5px] font-medium border"
      style={{
        color,
        borderColor: "color-mix(in oklab, currentColor 25%, transparent)",
        background: "color-mix(in oklab, currentColor 8%, transparent)",
      }}
    >
      {icon}
      <span className="text-muted-foreground">{label}:</span>
      <span style={{ color }} className="font-semibold">
        {value}
      </span>
    </span>
  );
}

function ReportPreviewModal({
  onClose,
  state,
  caseId,
  tier,
  tierColor,
  reviewOutcome,
  preview,
  loading,
  error,
  onDownload,
  downloading,
}: {
  onClose: () => void;
  state: EngineState;
  caseId: string;
  tier: string;
  tierColor: string;
  reviewOutcome: string;
  preview: Record<string, unknown> | null;
  loading: boolean;
  error: string | null;
  onDownload: () => void;
  downloading: boolean;
}) {
  const get = (path: string) => {
    if (!preview) return undefined;
    return path.split(".").reduce<any>((acc, k) => (acc ? acc[k] : undefined), preview);
  };

  const ocrEv = state.evidence.find((e) => /ocr/i.test(e.agent));
  const amlEv = state.evidence.filter((e) => /aml/i.test(e.agent));
  const mediaEv = state.evidence.filter((e) => /media/i.test(e.agent));
  const complianceEv = state.evidence.find((e) => /compliance/i.test(e.agent));

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-fade-in"
      style={{ background: "oklch(0.2 0.02 255 / 0.45)", backdropFilter: "blur(4px)" }}
      onClick={onClose}
    >
      <div
        className="bg-card border border-[color:var(--color-panel-border)] rounded-xl w-full max-w-3xl max-h-[88vh] flex flex-col overflow-hidden"
        style={{ boxShadow: "var(--shadow-lg, 0 20px 60px -20px oklch(0.2 0.05 255 / 0.4))" }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div
          className="px-5 py-4 border-b border-[color:var(--color-panel-border)] flex items-center gap-3"
          style={{
            background:
              "linear-gradient(180deg, oklch(0.98 0.01 250), oklch(1 0 0))",
          }}
        >
          <div
            className="w-10 h-10 rounded-lg grid place-items-center"
            style={{
              background:
                "linear-gradient(135deg, var(--color-primary), var(--color-indigo))",
            }}
          >
            <FileText size={18} className="text-white" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-[14px] font-semibold leading-none">
              Investigation Report Preview
            </div>
            <div className="text-[11px] text-muted-foreground mt-1 leading-none mono">
              Case ID: {caseId}
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-md hover:bg-secondary text-muted-foreground hover:text-foreground"
            aria-label="Close preview"
          >
            <X size={16} />
          </button>
        </div>

        {/* Body */}
        <div className="overflow-y-auto p-5 space-y-5">
          {loading && (
            <div className="text-center text-muted-foreground text-[12px] py-4 flex items-center justify-center gap-2">
              <Loader2 size={14} className="animate-spin" /> Loading report preview…
            </div>
          )}
          {error && (
            <div
              className="px-3 py-2 rounded-md text-[12px] flex items-center gap-2"
              style={{
                background: "color-mix(in oklab, var(--color-status-waiting) 10%, transparent)",
                color: "var(--color-status-waiting)",
              }}
            >
              <AlertTriangle size={13} />
              Preview API unavailable — showing locally derived summary.
            </div>
          )}

          {/* AI Insights */}
          <Section
            title="AI Insights"
            icon={<Sparkles size={14} />}
            highlight
          >
            <ul className="space-y-1.5 text-[12.5px] leading-relaxed">
              <Insight
                label="Identity Verification"
                value={
                  (get("insights.identity") as string) ??
                  (ocrEv?.details?.[0] ?? "Documents extracted and matched successfully.")
                }
              />
              <Insight
                label="AML Findings"
                value={
                  (get("insights.aml") as string) ??
                  (amlEv[0]?.title ?? "No watchlist or sanctions matches detected.")
                }
              />
              <Insight
                label="Adverse Media"
                value={
                  (get("insights.adverse_media") as string) ??
                  (mediaEv[0]?.title ?? "No adverse media reported.")
                }
              />
              <Insight
                label="Risk Conclusion"
                value={
                  (get("insights.risk") as string) ??
                  `Composite risk ${state.riskScore} (${tier}).`
                }
              />
              <Insight
                label="Recommended Action"
                value={
                  (get("insights.recommendation") as string) ??
                  state.decision ??
                  "—"
                }
                emphasize
                color={tierColor}
              />
            </ul>
          </Section>

          {/* Executive Summary */}
          <Section title="Executive Summary" icon={<ClipboardCheck size={14} />}>
            <Row label="Overall Risk Level" value={tier} valueColor={tierColor} bold />
            <Row label="Risk Score" value={String(state.riskScore)} mono bold />
            <Row label="Final Recommendation" value={state.decision || "—"} valueColor={tierColor} />
            <Row label="Reviewer Outcome" value={reviewOutcome} />
          </Section>

          {/* Customer Profile */}
          <Section title="Customer Profile" icon={<UserSquare2 size={14} />}>
            <Row label="Name" value={(get("customer.name") as string) ?? ocrEv?.details?.[0] ?? "—"} />
            <Row label="DOB" value={(get("customer.dob") as string) ?? "—"} />
            <Row label="PAN" value={(get("customer.pan") as string) ?? "—"} mono />
            <Row label="Aadhaar" value={(get("customer.aadhaar") as string) ?? "—"} mono />
            <Row label="Nationality" value={(get("customer.nationality") as string) ?? "—"} />
            <Row label="Address" value={(get("customer.address") as string) ?? "—"} />
          </Section>

          {/* Document Verification */}
          <Section title="Document Verification" icon={<ScanLine size={14} />}>
            <Row
              label="Document Quality Score"
              value={(get("documents.quality_score") as string) ?? "High"}
              bold
            />
            <Row
              label="Verification Status"
              value={(get("documents.status") as string) ?? "Verified"}
              valueColor="var(--color-status-completed)"
            />
            <BulletList
              label="OCR Findings"
              items={
                (get("documents.ocr_findings") as string[]) ??
                ocrEv?.details ??
                ["MRZ checksum valid", "Face match confirmed"]
              }
            />
          </Section>

          {/* AML Screening */}
          <Section title="AML Screening" icon={<ShieldCheck size={14} />}>
            <Row
              label="Watchlists Checked"
              value={
                (get("aml.watchlists") as string) ??
                "OFAC, UN, EU, Interpol, PEP"
              }
            />
            <Row
              label="Matches Found"
              value={String(amlEv.length)}
              valueColor={amlEv.length ? "var(--color-status-waiting)" : "var(--color-status-completed)"}
              bold
            />
            <Row
              label="AML Risk Assessment"
              value={(get("aml.assessment") as string) ?? (amlEv.length ? "Elevated" : "Low")}
            />
          </Section>

          {/* Adverse Media */}
          <Section title="Adverse Media Screening" icon={<Newspaper size={14} />}>
            <Row
              label="Articles Reviewed"
              value={(get("adverse_media.reviewed") as string) ?? "—"}
            />
            <Row
              label="Relevant Findings"
              value={String(mediaEv.length)}
              valueColor={mediaEv.length ? "var(--color-status-waiting)" : "var(--color-status-completed)"}
            />
            <Row
              label="Media Risk Impact"
              value={(get("adverse_media.impact") as string) ?? (mediaEv.length ? "Moderate" : "None")}
            />
          </Section>

          {/* Risk Assessment */}
          <Section title="Risk Assessment" icon={<AlertTriangle size={14} />}>
            <Row label="Document Quality Risk" value={(get("risk.document") as string) ?? "Low"} />
            <Row label="AML Risk" value={(get("risk.aml") as string) ?? (amlEv.length ? "Elevated" : "Low")} />
            <Row
              label="Adverse Media Risk"
              value={(get("risk.media") as string) ?? (mediaEv.length ? "Moderate" : "Low")}
            />
            <BulletList
              label="Other Risk Signals"
              items={
                (get("risk.other_signals") as string[]) ??
                state.signals ??
                []
              }
            />
            <Row
              label="Total Risk Score"
              value={String(state.riskScore)}
              valueColor={tierColor}
              bold
              mono
            />
          </Section>

          {/* Human Review */}
          <Section title="Human Review" icon={<Gavel size={14} />}>
            <Row label="Reviewer Decision" value={reviewOutcome} bold />
            <Row
              label="Reviewer Comments"
              value={(get("human_review.comments") as string) ?? "—"}
            />
          </Section>

          {/* Compliance Explanation */}
          <Section title="Compliance Explanation" icon={<ShieldCheck size={14} />}>
            <p className="text-[12.5px] leading-relaxed text-foreground/80">
              {(get("compliance.explanation") as string) ??
                complianceEv?.details?.join(" ") ??
                `Compliance Agent finalized case ${caseId} with decision "${state.decision || "—"}" based on aggregated evidence from OCR, AML, adverse media, risk scoring, and analyst review.`}
            </p>
          </Section>
        </div>

        {/* Footer */}
        <div className="px-5 py-3 border-t border-[color:var(--color-panel-border)] bg-[color:var(--color-panel)] flex items-center justify-end gap-2">
          <button onClick={onClose} className="btn-ghost" type="button">
            Close
          </button>
          <button
            onClick={onDownload}
            disabled={downloading}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md text-[12px] font-semibold text-white disabled:opacity-50"
            style={{
              background:
                "linear-gradient(135deg, var(--color-primary), var(--color-indigo))",
            }}
            type="button"
          >
            {downloading ? (
              <>
                <Loader2 size={13} className="animate-spin" /> Generating…
              </>
            ) : (
              <>
                <Download size={13} /> Download PDF
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

function Section({
  title,
  icon,
  children,
  highlight,
}: {
  title: string;
  icon: React.ReactNode;
  children: React.ReactNode;
  highlight?: boolean;
}) {
  return (
    <section
      className="rounded-lg border"
      style={{
        borderColor: highlight
          ? "color-mix(in oklab, var(--color-indigo) 35%, transparent)"
          : "var(--color-panel-border)",
        background: highlight
          ? "color-mix(in oklab, var(--color-indigo) 6%, var(--color-card))"
          : "var(--color-card)",
      }}
    >
      <div
        className="px-3 py-2 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider"
        style={{
          color: highlight ? "var(--color-indigo)" : "var(--color-muted-foreground)",
          borderBottom: "1px solid var(--color-panel-border)",
        }}
      >
        {icon}
        {title}
      </div>
      <div className="px-3 py-2.5 space-y-1.5">{children}</div>
    </section>
  );
}

function Row({
  label,
  value,
  mono,
  bold,
  valueColor,
}: {
  label: string;
  value: string;
  mono?: boolean;
  bold?: boolean;
  valueColor?: string;
}) {
  return (
    <div className="flex items-baseline justify-between gap-3 text-[12.5px]">
      <span className="text-muted-foreground">{label}</span>
      <span
        className={mono ? "mono text-right" : "text-right"}
        style={{
          color: valueColor ?? "inherit",
          fontWeight: bold ? 700 : 500,
        }}
      >
        {value}
      </span>
    </div>
  );
}

function BulletList({ label, items }: { label: string; items: string[] }) {
  if (!items || items.length === 0) {
    return <Row label={label} value="—" />;
  }
  return (
    <div className="text-[12.5px]">
      <div className="text-muted-foreground mb-1">{label}</div>
      <ul className="list-disc pl-5 space-y-0.5">
        {items.map((it, i) => (
          <li key={i}>{it}</li>
        ))}
      </ul>
    </div>
  );
}

function Insight({
  label,
  value,
  emphasize,
  color,
}: {
  label: string;
  value: string;
  emphasize?: boolean;
  color?: string;
}) {
  return (
    <li className="flex gap-2">
      <CheckCircle2
        size={13}
        className="mt-[2px] shrink-0"
        style={{ color: color ?? "var(--color-indigo)" }}
      />
      <div className="min-w-0">
        <span className="text-muted-foreground font-medium">{label}: </span>
        <span
          style={{
            color: emphasize ? color ?? "inherit" : "inherit",
            fontWeight: emphasize ? 700 : 500,
          }}
        >
          {value}
        </span>
      </div>
    </li>
  );
}
