// ─── Status Badge ─────────────────────────────────────────────────────────────
type StatusBadgeProps = { status: string };

export function StatusBadge({ status }: StatusBadgeProps) {
  const cls: Record<string, string> = {
    published: "status-published",
    draft: "status-draft",
    archived: "status-archived",
    unread: "status-unread",
    read: "status-archived",
    starred: "status-draft",
    active: "status-published",
    suspended: "status-archived",
    featured: "status-draft",
  };
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold capitalize ${cls[status] ?? "status-archived"}`}>
      {status}
    </span>
  );
}

// ─── Empty State ──────────────────────────────────────────────────────────────
import type { ReactNode } from "react";
import { Inbox } from "lucide-react";
export { PageHeader } from "./PageHeader";
export { ImageUpload, DropZone } from "./ImageUpload";

type EmptyProps = {
  title?: string;
  description?: string;
  icon?: ReactNode;
  action?: ReactNode;
};

export function EmptyState({ title = "Nothing here yet", description, icon, action }: EmptyProps) {
  return (
    <div className="empty-state">
      <div className="empty-state-icon">
        {icon ?? <Inbox className="h-5 w-5" style={{ color: "var(--muted-foreground)" }} />}
      </div>
      <div>
        <p className="text-sm font-semibold" style={{ color: "var(--foreground)" }}>{title}</p>
        {description && (
          <p className="text-xs mt-1" style={{ color: "var(--muted-foreground)" }}>{description}</p>
        )}
      </div>
      {action}
    </div>
  );
}

// ─── Loading Spinner ──────────────────────────────────────────────────────────
export function Spinner({ size = 20 }: { size?: number }) {
  return (
    <svg
      className="animate-spin"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
    >
      <circle cx="12" cy="12" r="10" strokeOpacity={0.25} />
      <path d="M12 2a10 10 0 0 1 10 10" />
    </svg>
  );
}

// ─── Toast ────────────────────────────────────────────────────────────────────
import { CheckCircle2, AlertCircle, X } from "lucide-react";

type ToastProps = {
  type: "success" | "error";
  message: string;
  onClose: () => void;
};

export function Toast({ type, message, onClose }: ToastProps) {
  return (
    <div className={`cc-toast ${type === "success" ? "cc-toast-success" : "cc-toast-error"}`}>
      {type === "success"
        ? <CheckCircle2 className="h-4 w-4 shrink-0" style={{ color: "oklch(0.68 0.16 152)" }} />
        : <AlertCircle className="h-4 w-4 shrink-0" style={{ color: "oklch(0.6 0.22 27)" }} />
      }
      <span className="flex-1 text-sm">{message}</span>
      <button onClick={onClose} className="ml-2 opacity-60 hover:opacity-100">
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}

// ─── useToast hook ────────────────────────────────────────────────────────────
import { useState, useCallback } from "react";

type ToastState = { type: "success" | "error"; message: string } | null;

export function useToast() {
  const [toast, setToast] = useState<ToastState>(null);

  const show = useCallback((type: "success" | "error", message: string) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 4000);
  }, []);

  const hide = useCallback(() => setToast(null), []);

  return { toast, show, hide };
}

// ─── Form Field wrapper ───────────────────────────────────────────────────────
type FieldProps = { label: string; hint?: string; children: ReactNode; required?: boolean };

export function FormField({ label, hint, children, required }: FieldProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="cc-label">
        {label}{required && <span className="ml-0.5" style={{ color: "oklch(0.6 0.22 27)" }}>*</span>}
      </label>
      {children}
      {hint && <p className="text-xs" style={{ color: "var(--muted-foreground)" }}>{hint}</p>}
    </div>
  );
}

// ─── Switch ───────────────────────────────────────────────────────────────────
type SwitchProps = { checked: boolean; onChange: (v: boolean) => void; label?: string };

export function Switch({ checked, onChange, label }: SwitchProps) {
  return (
    <label className="flex items-center gap-2 cursor-pointer select-none">
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`cc-switch ${checked ? "on" : ""}`}
      />
      {label && <span className="text-sm" style={{ color: "var(--foreground)" }}>{label}</span>}
    </label>
  );
}
