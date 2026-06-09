
import { Play, RotateCcw, Loader2 } from "lucide-react";

export function ControlPanel({
  onStart,
  onReset,
  running,
}: {
  onStart: () => void;
  onReset: () => void;
  running: boolean;
}) {
  return (
    <div className="flex items-center gap-2">
      <button className="btn-ghost" onClick={onReset} disabled={running}>
        <RotateCcw size={14} /> Reset
      </button>
      <button className="btn-primary" onClick={onStart} disabled={running}>
        {running ? <Loader2 size={14} className="animate-spin" /> : <Play size={13} fill="currentColor" />}
        {running ? "Investigating…" : "Start Investigation"}
      </button>
    </div>
  );
}
