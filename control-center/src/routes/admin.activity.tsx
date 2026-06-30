import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import {
  Activity, Shield, RefreshCw, Trash2, Search, Filter, ShieldAlert, CheckCircle2
} from "lucide-react";
import { PageHeader } from "@/components/shared/PageHeader";
import { Toast } from "@/components/shared";
import { formatDate } from "@/lib/utils";

export const Route = createFileRoute("/admin/activity")({
  component: ActivityLogsPage,
});

const initialLogs = [
  { id: "1", user: "aman@harurael.com", action: "Updated CMS Home hero banners text", target: "CMS / Homepage Hero", ip: "197.156.91.24", time: "2026-06-29T18:42:00Z", severity: "info" },
  { id: "2", user: "admin@harurael.com", action: "Assigned Administrator Role to member editor@harurael.com", target: "System / Users Registry", ip: "197.156.91.24", time: "2026-06-29T17:33:00Z", severity: "warning" },
  { id: "3", user: "aman@harurael.com", action: "Created New Service Item: AI-Driven ERP automation", target: "Content / Services", ip: "197.156.91.24", time: "2026-06-29T16:12:00Z", severity: "info" },
  { id: "4", user: "aman@harurael.com", action: "Uploaded file enterprise_banner.png to media bucket", target: "Media Library / upload", ip: "197.156.91.24", time: "2026-06-29T15:05:00Z", severity: "info" },
  { id: "5", user: "system@harurael.com", action: "Automatic database dump backup created", target: "Database / cron backup", ip: "127.0.0.1", time: "2026-06-29T03:00:00Z", severity: "info" },
  { id: "6", user: "editor@harurael.com", action: "Attempted to delete system user aman@harurael.com (Denied)", target: "System / Users Registry", ip: "197.156.12.115", time: "2026-06-28T22:18:00Z", severity: "danger" },
];

function ActivityLogsPage() {
  const [logs, setLogs] = useState(initialLogs);
  const [search, setSearch] = useState("");
  const [toast, setToast] = useState<{ type: "success" | "error"; message: string } | null>(null);

  function handleClearLogs() {
    if (!confirm("Permanently clear security logs audit trail? This action is logged.")) return;
    setLogs([{
      id: "new_log",
      user: "super-admin",
      action: "Cleared activity logs audit trail registry",
      target: "System / Security Logs",
      ip: "197.156.91.24",
      time: new Date().toISOString(),
      severity: "warning"
    }]);
    setToast({ type: "success", message: "Logs registry cleared successfully." });
  }

  const filtered = logs.filter(l => 
    l.user.toLowerCase().includes(search.toLowerCase()) ||
    l.action.toLowerCase().includes(search.toLowerCase()) ||
    l.target.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="flex flex-col gap-6 max-w-[1400px] mx-auto animate-fade-in">
      {toast && <Toast type={toast.type} message={toast.message} onClose={() => setToast(null)} />}

      <PageHeader
        title="Security Audit Trail"
        description="Immutable registry of database transactions, layout changes, user escalations, and system actions."
        actions={
          <button onClick={handleClearLogs} className="cc-btn cc-btn-danger !h-8 text-xs gap-1.5">
            <Trash2 className="h-3.5 w-3.5" /> Purge Logs Registry
          </button>
        }
      />

      {/* Filter and Search Bar */}
      <div className="cc-card !p-4 flex gap-4 items-center justify-between">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4" style={{ color: "var(--muted-foreground)" }} />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter logs by action, username, IP address..."
            className="cc-input !h-9 pl-9"
          />
        </div>
      </div>

      {/* Logs Registry Table */}
      <div className="cc-card !p-0 overflow-hidden">
        <table className="cc-table">
          <thead>
            <tr>
              <th>Timestamp</th>
              <th>Action details</th>
              <th>Resource Target</th>
              <th>User</th>
              <th>IP Address</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={5} className="text-center py-16 text-xs text-muted-foreground">
                  No matching audit logs.
                </td>
              </tr>
            ) : (
              filtered.map((log) => {
                const badgeColor = log.severity === "danger" 
                  ? "bg-red-500/10 text-red-600 border border-red-500/20" 
                  : log.severity === "warning"
                  ? "bg-amber-500/10 text-amber-600 border border-amber-500/20"
                  : "bg-green-500/10 text-green-600 border border-green-500/20";
                return (
                  <tr key={log.id}>
                    <td>
                      <span className="text-[11px] font-semibold text-muted-foreground">
                        {new Date(log.time).toLocaleString()}
                      </span>
                    </td>
                    <td>
                      <div className="flex items-center gap-2 text-left">
                        <span className={`h-2 w-2 rounded-full shrink-0 ${log.severity === "danger" ? "bg-red-500" : log.severity === "warning" ? "bg-amber-500" : "bg-emerald-500"}`} />
                        <span className="text-xs font-bold leading-normal">{log.action}</span>
                      </div>
                    </td>
                    <td>
                      <span className="text-[10px] font-bold tracking-wider uppercase bg-muted border px-2 py-0.5 rounded text-muted-foreground">
                        {log.target}
                      </span>
                    </td>
                    <td>
                      <span className="text-xs font-mono">{log.user}</span>
                    </td>
                    <td>
                      <span className="text-xs font-mono" style={{ color: "var(--muted-foreground)" }}>{log.ip}</span>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
