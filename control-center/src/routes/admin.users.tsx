import { useState, useEffect } from "react";
import { createFileRoute } from "@tanstack/react-router";
import {
  Users, Search, Shield, UserX, UserCheck, Trash2, X,
  AlertCircle, RefreshCw, KeyRound, Save
} from "lucide-react";
import { PageHeader } from "@/components/shared/PageHeader";
import { FormField, StatusBadge, Spinner, Toast } from "@/components/shared";
import { supabase } from "@/lib/supabase";

export const Route = createFileRoute("/admin/users")({
  component: UsersPage,
});

type ProfileRecord = {
  id: string;
  full_name: string | null;
  email: string;
  avatar_url: string | null;
  role: "super_admin" | "admin" | "editor" | "user";
  status: string;
  created_at: string;
};

function UsersPage() {
  const [profiles, setProfiles] = useState<ProfileRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  
  const [toast, setToast] = useState<{ type: "success" | "error"; message: string } | null>(null);

  // Edit role modal state
  const [selectedUser, setSelectedUser] = useState<ProfileRecord | null>(null);
  const [selectedRole, setSelectedRole] = useState<"super_admin" | "admin" | "editor" | "user">("user");
  const [savingRole, setSavingRole] = useState(false);

  useEffect(() => {
    fetchUsers();
  }, []);

  async function fetchUsers() {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;
      setProfiles(data || []);
    } catch (err: any) {
      setToast({ type: "error", message: "Failed to load profiles: " + err.message });
    } finally {
      setLoading(false);
    }
  }

  // Toggle activation state
  async function handleToggleStatus(user: ProfileRecord) {
    const nextStatus = user.status === "active" ? "suspended" : "active";
    try {
      const { error } = await supabase
        .from("profiles")
        .update({ status: nextStatus, updated_at: new Date().toISOString() })
        .eq("id", user.id);

      if (error) throw error;
      setProfiles(prev => prev.map(p => p.id === user.id ? { ...p, status: nextStatus } : p));
      setToast({ type: "success", message: `User account successfully ${nextStatus}!` });
    } catch (err: any) {
      setToast({ type: "error", message: "Failed to update user status: " + err.message });
    }
  }

  // Update role submit handler
  async function handleRoleUpdate(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedUser) return;
    setSavingRole(true);
    try {
      const { error } = await supabase
        .from("profiles")
        .update({ role: selectedRole, updated_at: new Date().toISOString() })
        .eq("id", selectedUser.id);

      if (error) throw error;
      setProfiles(prev => prev.map(p => p.id === selectedUser.id ? { ...p, role: selectedRole } : p));
      setSelectedUser(null);
      setToast({ type: "success", message: "User privileges updated!" });
    } catch (err: any) {
      setToast({ type: "error", message: "Failed to update user privileges: " + err.message });
    } finally {
      setSavingRole(false);
    }
  }

  // Delete user trigger
  async function handleDelete(user: ProfileRecord) {
    if (!confirm(`Delete ${user.email}? This will cascade-delete their credentials and logs.`)) return;
    try {
      // Typically admins delete from auth.users, but for local profiles we delete directly
      const { error } = await supabase.from("profiles").delete().eq("id", user.id);
      if (error) throw error;
      setProfiles(prev => prev.filter(p => p.id !== user.id));
      setToast({ type: "success", message: "User account deleted." });
    } catch (err: any) {
      setToast({ type: "error", message: "Failed to delete: " + err.message });
    }
  }

  const filtered = profiles.filter(p => 
    p.email.toLowerCase().includes(search.toLowerCase()) || 
    (p.full_name && p.full_name.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="flex flex-col gap-6 max-w-[1400px] mx-auto animate-fade-in">
      {toast && <Toast type={toast.type} message={toast.message} onClose={() => setToast(null)} />}

      <PageHeader
        title="Admin Users & Roles"
        description="Verify registrations, adjust user levels, activate or suspend accounts, and view workspace memberships."
        actions={
          <button onClick={fetchUsers} className="cc-btn cc-btn-outline !h-8 text-xs gap-1.5">
            <RefreshCw className="h-3 w-3" /> Sync Profiles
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
            placeholder="Search email addresses, display names..."
            className="cc-input !h-9 pl-9"
          />
        </div>
      </div>

      {/* Users table */}
      <div className="cc-card !p-0 overflow-hidden">
        <table className="cc-table">
          <thead>
            <tr>
              <th>Profile Name / Email</th>
              <th>Status</th>
              <th>System Role</th>
              <th className="text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={4} className="text-center py-16 text-xs text-muted-foreground">
                  <div className="flex justify-center mb-2"><Spinner /></div>
                  Syncing platform directory…
                </td>
              </tr>
            ) : filtered.length === 0 ? (
              <tr>
                <td colSpan={4} className="text-center py-16 text-xs text-muted-foreground">
                  No profiles matches current filters.
                </td>
              </tr>
            ) : (
              filtered.map((u) => (
                <tr key={u.id}>
                  <td>
                    <div className="flex items-center gap-3">
                      <div className="h-8 w-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold text-xs">
                        {u.full_name?.charAt(0).toUpperCase() || u.email.charAt(0).toUpperCase()}
                      </div>
                      <div className="text-left min-w-0">
                        <p className="font-bold text-xs truncate">{u.full_name || "Platform Member"}</p>
                        <p className="text-[10px] text-muted-foreground truncate">{u.email}</p>
                      </div>
                    </div>
                  </td>
                  <td>
                    <StatusBadge status={u.status} />
                  </td>
                  <td>
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold capitalize">
                      <Shield className="h-3.5 w-3.5" style={{ color: u.role === "admin" ? "var(--brand)" : "var(--muted-foreground)" }} />
                      {u.role}
                    </span>
                  </td>
                  <td className="text-right">
                    <div className="flex justify-end gap-1.5">
                      {/* Change Role */}
                      <button
                        onClick={() => { setSelectedUser(u); setSelectedRole(u.role); }}
                        className="cc-btn cc-btn-outline cc-btn-icon !h-8 !w-8"
                        title="Configure Access Permissions"
                      >
                        <KeyRound className="h-3.5 w-3.5" />
                      </button>

                      {/* Suspend / Activate Toggle */}
                      <button
                        onClick={() => handleToggleStatus(u)}
                        className={`cc-btn cc-btn-icon !h-8 !w-8 ${
                          u.status === "active" ? "cc-btn-danger" : "cc-btn-outline"
                        }`}
                        title={u.status === "active" ? "Suspend Account" : "Activate Account"}
                      >
                        {u.status === "active" ? <UserX className="h-3.5 w-3.5" /> : <UserCheck className="h-3.5 w-3.5 text-green-500" />}
                      </button>

                      {/* Delete */}
                      <button
                        onClick={() => handleDelete(u)}
                        className="cc-btn cc-btn-danger cc-btn-icon !h-8 !w-8"
                        title="Remove user account log"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Role configuration modal */}
      {selectedUser && (
        <div className="cc-overlay" onClick={() => setSelectedUser(null)}>
          <div className="cc-modal" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between p-4 border-b" style={{ borderColor: "var(--border)" }}>
              <h2 className="text-sm font-bold uppercase tracking-wider">Update Platform Privileges</h2>
              <button onClick={() => setSelectedUser(null)} className="p-1 hover:bg-[var(--border)] rounded text-muted-foreground">
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleRoleUpdate} className="p-5 space-y-4">
              <div className="text-xs">
                <p>Configuring role privileges for: <span className="font-bold">{selectedUser.email}</span></p>
              </div>

              <FormField label="Access level role">
                <select
                  value={selectedRole}
                  onChange={(e) => setSelectedRole(e.target.value as any)}
                  className="cc-select"
                >
                  <option value="super_admin">Super Admin (System Owner)</option>
                  <option value="admin">Admin (Full write and configuration access)</option>
                  <option value="editor">Editor (Modify website content, cannot change security details)</option>
                  <option value="user">User (Read-only portal accessor)</option>
                </select>
              </FormField>

              <div className="flex justify-end gap-2 border-t pt-4" style={{ borderColor: "var(--border)" }}>
                <button type="button" onClick={() => setSelectedUser(null)} className="cc-btn cc-btn-outline">
                  Cancel
                </button>
                <button type="submit" disabled={savingRole} className="cc-btn cc-btn-primary">
                  {savingRole ? <Spinner size={12} /> : <><Save className="h-4 w-4" /> Save Privileges</>}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
