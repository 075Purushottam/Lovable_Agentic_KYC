import { EvidenceItem } from "@/lib/investigation";
import { FileText } from "lucide-react";

export function EvidencePanel({ evidence }: { evidence: EvidenceItem[] }) {
  return (
    <div className="panel flex flex-col" style={{ height: 320 }}>
      <div className="panel-header">
        <span><span className="dot" /> Evidence Dossier</span>
        <span className="normal-case tracking-normal text-[10px]">{evidence.length} items</span>
      </div>
      <div className="p-3 space-y-2 overflow-auto flex-1">
        {evidence.length === 0 ? (
          <div className="text-xs text-muted-foreground p-2">No evidence collected yet.</div>
        ) : (
          evidence.map((item, i) => (
            <div
              key={i}
              className="rounded-lg p-3 animate-fade-in"
              style={{
                background: "oklch(0.22 0.03 250 / 0.5)",
                border: "1px solid var(--color-panel-border)",
              }}
            >
              <div className="flex items-center gap-2 mb-1">
                <FileText size={14} className="text-primary" />
                <div className="text-sm font-semibold flex-1">{item.title}</div>
                {item.confidence !== undefined && (
                  <span className="badge" style={{
                    color: "var(--color-status-completed)",
                    borderColor: "color-mix(in oklab, var(--color-status-completed) 40%, transparent)",
                  }}>
                    {item.confidence}%
                  </span>
                )}
              </div>
              <div className="mono text-[10px] uppercase tracking-wider text-muted-foreground mb-2">
                {item.agent}{item.source ? ` · ${item.source}` : ""}
              </div>
              <ul className="space-y-1">
                {item.details.map((d, k) => (
                  <li key={k} className="text-xs text-foreground/85 flex gap-2">
                    <span className="text-primary mono">›</span>{d}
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
