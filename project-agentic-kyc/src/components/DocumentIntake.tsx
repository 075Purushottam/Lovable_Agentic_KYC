import { useCallback, useMemo, useRef, useState, useEffect, type DragEvent } from "react";
import {
  Upload, FileText, CheckCircle2, X, Loader2, ShieldCheck,
  AlertCircle, Image as ImageIcon, Play, Lock, Plus,
} from "lucide-react";
import { uploadDocuments } from "@/lib/api";

type DocKey =
  | "aadhaar_file" | "pan_file" | "passport_file"
  | "license_file" | "salary_slip_file" | "signature_file";

interface DocSpec {
  key: DocKey;
  label: string;
  required: boolean;
  hint: string;
}

const REQUIRED: DocSpec[] = [
  { key: "aadhaar_file", label: "Aadhaar Card", required: true, hint: "Government ID — front & back" },
  { key: "pan_file", label: "PAN Card", required: true, hint: "Permanent Account Number" },
];

const OPTIONAL: DocSpec[] = [
  { key: "passport_file", label: "Passport", required: false, hint: "Bio page (optional)" },
  { key: "license_file", label: "Driving License", required: false, hint: "Front side (optional)" },
  { key: "salary_slip_file", label: "Salary Slip", required: false, hint: "Latest month (optional)" },
  { key: "signature_file", label: "Signature", required: false, hint: "Image / scan (optional)" },
];

const MAX_MB = 10;
const ACCEPT = ".pdf,.png,.jpg,.jpeg,.webp";

function fmtSize(b: number) {
  if (b < 1024) return `${b} B`;
  if (b < 1024 * 1024) return `${(b / 1024).toFixed(1)} KB`;
  return `${(b / 1024 / 1024).toFixed(2)} MB`;
}

interface Props {
  onStart: (caseId: string) => void;
  onReset: () => void;
  running: boolean;
  investigationActive: boolean;
}

