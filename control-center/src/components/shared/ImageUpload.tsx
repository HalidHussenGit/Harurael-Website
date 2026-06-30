import { useState, useRef, type ChangeEvent } from "react";
import { Upload, X, Image as ImageIcon, Loader2 } from "lucide-react";
import { uploadFile } from "@/lib/supabase";

type Props = {
  value: string;
  onChange: (url: string) => void;
  label?: string;
  accept?: string;
  preview?: boolean;
  className?: string;
};

export function ImageUpload({ value, onChange, label = "Image", accept = "image/*", preview = true, className }: Props) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  async function handleFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError("");
    try {
      const url = await uploadFile(file);
      onChange(url);
    } catch (err: any) {
      setError("Upload failed: " + (err.message ?? "Unknown error"));
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  return (
    <div className={className}>
      <label className="cc-label">{label}</label>
      <div className="flex items-center gap-3">
        <input
          ref={inputRef}
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="https://... or upload a file"
          className="cc-input flex-1"
        />
        <label className="cc-btn cc-btn-outline cursor-pointer whitespace-nowrap flex items-center gap-1.5">
          {uploading
            ? <Loader2 className="h-3.5 w-3.5 animate-spin" />
            : <Upload className="h-3.5 w-3.5" />
          }
          {uploading ? "Uploading…" : "Upload"}
          <input
            ref={inputRef}
            type="file"
            accept={accept}
            onChange={handleFile}
            className="hidden"
          />
        </label>
        {value && (
          <button
            onClick={() => onChange("")}
            className="cc-btn cc-btn-ghost cc-btn-icon"
            title="Remove"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>
      {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
      {preview && value && (
        <div className="mt-2 flex items-center gap-2">
          <div className="h-16 w-24 overflow-hidden rounded-lg border" style={{ borderColor: "var(--border)" }}>
            <img src={value} alt="preview" className="h-full w-full object-cover" />
          </div>
          <span className="text-xs" style={{ color: "var(--muted-foreground)" }}>Preview</span>
        </div>
      )}
    </div>
  );
}

// ─── Drag-and-drop upload zone ────────────────────────────────────────────────
type DropZoneProps = {
  onUpload: (url: string, file: File) => void;
  accept?: string;
  multiple?: boolean;
  children?: React.ReactNode;
};

export function DropZone({ onUpload, accept = "image/*,video/*,.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.zip,.svg", multiple = true, children }: DropZoneProps) {
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  async function processFiles(files: FileList | null) {
    if (!files || files.length === 0) return;
    setUploading(true);
    for (const file of Array.from(files)) {
      try {
        const url = await uploadFile(file);
        onUpload(url, file);
      } catch (err) {
        console.error("Upload failed:", err);
      }
    }
    setUploading(false);
  }

  return (
    <div
      className={`upload-zone ${dragging ? "drag-over" : ""} relative`}
      onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={(e) => { e.preventDefault(); setDragging(false); processFiles(e.dataTransfer.files); }}
      onClick={() => inputRef.current?.click()}
    >
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        multiple={multiple}
        className="hidden"
        onChange={(e) => processFiles(e.target.files)}
      />
      {uploading ? (
        <div className="flex flex-col items-center gap-2">
          <Loader2 className="h-8 w-8 animate-spin" style={{ color: "var(--brand)" }} />
          <p className="text-sm font-medium" style={{ color: "var(--muted-foreground)" }}>Uploading…</p>
        </div>
      ) : children ?? (
        <div className="flex flex-col items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl" style={{ background: "var(--accent)" }}>
            <ImageIcon className="h-6 w-6" style={{ color: "var(--muted-foreground)" }} />
          </div>
          <div>
            <p className="text-sm font-medium" style={{ color: "var(--foreground)" }}>
              Drop files here or <span style={{ color: "var(--brand)" }}>browse</span>
            </p>
            <p className="text-xs mt-1" style={{ color: "var(--muted-foreground)" }}>
              Images, videos, PDFs, documents, ZIP — max 50MB
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
