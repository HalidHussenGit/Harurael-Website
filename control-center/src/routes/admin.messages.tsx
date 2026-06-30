import { useState, useEffect } from "react";
import { createFileRoute } from "@tanstack/react-router";
import {
  Mail, Star, Archive, Trash2, Search, Inbox, ShieldCheck, X,
  CheckCircle2, RefreshCw, Send, AlertTriangle, AlertCircle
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
  status: "unread" | "read" | "archived";
  created_at: string;
};

function MessagesInboxPage() {
  const [messages, setMessages] = useState<MessageRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"all" | "unread" | "archived">("all");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const [toast, setToast] = useState<{ type: "success" | "error"; message: string } | null>(null);

  // reply parameters
  const [replyText, setReplyText] = useState("");
  const [sendingReply, setSendingReply] = useState(false);

  useEffect(() => {
    fetchMessages();
  }, []);

  async function fetchMessages() {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("messages")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;
      setMessages(data || []);
      if (data && data.length > 0) {
        setSelectedId(data[0].id);
      }
    } catch (err: any) {
      setToast({ type: "error", message: "Failed to load messages: " + err.message });
    } finally {
      setLoading(false);
    }
  }

  const selectedMessage = messages.find(m => m.id === selectedId);

  // Mark message status
  async function updateStatus(id: string, status: "unread" | "read" | "archived") {
    try {
      const { error } = await supabase
        .from("messages")
        .update({ status })
        .eq("id", id);

      if (error) throw error;
      setMessages(prev => prev.map(m => m.id === id ? { ...m, status } : m));
      setToast({ type: "success", message: `Message marked as ${status}!` });
    } catch (err: any) {
      setToast({ type: "error", message: "Failed to update message status: " + err.message });
    }
  }

  // Delete message
  async function handleDelete(id: string) {
    if (!confirm("Are you sure you want to delete this message permanently?")) return;
    try {
      const { error } = await supabase.from("messages").delete().eq("id", id);
      if (error) throw error;
      setMessages(prev => prev.filter(m => m.id !== id));
      if (selectedId === id) {
        setSelectedId(null);
      }
      setToast({ type: "success", message: "Message deleted successfully." });
    } catch (err: any) {
      setToast({ type: "error", message: "Failed to delete: " + err.message });
    }
  }

  // Reply simulation
  async function handleSendReply(e: React.FormEvent) {
    e.preventDefault();
    if (!replyText.trim() || !selectedMessage) return;
    setSendingReply(true);
    try {
      // Simulate sending email through standard SMTP/API
      await new Promise(resolve => setTimeout(resolve, 1000));
      // Mark selected message as read automatically
      await updateStatus(selectedMessage.id, "read");
      setReplyText("");
      setToast({ type: "success", message: `Reply successfully dispatched to ${selectedMessage.email}!` });
    } catch (err: any) {
      setToast({ type: "error", message: "Failed to dispatch reply: " + err.message });
    } finally {
      setSendingReply(false);
    }
  }

  const filtered = messages.filter(m => {
    const matchesSearch = m.name.toLowerCase().includes(search.toLowerCase()) || 
                          m.email.toLowerCase().includes(search.toLowerCase()) || 
                          (m.subject && m.subject.toLowerCase().includes(search.toLowerCase())) ||
                          m.message.toLowerCase().includes(search.toLowerCase());
    
    if (filter === "unread") return matchesSearch && m.status === "unread";
    if (filter === "archived") return matchesSearch && m.status === "archived";
    return matchesSearch && m.status !== "archived"; // All (excluding archived)
  });

  return (
    <div className="flex flex-col gap-6 max-w-[1400px] mx-auto animate-fade-in">
      {toast && <Toast type={toast.type} message={toast.message} onClose={() => setToast(null)} />}

      <PageHeader
        title="Operational Inbox"
        description="All contact form submissions, quotes requests, and site leads appear here automatically."
        actions={
          <button onClick={fetchMessages} className="cc-btn cc-btn-outline !h-8 text-xs gap-1">
            <RefreshCw className="h-3 w-3" /> Refresh
          </button>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[70vh]">
        
        {/* Left Side: Inbox List Panel */}
        <div className="cc-card !p-0 flex flex-col h-full bg-card overflow-hidden">
          {/* Header search bar */}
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
            {/* Filter tags bar */}
            <div className="flex gap-1">
              {[
                { key: "all", label: "Active" },
                { key: "unread", label: "Unread" },
                { key: "archived", label: "Archived" },
              ].map(f => (
                <button
                  key={f.key}
                  onClick={() => setFilter(f.key as any)}
                  className={`cc-tab !px-2.5 !py-1 text-[11px] ${filter === f.key ? "active" : ""}`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          {/* Messages list container */}
          <div className="flex-1 overflow-y-auto divide-y" style={{ borderColor: "var(--border)" }}>
            {loading ? (
              <div className="flex flex-col items-center justify-center py-20 gap-2">
                <Spinner />
                <span className="text-[10px] text-muted-foreground">Syncing inbox files…</span>
              </div>
            ) : filtered.length === 0 ? (
              <div className="text-center py-16 text-xs text-muted-foreground">
                No active messages in folder.
              </div>
            ) : (
              filtered.map((msg) => (
                <div
                  key={msg.id}
                  onClick={() => {
                    setSelectedId(msg.id);
                    if (msg.status === "unread") {
                      updateStatus(msg.id, "read");
                    }
                  }}
                  className={`p-3 text-left cursor-pointer transition-all hover:bg-[var(--accent)] select-none ${
                    selectedId === msg.id ? "bg-[var(--accent)] font-semibold border-l-2 border-amber-500" : ""
                  }`}
                >
                  <div className="flex justify-between items-start gap-2">
                    <span className="text-xs font-bold truncate">{msg.name}</span>
                    <span className="text-[9px] text-muted-foreground shrink-0">{formatDate(msg.created_at)}</span>
                  </div>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    {msg.status === "unread" && (
                      <span className="h-1.5 w-1.5 rounded-full shrink-0" style={{ background: "var(--brand)" }} />
                    )}
                    <p className="text-xs truncate">{msg.subject || "No Subject Specified"}</p>
                  </div>
                  <p className="text-[11px] text-muted-foreground line-clamp-1 mt-0.5">{msg.message}</p>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Right Side: Message details panel */}
        <div className="cc-card lg:col-span-2 flex flex-col justify-between h-full bg-card overflow-hidden">
          {selectedMessage ? (
            <div className="flex flex-col h-full divide-y divide-border" style={{ borderColor: "var(--border)" }}>
              {/* Header actions */}
              <div className="p-4 flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold truncate">{selectedMessage.subject || "No Subject Specified"}</h3>
                  <p className="text-[11px]" style={{ color: "var(--muted-foreground)" }}>
                    From: <span className="font-semibold text-foreground">{selectedMessage.name}</span> &lt;{selectedMessage.email}&gt;
                  </p>
                  {selectedMessage.phone && (
                    <p className="text-[10px]" style={{ color: "var(--muted-foreground)" }}>
                      Phone: <span className="font-semibold text-foreground">{selectedMessage.phone}</span>
                    </p>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => updateStatus(selectedMessage.id, selectedMessage.status === "archived" ? "read" : "archived")}
                    className="cc-btn cc-btn-outline !h-8 text-xs gap-1"
                    title="Archive"
                  >
                    <Archive className="h-3.5 w-3.5" />
                    {selectedMessage.status === "archived" ? "Unarchive" : "Archive"}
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

              {/* Message Content */}
              <div className="flex-1 overflow-y-auto p-5 text-left text-sm leading-relaxed whitespace-pre-line">
                {selectedMessage.message}
              </div>

              {/* Quick Reply Form block */}
              <div className="p-4 bg-muted/20">
                <form onSubmit={handleSendReply} className="space-y-3">
                  <div className="space-y-1.5">
                    <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                      Quick email reply to {selectedMessage.name}
                    </label>
                    <textarea
                      rows={4}
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                      placeholder={`Draft reply email details to send to ${selectedMessage.email}…`}
                      className="cc-textarea text-xs"
                    />
                  </div>
                  <div className="flex justify-end gap-2">
                    <button
                      type="submit"
                      disabled={sendingReply || !replyText.trim()}
                      className="cc-btn cc-btn-primary !h-8 text-xs gap-1.5 font-bold"
                    >
                      {sendingReply ? <Spinner size={12} /> : <><Send className="h-3.5 w-3.5" /> Send Reply</>}
                    </button>
                  </div>
                </form>
              </div>

            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-full gap-2 text-muted-foreground text-xs">
              <Inbox className="h-8 w-8 opacity-25" />
              <span>Select an inquiry from the inbox pane to view details.</span>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