export function DocumentIntake({ onStart, onReset, running, investigationActive }: Props) {
  const [files, setFiles] = useState<Partial<Record<DocKey, File>>>({});
  const [supporting, setSupporting] = useState<File[]>([]);
  const [previews, setPreviews] = useState<Partial<Record<DocKey, string>>>({});
  const [errors, setErrors] = useState<Partial<Record<DocKey | "supporting", string>>>({});
  const [uploading, setUploading] = useState(false);
  const [caseId, setCaseId] = useState<string | null>(null);

  useEffect(() => {
    return () => Object.values(previews).forEach((u) => u && URL.revokeObjectURL(u));
  }, [previews]);

  const locked = investigationActive || running;
  const readyToStart = !!files.aadhaar_file && !!files.pan_file && !locked;

  const validate = (f: File): string | null => {
    if (f.size > MAX_MB * 1024 * 1024) return `File exceeds ${MAX_MB}MB`;
    const ok = /\.(pdf|png|jpe?g|webp)$/i.test(f.name);
    if (!ok) return "Unsupported format";
    return null;
  };

  const setFile = useCallback((key: DocKey, file: File | null) => {
    setErrors((e) => ({ ...e, [key]: undefined }));
    if (!file) {
      setFiles((p) => { const n = { ...p }; delete n[key]; return n; });
      setPreviews((p) => {
        if (p[key]) URL.revokeObjectURL(p[key]!);
        const n = { ...p }; delete n[key]; return n;
      });
      setCaseId(null);
      return;
    }
    const err = validate(file);
    if (err) { setErrors((e) => ({ ...e, [key]: err })); return; }
    setFiles((p) => ({ ...p, [key]: file }));
    if (file.type.startsWith("image/")) {
      const url = URL.createObjectURL(file);
      setPreviews((p) => {
        if (p[key]) URL.revokeObjectURL(p[key]!);
        return { ...p, [key]: url };
      });
    }
    setCaseId(null);
  }, []);

  const handleStart = async () => {
    if (!readyToStart) return;
    setUploading(true);
    try {
      let cid = caseId;
      if (!cid) {
        const res = await uploadDocuments({ ...files, supporting_documents: supporting });
        cid = res.case_id;
        setCaseId(cid);
      }
      onStart(cid!);
    } catch (err) {
      console.error(err);
      setErrors((e) => ({ ...e, supporting: "Upload failed. Please retry." }));
    } finally {
      setUploading(false);
    }
  };

  const handleReset = () => {
    Object.values(previews).forEach((u) => u && URL.revokeObjectURL(u));
    setFiles({}); setPreviews({}); setSupporting([]); setErrors({}); setCaseId(null);
    onReset();
  };

  const completion = useMemo(() => {
    const need = REQUIRED.length;
    const have = REQUIRED.filter((d) => files[d.key]).length;
    return Math.round((have / need) * 100);
  }, [files]);

  return (
    <section
      className="panel p-5 animate-fade-in"
      style={{ boxShadow: "var(--shadow-sm)" }}
      aria-label="Customer Document Intake"
    >
      <header className="flex items-start justify-between gap-4 mb-4">
        <div className="flex items-start gap-3 min-w-0">
          <div
            className="w-9 h-9 rounded-lg grid place-items-center shrink-0"
            style={{ background: "color-mix(in oklab, var(--color-primary) 10%, white)" }}
          >
            <ShieldCheck size={17} style={{ color: "var(--color-primary)" }} />
          </div>
          <div className="min-w-0">
            <h2 className="text-[15px] font-semibold tracking-tight leading-tight">
              Customer Document Intake
            </h2>
            <p className="text-[11.5px] text-muted-foreground mt-0.5">
              Upload identity documents to begin AI-powered due diligence.
            </p>
          </div>
        </div>
        <div className="text-right shrink-0">
          <div className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold">
            Required Progress
          </div>
          <div className="mt-1 text-[13px] font-semibold tabular-nums">
            {completion}%
          </div>
        </div>
      </header>

      <div className="h-1 rounded-full bg-secondary overflow-hidden mb-5">
        <div
          className="h-full transition-all duration-300"
          style={{
            width: `${completion}%`,
            background: "linear-gradient(90deg, var(--color-primary), var(--color-indigo))",
          }}
        />
      </div>

      <SectionLabel>Required Documents</SectionLabel>
      <div className="grid gap-3 sm:grid-cols-2 mb-4">
        {REQUIRED.map((d) => (
          <UploadTile
            key={d.key} spec={d} file={files[d.key]} preview={previews[d.key]}
            error={errors[d.key]} disabled={locked}
            onFile={(f) => setFile(d.key, f)}
          />
        ))}
      </div>

      <SectionLabel>Optional Documents</SectionLabel>
      <div className="grid gap-3 sm:grid-cols-2 mb-4">
        {OPTIONAL.map((d) => (
          <UploadTile
            key={d.key} spec={d} file={files[d.key]} preview={previews[d.key]}
            error={errors[d.key]} disabled={locked}
            onFile={(f) => setFile(d.key, f)}
          />
        ))}
      </div>

      <SupportingDocs
        files={supporting} disabled={locked}
        onAdd={(f) => setSupporting((p) => [...p, f])}
        onRemove={(i) => setSupporting((p) => p.filter((_, idx) => idx !== i))}
      />

      <div
        className="mt-5 pt-4 border-t flex flex-wrap items-center justify-between gap-3"
        style={{ borderColor: "var(--color-panel-border)" }}
      >
        <StatusList files={files} />

        <div className="flex items-center gap-2 ml-auto">
          {investigationActive && (
            <span
              className="inline-flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-1 rounded-full"
              style={{
                background: "color-mix(in oklab, var(--color-status-running) 14%, white)",
                color: "var(--color-status-running)",
              }}
            >
              <Lock size={11} /> Investigation in progress
            </span>
          )}
          <button
            className="btn-ghost"
            onClick={handleReset}
            disabled={running || uploading}
          >
            Reset
          </button>
          <button
            className="btn-primary"
            onClick={handleStart}
            disabled={!readyToStart || uploading}
            title={!readyToStart ? "Upload Aadhaar and PAN to continue" : "Start Investigation"}
          >
            {uploading
              ? <><Loader2 size={14} className="animate-spin" /> Uploading…</>
              : <><Play size={13} fill="currentColor" /> Start Investigation</>}
          </button>
        </div>
      </div>
    </section>
  );
}

