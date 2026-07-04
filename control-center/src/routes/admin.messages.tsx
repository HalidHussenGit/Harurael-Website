import { useState, useEffect } from "react";
import { createFileRoute } from "@tanstack/react-router";
import {
  Mail, Archive, Trash2, Search, Inbox,
  CheckCircle2, RefreshCw, AlertCircle
} from "lucide-react";
import { PageHeader } from "@/components/shared/PageHeader";
import { Spinner, Toast } from "@/components/shared";
import { formatDate } from "@/lib/utils";
import { supabase } from "@/lib/supabase";

export const Route = createFileRoute("/admin/messages")({
  component: MessagesInboxPage,
});

type MessageRecord = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  subject: string | null;
  message: string;
  is_read: boolean;
  created_at: string;
};

function MessagesInboxPage() {
  const [messages, setMessages] = useState<MessageRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"all" | "unread" | "read">("all");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const [toast, setToast] = useState<{ type: "success" | "error"; message: string } | null>(null);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    fetchMessages();
  }, []);

  async function fetchMessages() {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("contact_messages")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;
      const rows = data || [];
      setMessages(rows);
      setUnreadCount(rows.filter(m => !m.is_read).length);
      if (rows.length > 0) {
        setSelectedId(rows[0].id);
      }
    } catch (err: any) {
      setToast({ type: "error", message: "Failed to load messages: " + err.message });
    } finally {
      setLoading(false);
    }
  }

  const selectedMessage = messages.find(m => m.id === selectedId);

  async function markRead(id: string, is_read: boolean) {
    try {
      const { error } = await supabase
        .from("contact_messages")
        .update({ is_read })
        .eq("id", id);

      if (error) throw error;
      setMessages(prev =>
        prev.map(m => m.id === id ? { ...m, is_read } : m)
      );
      setUnreadCount(prev => is_read ? Math.max(0, prev - 1) : prev + 1);
    } catch (err: any) {
      setToast({ type: "error", message: "Failed to update: " + err.message });
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Are you sure you want to delete this message permanently?")) return;
    try {
      const { error } = await supabase.from("contact_messages").delete().eq("id", id);
      if (error) throw error;
      const deleted = messages.find(m => m.id === id);
      setMessages(prev => prev.filter(m => m.id !== id));
      if (deleted && !deleted.is_read) setUnreadCount(prev => Math.max(0, prev - 1));
      if (selectedId === id) setSelectedId(null);
      setToast({ type: "success", message: "Message deleted successfully." });
    } catch (err: any) {
      setToast({ type: "error", message: "Failed to delete: " + err.message });
    }
  }

  const filtered = messages.filter(m => {
    const matchesSearch =
      m.name.toLowerCase().includes(search.toLowerCase()) ||
      m.email.toLowerCase().includes(search.toLowerCase()) ||
      (m.subject && m.subject.toLowerCase().includes(search.toLowerCase())) ||
      m.message.toLowerCase().includes(search.toLowerCase());

    if (filter === "unread") return matchesSearch && !m.is_read;
    if (filter === "read")   return matchesSearch && m.is_read;
    return matchesSearch;
  });

  return (
    <div className="flex flex-col gap-6 max-w-[1400px] mx-auto animate-fade-in">
      {toast && <Toast type={toast.type} message={toast.message} onClose={() => setToast(null)} />}

      <PageHeader
        title="Contact Messages"
        description="All contact form submissions appear here. Click a message to read it — it is automatically marked as read."
        actions={
          <div className="flex items-center gap-3">
            {unreadCount > 0 && (
              <span className="flex items-center gap-1.5 text-xs font-bold text-amber-700 dark:text-amber-400 bg-amber-500/10 border border-amber-500/20 px-2.5 py-1 rounded-full">
                <AlertCircle className="h-3.5 w-3.5" />
                {unreadCount} unread
              </span>
            )}
            <button onClick={fetchMessages} className="cc-btn cc-btn-outline !h-8 text-xs gap-1">
              <RefreshCw className="h-3 w-3" /> Refresh
            </button>
          </div>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6" style={{ height: "72vh" }}>

        {/* Left: Inbox list */}
        <div className="cc-card !p-0 flex flex-col h-full bg-card overflow-hidden">
          <div className="p-3 border-b space-y-2" style={{ borderColor: "var(--border)" }}>
            <div className="relative">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5" style={{ color: "var(--muted-foreground)" }} />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search inbox..."
                className="cc-input !h-8 !pl-8 text-xs"
              />
            </div>
            <div className="flex gap-1">
              {(["all", "unread", "read"] as const).map(f => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className={`cc-tab !px-2.5 !py-1 text-[11px] capitalize ${filter === f ? "active" : ""}`}
                >
                  {f === "all" ? "All" : f === "unread" ? `Unread (${unreadCount})` : "Read"}
                </button>
              ))}
            </div>
          </div>

          <div className="flex-1 overflow-y-auto divide-y" style={{ borderColor: "var(--border)" }}>
            {loading ? (
              <div className="flex flex-col items-center justify-center py-20 gap-2">
                <Spinner />
                <span className="text-[10px] text-muted-foreground">Loading messages…</span>
              </div>
            ) : filtered.length === 0 ? (
              <div className="text-center py-16 text-xs text-muted-foreground">
                No messages in this filter.
              </div>
            ) : (
              filtered.map((msg) => (
                <div
                  key={msg.id}
                  onClick={() => {
                    setSelectedId(msg.id);
                    if (!msg.is_read) markRead(msg.id, true);
                  }}
                  className={`p-3 cursor-pointer transition-all hover:bg-[var(--accent)] select-none ${
                    selectedId === msg.id
                      ? "bg-[var(--accent)] border-l-2 border-amber-500"
                      : ""
                  }`}
                >
                  <div className="flex justify-between items-start gap-2">
                    <div className="flex items-center gap-1.5 min-w-0">
                      {!msg.is_read && (
                        <span className="h-2 w-2 rounded-full shrink-0" style={{ background: "var(--brand)" }} />
                      )}
                      <span className={`text-xs truncate ${!msg.is_read ? "font-bold" : "font-medium"}`}>
                        {msg.name}
                      </span>
                    </div>
                    <span className="text-[9px] text-muted-foreground shrink-0">
                      {formatDate(msg.created_at)}
                    </span>
                  </div>
                  <p className="text-xs truncate mt-0.5 text-muted-foreground">
                    {msg.subject || "No subject"}
                  </p>
                  <p className="text-[11px] text-muted-foreground line-clamp-1 mt-0.5">
                    {msg.message}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Right: Message detail */}
        <div className="cc-card lg:col-span-2 flex flex-col h-full bg-card overflow-hidden">
          {selectedMessage ? (
            <div className="flex flex-col h-full">
              {/* Header */}
              <div className="p-4 border-b flex items-start justify-between gap-4" style={{ borderColor: "var(--border)" }}>
                <div className="min-w-0">
                  <h3 className="text-sm font-bold truncate">
                    {selectedMessage.subject || "No Subject"}
                  </h3>
                  <p className="text-[11px] mt-0.5" style={{ color: "var(--muted-foreground)" }}>
                    From: <span className="font-semibold text-foreground">{selectedMessage.name}</span>{" "}
                    &lt;{selectedMessage.email}&gt;
                  </p>
                  {selectedMessage.phone && (
                    <p className="text-[11px]" style={{ color: "var(--muted-foreground)" }}>
                      Phone: <span className="font-semibold text-foreground">{selectedMessage.phone}</span>
                    </p>
                  )}
                  <p className="text-[10px] mt-1" style={{ color: "var(--muted-foreground)" }}>
                    {new Date(selectedMessage.created_at).toLocaleString()}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => markRead(selectedMessage.id, !selectedMessage.is_read)}
                    className="cc-btn cc-btn-outline !h-8 text-xs gap-1"
                    title={selectedMessage.is_read ? "Mark as unread" : "Mark as read"}
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    {selectedMessage.is_read ? "Unread" : "Mark read"}
                  </button>
                  <button
                    onClick={() => handleDelete(selectedMessage.id)}
                    className="cc-btn cc-btn-danger !h-8 text-xs gap-1"
                    title="Delete"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
                  </button>
                </div>
              </div>

              {/* Body */}
              <div className="flex-1 overflow-y-auto p-6 text-sm leading-relaxed whitespace-pre-wrap" style={{ color: "var(--foreground)" }}>
                {selectedMessage.message}
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-full gap-2 text-muted-foreground text-xs">
              <Inbox className="h-8 w-8 opacity-25" />
              <span>Select a message from the inbox pane to read it.</span>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
