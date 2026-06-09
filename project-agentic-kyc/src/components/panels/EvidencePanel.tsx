import { EvidenceItem } from "@/lib/investigation";
import { FileText } from "lucide-react";

export function EvidencePanel({ evidence }: { evidence: EvidenceItem[] }) {
  return (
    <div className="panel flex flex-col" style={{ height: 340 }}>
      <div className="panel-header">
        <span><span className="dot" /> Evidence &amp; Findings</span>
        <span className="normal-case tracking-normal text-[11px] font-medium text-foreground/70">
          {evidence.length} items
        </span>
      </div>
      <div className="p-3 space-y-2.5 overflow-auto flex-1">
        {evidence.length === 0 ? (
          <div className="text-xs text-muted-foreground p-2">
            No findings collected yet. Findings will appear here as agents complete their checks.
          </div>
        ) : (
          evidence.map((item, i) => (
            <div
              key={i}
              className="rounded-lg p-3 animate-fade-in border border-[color:var(--color-panel-border)] bg-card hover:shadow-sm transition-shadow"
            >
              <div className="flex items-start gap-2 mb-1.5">
                <div
                  className="w-7 h-7 rounded-md grid place-items-center shrink-0"
                  style={{
                    background: "color-mix(in oklab, var(--color-primary) 8%, white)",
                    color: "var(--color-primary)",
                    border: "1px solid color-mix(in oklab, var(--color-primary) 20%, var(--color-panel-border))",
                  }}
                >
                  <FileText size={13} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-[13px] font-semibold leading-snug">{item.title}</div>
                  <div className="text-[10.5px] uppercase tracking-wider text-muted-foreground font-medium mt-0.5">
                    {item.agent}{item.source ? ` · ${item.source}` : ""}
                  </div>
                </div>
                {item.confidence !== undefined && (
                  <span
                    className="badge"
                    style={{
                      color: "var(--color-status-completed)",
                      borderColor: "color-mix(in oklab, var(--color-status-completed) 35%, var(--color-panel-border))",
                      background: "color-mix(in oklab, var(--color-status-completed) 8%, white)",
                    }}
                  >
                    {item.confidence}% confidence
                  </span>
                )}
              </div>
              <ul className="space-y-0.5 mt-2 pl-9">
                {item.details.map((d, k) => (
                  <li key={k} className="text-[12px] text-foreground/80 leading-relaxed flex gap-2">
                    <span className="text-muted-foreground">•</span>
                    <span>{d}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