/* ---------- subcomponents ---------- */

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <div className="text-[10.5px] uppercase tracking-[0.14em] font-semibold text-muted-foreground mb-2">
      {children}
    </div>
  );
}

function UploadTile({
  spec, file, preview, error, disabled, onFile,
}: {
  spec: DocSpec; file?: File; preview?: string; error?: string;
  disabled: boolean; onFile: (f: File | null) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [drag, setDrag] = useState(false);

  const onDrop = (e: DragEvent) => {
    e.preventDefault(); setDrag(false);
    if (disabled) return;
    const f = e.dataTransfer.files?.[0]; if (f) onFile(f);
  };

  const hasFile = !!file;
  const borderColor = error
    ? "var(--color-status-error)"
    : hasFile
    ? "var(--color-status-completed)"
    : drag
    ? "var(--color-primary)"
    : "var(--color-panel-border)";

  return (
    <div
      onDragOver={(e) => { e.preventDefault(); if (!disabled) setDrag(true); }}
      onDragLeave={() => setDrag(false)}
      onDrop={onDrop}
      className={`relative rounded-lg border bg-card transition-all ${
        disabled ? "opacity-60" : "hover:border-[color:var(--color-primary)]"
      }`}
      style={{
        borderColor,
        boxShadow: drag ? "0 0 0 3px color-mix(in oklab, var(--color-primary) 12%, transparent)" : undefined,
      }}
    >
      <input
        ref={inputRef} type="file" accept={ACCEPT} className="hidden" disabled={disabled}
        onChange={(e) => onFile(e.target.files?.[0] ?? null)}
      />

      {!hasFile ? (
        <button
          type="button" disabled={disabled}
          onClick={() => inputRef.current?.click()}
          className="w-full text-left p-3.5 flex items-start gap-3 disabled:cursor-not-allowed"
        >
          <div
            className="w-9 h-9 rounded-md grid place-items-center shrink-0"
            style={{ background: "var(--color-secondary)" }}
          >
            <Upload size={15} className="text-muted-foreground" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5">
              <span className="text-[13px] font-medium leading-none">{spec.label}</span>
              {spec.required && (
                <span className="text-[9.5px] font-semibold px-1.5 py-0.5 rounded"
                  style={{
                    background: "color-mix(in oklab, var(--color-destructive) 10%, white)",
                    color: "var(--color-destructive)",
                  }}>
                  REQUIRED
                </span>
              )}
            </div>
            <div className="text-[11px] text-muted-foreground mt-1 truncate">{spec.hint}</div>
            <div className="text-[10.5px] text-muted-foreground/80 mt-1.5">
              Drag & drop or click to upload · PDF, PNG, JPG (max {MAX_MB}MB)
            </div>
          </div>
        </button>
      ) : (
        <div className="p-3 flex items-start gap-3">
          {preview ? (
            <img
              src={preview} alt={spec.label}
              className="w-12 h-12 rounded-md object-cover border shrink-0"
              style={{ borderColor: "var(--color-panel-border)" }}
            />
          ) : (
            <div
              className="w-12 h-12 rounded-md grid place-items-center shrink-0"
              style={{ background: "color-mix(in oklab, var(--color-status-completed) 12%, white)" }}
            >
              {file!.type.startsWith("image/")
                ? <ImageIcon size={18} style={{ color: "var(--color-status-completed)" }} />
                : <FileText size={18} style={{ color: "var(--color-status-completed)" }} />}
            </div>
          )}
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5">
              <CheckCircle2 size={13} style={{ color: "var(--color-status-completed)" }} />
              <span className="text-[12.5px] font-semibold leading-none">{spec.label}</span>
            </div>
            <div className="text-[11.5px] mt-1 truncate" title={file!.name}>{file!.name}</div>
            <div className="text-[10.5px] text-muted-foreground mt-0.5">{fmtSize(file!.size)}</div>
          </div>
          {!disabled && (
            <button
              type="button" onClick={() => onFile(null)}
              className="p-1 rounded hover:bg-secondary text-muted-foreground hover:text-foreground"
              aria-label="Remove file"
            >
              <X size={14} />
            </button>
          )}
        </div>
      )}

      {error && (
        <div
          className="px-3.5 pb-2.5 -mt-1 flex items-center gap-1.5 text-[11px]"
          style={{ color: "var(--color-status-error)" }}
        >
          <AlertCircle size={12} /> {error}
        </div>
      )}
    </div>
  );
}

function SupportingDocs({
  files, disabled, onAdd, onRemove,
}: {
  files: File[]; disabled: boolean;
  onAdd: (f: File) => void; onRemove: (i: number) => void;
}) {
  const ref = useRef<HTMLInputElement>(null);
  return (
    <div>
      <SectionLabel>Additional Supporting Documents</SectionLabel>
      <div
        className="rounded-lg border border-dashed p-3"
        style={{ borderColor: "var(--color-panel-border)" }}
      >
        <input
          ref={ref} type="file" accept={ACCEPT} className="hidden" multiple disabled={disabled}
          onChange={(e) => {
            Array.from(e.target.files ?? []).forEach(onAdd);
            if (ref.current) ref.current.value = "";
          }}
        />
        <div className="flex items-center justify-between gap-3">
          <div className="text-[11.5px] text-muted-foreground">
            {files.length === 0
              ? "Attach any additional evidence (utility bills, references, etc.)"
              : `${files.length} file${files.length > 1 ? "s" : ""} attached`}
          </div>
          <button
            type="button" disabled={disabled}
            onClick={() => ref.current?.click()}
            className="btn-ghost"
          >
            <Plus size={13} /> Add file
          </button>
        </div>
        {files.length > 0 && (
          <ul className="mt-2.5 space-y-1.5">
            {files.map((f, i) => (
              <li
                key={i}
                className="flex items-center gap-2 px-2.5 py-1.5 rounded-md bg-secondary text-[11.5px]"
              >
                <FileText size={12} className="text-muted-foreground shrink-0" />
                <span className="truncate flex-1" title={f.name}>{f.name}</span>
                <span className="text-muted-foreground tabular-nums">{fmtSize(f.size)}</span>
                {!disabled && (
                  <button
                    onClick={() => onRemove(i)}
                    className="p-0.5 rounded hover:bg-background text-muted-foreground hover:text-foreground"
                    aria-label="Remove"
                  >
                    <X size={12} />
                  </button>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

function StatusList({ files }: { files: Partial<Record<DocKey, File>> }) {
  const items: Array<{ label: string; ok: boolean; required: boolean }> = [
    { label: "Aadhaar", ok: !!files.aadhaar_file, required: true },
    { label: "PAN", ok: !!files.pan_file, required: true },
    { label: "Passport", ok: !!files.passport_file, required: false },
    { label: "Salary Slip", ok: !!files.salary_slip_file, required: false },
  ];
  return (
    <ul className="flex flex-wrap gap-x-3 gap-y-1.5 text-[11.5px]">
      {items.map((it) => (
        <li key={it.label} className="inline-flex items-center gap-1.5">
          {it.ok ? (
            <CheckCircle2 size={12} style={{ color: "var(--color-status-completed)" }} />
          ) : (
            <span
              className="w-3 h-3 rounded-full border"
              style={{ borderColor: "var(--color-panel-border)" }}
            />
          )}
          <span className={it.ok ? "font-medium" : "text-muted-foreground"}>
            {it.label}
            {!it.ok && !it.required && (
              <span className="text-muted-foreground/80"> · Optional</span>
            )}
          </span>
        </li>
      ))}
    </ul>
  );
}
