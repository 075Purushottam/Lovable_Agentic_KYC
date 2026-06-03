import { TimelineEvent } from "@/lib/investigation";

export function TimelinePanel({ events }: { events: TimelineEvent[] }) {
  return (
    <div className="panel flex flex-col" style={{ height: 280 }}>
      <div className="panel-header">
        <span><span className="dot" /> Investigation Timeline</span>
        <span className="normal-case tracking-normal text-[10px]">{events.length} events</span>
      </div>
      <div className="overflow-auto p-3 space-y-1.5 flex-1">
        {events.length === 0 ? (
          <div className="text-xs text-muted-foreground">No timeline events yet.</div>
        ) : (
          events.map((e, i) => (
            <div key={i} className="flex items-start gap-2 text-xs animate-fade-in">
              <span className="mono text-[10px] text-muted-foreground w-16 shrink-0">
                {e.timestamp}
              </span>
              <span
                className="w-2 h-2 rounded-full mt-1.5 shrink-0"
                style={{
                  background:
                    e.status === "COMPLETED"
                      ? "var(--color-status-completed)"
                      : e.status === "WAITING"
                        ? "var(--color-status-waiting)"
                        : "var(--color-status-running)",
                  boxShadow: `0 0 6px currentColor`,
                  color:
                    e.status === "COMPLETED"
                      ? "var(--color-status-completed)"
                      : e.status === "WAITING"
                        ? "var(--color-status-waiting)"
                        : "var(--color-status-running)",
                }}
              />
              <div className="flex-1 min-w-0">
                <div className="mono text-[10px] uppercase text-primary/80 tracking-wider">
                  {e.agent}
                </div>
                <div className="text-foreground/90 leading-snug">{e.message}</div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
