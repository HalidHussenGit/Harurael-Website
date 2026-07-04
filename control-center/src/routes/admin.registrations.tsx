import { useState, useEffect, useCallback } from "react";
import { createFileRoute } from "@tanstack/react-router";
import {
  ClipboardList, Trash2, Search, RefreshCw, Download, AlertCircle
} from "lucide-react";
import { PageHeader } from "@/components/shared/PageHeader";
import { Spinner, Toast } from "@/components/shared";
import { supabase } from "@/lib/supabase";

export const Route = createFileRoute("/admin/registrations")({
  component: RegistrationsPage,
});

type Registration = {
  id: string;
  name: string;
  phone: string;
  email: string;
  created_at: string;
};

function RegistrationsPage() {
  const [registrations, setRegistrations] = useState<Registration[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [toast, setToast] = useState<{ type: "success" | "error"; message: string } | null>(null);

  const fetchRegistrations = useCallback(async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("course_registrations")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;
      setRegistrations(data || []);
    } catch (err: any) {
      setToast({ type: "error", message: "Failed to load registrations: " + err.message });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRegistrations();
  }, [fetchRegistrations]);

  async function handleDelete(id: string) {
    if (!confirm("Delete this registration permanently?")) return;
    try {
      const { error } = await supabase.from("course_registrations").delete().eq("id", id);
      if (error) throw error;
      setRegistrations(prev => prev.filter(r => r.id !== id));
      setToast({ type: "success", message: "Registration deleted." });
    } catch (err: any) {
      setToast({ type: "error", message: "Failed to delete: " + err.message });
    }
  }

  function exportCSV() {
    const rows = filtered;
    if (rows.length === 0) {
      setToast({ type: "error", message: "No registrations to export." });
      return;
    }
    const headers = ["Name", "Phone", "Email", "Registered At"];
    const csvRows = [
      headers.join(","),
      ...rows.map(r =>
        [
          `"${r.name.replace(/"/g, '""')}"`,
          `"${r.phone.replace(/"/g, '""')}"`,
          `"${r.email.replace(/"/g, '""')}"`,
          `"${new Date(r.created_at).toLocaleString()}"`,
        ].join(",")
      ),
    ];
    const blob = new Blob([csvRows.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `course_registrations_${new Date().toISOString().slice(0,10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setToast({ type: "success", message: `Exported ${rows.length} registration${rows.length > 1 ? "s" : ""}.` });
  }

  const filtered = registrations.filter(r => {
    const q = search.toLowerCase();
    return (
      r.name.toLowerCase().includes(q) ||
      r.email.toLowerCase().includes(q) ||
      r.phone.toLowerCase().includes(q)
    );
  });

  return (
    <div className="flex flex-col gap-6 max-w-[1400px] mx-auto animate-fade-in">
      {toast && <Toast type={toast.type} message={toast.message} onClose={() => setToast(null)} />}

      <PageHeader
        title="Course Registrations"
        description="People who submitted the 'Register Interest' form on the Courses page."
        actions={
          <div className="flex items-center gap-2">
            {registrations.length > 0 && (
              <span className="flex items-center gap-1.5 text-xs font-bold bg-amber-500/10 text-amber-700 dark:text-amber-400 border border-amber-500/20 px-2.5 py-1 rounded-full">
                <AlertCircle className="h-3.5 w-3.5" />
                {registrations.length} total
              </span>
            )}
            <button onClick={exportCSV} className="cc-btn cc-btn-outline !h-8 text-xs gap-1">
              <Download className="h-3.5 w-3.5" /> Export CSV
            </button>
            <button onClick={fetchRegistrations} className="cc-btn cc-btn-outline !h-8 text-xs gap-1">
              <RefreshCw className="h-3 w-3" /> Refresh
            </button>
          </div>
        }
      />

      {/* Search bar */}
      <div className="cc-card !p-4">
        <div className="relative max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4" style={{ color: "var(--muted-foreground)" }} />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, email, or phone…"
            className="cc-input !h-9 pl-9 text-xs"
          />
        </div>
      </div>

      {/* Table */}
      <div className="cc-card !p-0 overflow-hidden">
        <table className="cc-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Name</th>
              <th>Email</th>
              <th>Phone</th>
              <th>Registered</th>
              <th className="text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={6} className="text-center py-16 text-xs text-muted-foreground">
                  <div className="flex justify-center mb-2"><Spinner /></div>
                  Loading registrations…
                </td>
              </tr>
            ) : filtered.length === 0 ? (
              <tr>
                <td colSpan={6} className="text-center py-16 text-xs text-muted-foreground">
                  <div className="flex flex-col items-center gap-2">
                    <ClipboardList className="h-8 w-8 opacity-20" />
                    {search
                      ? "No registrations match your search."
                      : "No course registrations yet. They will appear here when someone fills in the interest form."}
                  </div>
                </td>
              </tr>
            ) : (
              filtered.map((r, idx) => (
                <tr key={r.id}>
                  <td className="text-xs text-muted-foreground font-mono">{idx + 1}</td>
                  <td>
                    <span className="text-xs font-semibold">{r.name}</span>
                  </td>
                  <td>
                    <a
                      href={`mailto:${r.email}`}
                      className="text-xs text-amber-600 dark:text-amber-400 hover:underline"
                    >
                      {r.email}
                    </a>
                  </td>
                  <td>
                    <a
                      href={`tel:${r.phone}`}
                      className="text-xs hover:underline"
                      style={{ color: "var(--muted-foreground)" }}
                    >
                      {r.phone}
                    </a>
                  </td>
                  <td className="text-xs text-muted-foreground">
                    {new Date(r.created_at).toLocaleDateString(undefined, {
                      year: "numeric", month: "short", day: "numeric"
                    })}
                  </td>
                  <td className="text-right">
                    <button
                      onClick={() => handleDelete(r.id)}
                      className="cc-btn cc-btn-danger cc-btn-icon !h-8 !w-8"
                      title="Delete"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
        {!loading && filtered.length > 0 && (
          <div className="px-4 py-2 border-t text-xs text-muted-foreground" style={{ borderColor: "var(--border)" }}>
            Showing {filtered.length} of {registrations.length} registration{registrations.length !== 1 ? "s" : ""}
          </div>
        )}
      </div>
    </div>
  );
}
