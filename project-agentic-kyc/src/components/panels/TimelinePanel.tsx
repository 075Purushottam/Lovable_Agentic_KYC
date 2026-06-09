import { TimelineEvent } from "@/lib/investigation";

export function TimelinePanel({ events }: { events: TimelineEvent[] }) {
  return (
    <div className="panel flex flex-col" style={{ height: 340 }}>
      <div className="panel-header">
        <span><span className="dot" /> Audit Timeline</span>
        <span className="normal-case tracking-normal text-[11px] font-medium text-foreground/70">
          {events.length} entries
        </span>
      </div>
      <div className="overflow-auto flex-1">
        {events.length === 0 ? (
          <div className="text-xs text-muted-foreground p-4">No audit entries yet.</div>
        ) : (
          <table className="w-full text-[12px] border-separate border-spacing-0">
            <thead>
              <tr className="text-[10.5px] uppercase tracking-wider text-muted-foreground font-medium">
                <th className="sticky top-0 z-10 bg-card text-left px-3 py-2 w-[72px] border-b border-[color:var(--color-panel-border)]">Time</th>
                <th className="sticky top-0 z-10 bg-card text-left px-3 py-2 w-[110px] border-b border-[color:var(--color-panel-border)]">Agent</th>
                <th className="sticky top-0 z-10 bg-card text-left px-3 py-2 border-b border-[color:var(--color-panel-border)]">Action</th>
              </tr>
            </thead>

            <tbody>
              {events.map((e, i) => {
                const dotColor =
                  e.status === "COMPLETED" ? "var(--color-status-completed)" :
                  e.status === "WAITING" ? "var(--color-status-waiting)" :
                  e.status === "ERROR" ? "var(--color-status-error)" :
                  "var(--color-status-running)";
                return (
                  <tr
                    key={i}
                    className="animate-fade-in border-b border-[color:var(--color-panel-border)]/60 hover:bg-secondary/60"
                  >
                    <td className="px-3 py-1.5 mono text-[11px] text-muted-foreground align-top">
                      {e.timestamp}
                    </td>
                    <td className="px-3 py-1.5 align-top">
                      <span className="inline-flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full" style={{ background: dotColor }} />
                        <span className="text-[11px] font-semibold text-foreground/85">
                          {e.agent.replace(/_AGENT$/, "")}
                        </span>
                      </span>
                    </td>
                    <td className="px-3 py-1.5 text-foreground/85 leading-snug">
                      {e.message}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
