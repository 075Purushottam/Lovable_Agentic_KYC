import { Play, RotateCcw } from "lucide-react";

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
      <button className="btn-primary" onClick={onStart} disabled={running}>
        <Play size={14} fill="currentColor" />
        {running ? "Investigation Running…" : "Start Investigation"}
      </button>
      <button className="btn-ghost" onClick={onReset}>
        <RotateCcw size={14} /> Reset
      </button>
    </div>
  );
}
