import { TimelineEvent } from "@/lib/investigation";
import { useEffect, useRef } from "react";

export function EventLog({ events }: { events: TimelineEvent[] }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    ref.current?.scrollTo({ top: ref.current.scrollHeight, behavior: "smooth" });
  }, [events]);

  return (
    <div className="panel flex flex-col" style={{ height: 240 }}>
      <div className="panel-header">
        <span><span className="dot" /> Agent Event Stream</span>
        <span className="normal-case tracking-normal text-[10px]">stdout</span>
      </div>
      <div ref={ref} className="terminal flex-1 overflow-auto m-3 mt-2 space-y-1">
        {events.length === 0 ? (
          <div className="text-muted-foreground">// awaiting agent activity…</div>
        ) : (
          events.map((e, i) => (
            <div key={i} className="animate-fade-in">
              <span className="text-muted-foreground">[{e.timestamp}]</span>{" "}
              <span style={{ color: "var(--color-status-running)" }}>{e.agent}</span>
              <div className="pl-6 text-foreground/85">{e.message}</div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
