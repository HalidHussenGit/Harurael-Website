import { useState } from "react";
import { Bell, Search, ExternalLink, Command } from "lucide-react";
import { Link, useRouterState } from "@tanstack/react-router";
import { useAuth } from "@/context/AuthContext";

const routeLabels: Record<string, string> = {
  "/admin": "Dashboard",
  "/admin/cms": "Website CMS",
  "/admin/cms/home": "Home Page",
  "/admin/cms/about": "About Page",
  "/admin/cms/services": "Services Page",
  "/admin/cms/portfolio": "Portfolio Page",
  "/admin/cms/courses": "Courses Page",
  "/admin/cms/contact": "Contact Page",
  "/admin/cms/footer": "Footer & Global",
  "/admin/services": "Services",
  "/admin/portfolio": "Portfolio",
  "/admin/courses": "Courses",
  "/admin/blog": "Blog",
  "/admin/media": "Media Library",
  "/admin/messages": "Messages",
  "/admin/users": "Users",
  "/admin/analytics": "Analytics",
  "/admin/activity": "Activity Logs",
  "/admin/settings": "Settings",
};

export function TopNav() {
  const pathname = useRouterState({ select: (r) => r.location.pathname });
  const { user, profile } = useAuth();
  const pageTitle = routeLabels[pathname] ?? "Admin";

  const [search, setSearch] = useState("");

  const displayName = profile?.full_name || user?.email?.split("@")[0] || "Admin";

  return (
    <header
      className="sticky top-0 z-30 flex h-14 items-center gap-3 px-4 md:px-6"
      style={{
        background: "var(--background)",
        borderBottom: "1px solid var(--border)",
        backdropFilter: "blur(8px)",
      }}
    >
      {/* Page title / breadcrumb */}
      <div className="flex items-center gap-2 min-w-0">
        <span className="text-xs font-medium" style={{ color: "var(--muted-foreground)" }}>
          Harurael
        </span>
        <span style={{ color: "var(--border)" }}>/</span>
        <span className="text-[13px] font-semibold truncate" style={{ color: "var(--foreground)" }}>
          {pageTitle}
        </span>
      </div>

      {/* Search */}
      <div className="relative flex-1 max-w-xs ml-4 hidden md:block">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5" style={{ color: "var(--muted-foreground)" }} />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search…"
          className="cc-input !h-8 !pl-8 !text-xs !rounded-lg"
          style={{ background: "var(--muted)" }}
        />
        <kbd className="absolute right-2.5 top-1/2 -translate-y-1/2 flex items-center gap-0.5 rounded px-1 text-[10px] font-medium" style={{ background: "var(--border)", color: "var(--muted-foreground)" }}>
          <Command className="h-2.5 w-2.5" />K
        </kbd>
      </div>

      <div className="ml-auto flex items-center gap-1.5">
        {/* View site */}
        <a
          href="/"
          target="_blank"
          rel="noreferrer"
          className="cc-btn cc-btn-outline !h-8 !text-xs hidden md:inline-flex gap-1.5"
        >
          <ExternalLink className="h-3.5 w-3.5" />
          View site
        </a>

        {/* Notifications */}
        <button className="cc-btn cc-btn-ghost cc-btn-icon relative">
          <Bell className="h-4 w-4" />
          <span className="notif-dot" />
        </button>

        {/* User avatar and info */}
        <div className="flex items-center gap-2.5 rounded-lg px-2 py-1 transition-colors border" style={{ borderColor: "var(--border)", background: "var(--card)" }}>
          {profile?.avatar_url ? (
            <img
              src={profile.avatar_url}
              alt={displayName}
              className="h-8 w-8 rounded-full object-cover shrink-0"
            />
          ) : (
            <div
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold"
              style={{ background: "var(--brand)", color: "var(--brand-foreground)" }}
            >
              {displayName.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase()}
            </div>
          )}
          <div className="hidden md:flex flex-col text-left justify-center min-w-0">
            <div className="text-[11px] font-bold leading-tight truncate text-[var(--foreground)]">
              {displayName}
            </div>
            <div className="text-[9px] leading-tight text-muted-foreground truncate max-w-[140px]">
              {profile?.email || user?.email}
            </div>
            <div className="text-[9px] uppercase font-bold tracking-widest leading-none mt-0.5" style={{ color: "var(--brand)" }}>
              {profile?.role ?? "admin"}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
