import { useState, useEffect } from "react";
import { createFileRoute } from "@tanstack/react-router";
import {
  Activity, Shield, RefreshCw, Trash2, Search, Filter, ShieldAlert, CheckCircle2
} from "lucide-react";
import { PageHeader } from "@/components/shared/PageHeader";
import { Toast, Spinner } from "@/components/shared";
import { formatDate } from "@/lib/utils";
import { supabase } from "@/lib/supabase";

export const Route = createFileRoute("/admin/activity")({
  component: ActivityLogsPage,
});

type LogRecord = {
  id: string;
  action: string;
  table_name: string | null;
  record_id: string | null;
  details: Record<string, any> | null;
  created_at: string;
  profiles: { email: string | null } | null;
};

function ActivityLogsPage() {
  const [logs, setLogs] = useState<LogRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [toast, setToast] = useState<{ type: "success" | "error"; message: string } | null>(null);

  useEffect(() => { fetchLogs(); }, []);

  async function fetchLogs() {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("activity_logs")
        .select("*, profiles(email)")
        .order("created_at", { ascending: false })
        .limit(200);
      if (error) throw error;
      setLogs(data || []);
    } catch (err: any) {
      setToast({ type: "error", message: "Failed to load logs: " + err.message });
    } finally {
      setLoading(false);
    }
  }

  async function handleClearLogs() {
    if (!confirm("Permanently clear security logs audit trail? This action cannot be undone.")) return;
    try {
      const { error } = await supabase
        .from("activity_logs")
        .delete()
        .neq("id", "00000000-0000-0000-0000-000000000000");
      if (error) throw error;
      setLogs([]);
      setToast({ type: "success", message: "Logs registry cleared from database." });
    } catch (err: any) {
      setToast({ type: "error", message: "Failed to purge logs: " + err.message });
    }
  }

  const filtered = logs.filter(l =>
    (l.profiles?.email || "").toLowerCase().includes(search.toLowerCase()) ||
    l.action.toLowerCase().includes(search.toLowerCase()) ||
    (l.table_name || "").toLowerCase().includes(search.toLowerCase()) ||
    (l.details?.target || "").toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="flex flex-col gap-6 max-w-[1400px] mx-auto animate-fade-in">
      {toast && <Toast type={toast.type} message={toast.message} onClose={() => setToast(null)} />}

      <PageHeader
        title="Security Audit Trail"
        description="Immutable registry of database transactions, layout changes, user escalations, and system actions."
        actions={
          <div className="flex items-center gap-2">
            <button onClick={fetchLogs} className="cc-btn cc-btn-outline !h-8 text-xs gap-1.5">
              <RefreshCw className="h-3.5 w-3.5" /> Refresh
            </button>
            <button onClick={handleClearLogs} className="cc-btn cc-btn-danger !h-8 text-xs gap-1.5">
              <Trash2 className="h-3.5 w-3.5" /> Purge Logs Registry
            </button>
          </div>
        }
      />

      {/* Filter and Search Bar */}
      <div className="cc-card !p-4 flex gap-4 items-center justify-between">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4" style={{ color: "var(--muted-foreground)" }} />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter logs by action, username, table..."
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
            {loading ? (
              <tr>
                <td colSpan={5} className="py-16">
                  <div className="flex flex-col items-center gap-2">
                    <Spinner size={24} />
                    <span className="text-xs text-muted-foreground">Loading audit logs…</span>
                  </div>
                </td>
              </tr>
            ) : filtered.length === 0 ? (
              <tr>
                <td colSpan={5} className="text-center py-16 text-xs text-muted-foreground">
                  {logs.length === 0
                    ? "No audit log entries yet. Logs will appear here as actions are performed."
                    : "No matching audit logs."}
                </td>
              </tr>
            ) : (
              filtered.map((log) => {
                const severity = (log.details?.severity as string) ?? "info";
                const badgeColor = severity === "danger"
                  ? "bg-red-500/10 text-red-600 border border-red-500/20"
                  : severity === "warning"
                  ? "bg-amber-500/10 text-amber-600 border border-amber-500/20"
                  : "bg-green-500/10 text-green-600 border border-green-500/20";
                return (
                  <tr key={log.id}>
                    <td>
                      <span className="text-[11px] font-semibold text-muted-foreground">
                        {new Date(log.created_at).toLocaleString()}
                      </span>
                    </td>
                    <td>
                      <div className="flex items-center gap-2 text-left">
                        <span className={`h-2 w-2 rounded-full shrink-0 ${severity === "danger" ? "bg-red-500" : severity === "warning" ? "bg-amber-500" : "bg-emerald-500"}`} />
                        <span className="text-xs font-bold leading-normal">{log.action}</span>
                      </div>
                    </td>
                    <td>
                      <span className="text-[10px] font-bold tracking-wider uppercase bg-muted border px-2 py-0.5 rounded text-muted-foreground">
                        {log.table_name || log.details?.target || "—"}
                      </span>
                    </td>
                    <td>
                      <span className="text-xs font-mono">{log.profiles?.email || "system"}</span>
                    </td>
                    <td>
                      <span className="text-xs font-mono" style={{ color: "var(--muted-foreground)" }}>
                        {log.details?.ip || "—"}
                      </span>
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
