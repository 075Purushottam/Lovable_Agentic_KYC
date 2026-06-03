export function StateInspector({ stateData }: { stateData: unknown }) {
  const json = JSON.stringify(stateData, null, 2);
  // Simple syntax highlight
  const highlighted = json
    .replace(/(&)/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/(".*?")(\s*:)/g, '<span style="color:var(--color-primary)">$1</span>$2')
    .replace(/: (".*?")/g, ': <span style="color:var(--color-status-completed)">$1</span>')
    .replace(/: (\d+(\.\d+)?)/g, ': <span style="color:var(--color-status-waiting)">$1</span>')
    .replace(/: (true|false|null)/g, ': <span style="color:var(--color-status-error)">$1</span>');

  return (
    <div className="panel flex flex-col" style={{ height: 280 }}>
      <div className="panel-header">
        <span><span className="dot" /> State Inspector</span>
        <span className="normal-case tracking-normal text-[10px]">json</span>
      </div>
      <pre
        className="terminal m-3 mt-2 flex-1 overflow-auto text-[11px] leading-relaxed"
        dangerouslySetInnerHTML={{ __html: highlighted }}
      />
    </div>
  );
}
