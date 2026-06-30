import type { ReactNode } from "react";
import { Plus } from "lucide-react";

type Props = {
  title: string;
  description?: string;
  actions?: ReactNode;
  onAdd?: () => void;
  addLabel?: string;
};

export function PageHeader({ title, description, actions, onAdd, addLabel }: Props) {
  return (
    <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between mb-6">
      <div>
        <h1 className="text-xl font-bold tracking-tight" style={{ color: "var(--foreground)" }}>
          {title}
        </h1>
        {description && (
          <p className="text-sm mt-0.5" style={{ color: "var(--muted-foreground)" }}>
            {description}
          </p>
        )}
      </div>
      <div className="flex items-center gap-2 shrink-0">
        {actions}
        {onAdd && (
          <button onClick={onAdd} className="cc-btn cc-btn-primary">
            <Plus className="h-4 w-4" />
            {addLabel ?? "Add new"}
          </button>
        )}
      </div>
    </div>
  );
}
