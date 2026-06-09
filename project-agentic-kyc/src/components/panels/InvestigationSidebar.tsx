import { useState } from "react";
import { ClipboardList, History } from "lucide-react";
import type { EngineState } from "@/lib/investigation";
import { KYCSummaryPanel } from "./KYCSummaryPanel";
import { TimelinePanel } from "./TimelinePanel";

type Tab = "summary" | "timeline";

export function InvestigationSidebar({ state }: { state: EngineState }) {
  const [tab, setTab] = useState<Tab>("summary");

  return (
    <div className="animate-fade-in flex flex-col gap-3">
      <div
        className="inline-flex p-1 rounded-lg border border-[color:var(--color-panel-border)] bg-card"
        role="tablist"
      >
        <TabButton
          active={tab === "summary"}
          onClick={() => setTab("summary")}
          icon={<ClipboardList size={13} />}
          label="Summary"
        />
        <TabButton
          active={tab === "timeline"}
          onClick={() => setTab("timeline")}
          icon={<History size={13} />}
          label={`Timeline${state.events.length ? ` · ${state.events.length}` : ""}`}
        />
      </div>

      {tab === "summary" ? (
        <KYCSummaryPanel state={state} />
      ) : (
        <TimelinePanel events={state.events} />
      )}
    </div>
  );
}

function TabButton({
  active,
  onClick,
  icon,
  label,
}: {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
}) {
  return (
    <button
      role="tab"
      aria-selected={active}
      onClick={onClick}
      className={`flex-1 flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-md text-[12px] font-medium transition-colors ${
        active
          ? "bg-background text-foreground shadow-sm border border-[color:var(--color-panel-border)]"
          : "text-muted-foreground hover:text-foreground"
      }`}
    >
      {icon}
      {label}
    </button>
  );
}
