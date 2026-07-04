import { useState } from "react";
import { Link, useRouterState, useNavigate } from "@tanstack/react-router";
import {
  LayoutDashboard, Globe, Briefcase, FolderKanban, GraduationCap,
  Image as ImageIcon, Mail, Users, BarChart3, Activity,
  Settings, LogOut, Sparkles, ChevronDown, ChevronRight,
  PanelLeftClose, PanelLeftOpen, FileText, ClipboardList,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";

type NavItem = {
  title: string;
  url: string;
  icon: React.ElementType;
  exact?: boolean;
  badge?: string;
  children?: { title: string; url: string }[];
};

const navGroups: { label: string; items: NavItem[] }[] = [
  {
    label: "Overview",
    items: [
      { title: "Dashboard", url: "/admin", icon: LayoutDashboard, exact: true },
    ],
  },
  {
    label: "Content",
    items: [
      {
        title: "Website CMS", url: "/admin/cms", icon: Globe,
        children: [
          { title: "Home Page", url: "/admin/cms/home" },
          { title: "About Page", url: "/admin/cms/about" },
          { title: "Services Page", url: "/admin/cms/services" },
          { title: "Portfolio Page", url: "/admin/cms/portfolio" },
          { title: "Courses Page", url: "/admin/cms/courses" },
          { title: "Contact Page", url: "/admin/cms/contact" },
          { title: "Footer & Global", url: "/admin/cms/footer" },
        ],
      },
      { title: "Services", url: "/admin/services", icon: Briefcase },
      { title: "Portfolio", url: "/admin/portfolio", icon: FolderKanban },
      { title: "Courses", url: "/admin/courses", icon: GraduationCap },
      { title: "Blog", url: "/admin/blog", icon: FileText },
      { title: "Media Library", url: "/admin/media", icon: ImageIcon },
    ],
  },
  {
    label: "Inbox",
    items: [
      { title: "Messages", url: "/admin/messages", icon: Mail, badge: "●" },
      { title: "Registrations", url: "/admin/registrations", icon: ClipboardList },
    ],
  },
  {
    label: "System",
    items: [
      { title: "Users", url: "/admin/users", icon: Users },
      { title: "Analytics", url: "/admin/analytics", icon: BarChart3 },
      { title: "Activity Logs", url: "/admin/activity", icon: Activity },
    ],
  },
  {
    label: "Configuration",
    items: [
      { title: "Settings", url: "/admin/settings", icon: Settings },
    ],
  },
];

export function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>({ "Website CMS": false });
  const pathname = useRouterState({ select: (r) => r.location.pathname });
  const { user, profile, signOut } = useAuth();
  const navigate = useNavigate();

  const isActive = (url: string, exact?: boolean) =>
    exact ? pathname === url : pathname === url || pathname.startsWith(url + "/");

  const toggleGroup = (title: string) =>
    setExpandedGroups((prev) => ({ ...prev, [title]: !prev[title] }));

  const displayName = profile?.full_name || user?.email?.split("@")[0] || "Admin";
  const initials = displayName.split(" ").map((n: string) => n[0]).join("").slice(0, 2).toUpperCase();

  async function handleSignOut() {
    await signOut();
    navigate({ to: "/admin/login" });
  }

  return (
    <aside
      className="sidebar-shell flex flex-col transition-all duration-300"
      style={{ width: collapsed ? 60 : 240, minWidth: collapsed ? 60 : 240, flexShrink: 0 }}
    >
      {/* ── Header ── */}
      <div className="flex items-center justify-between px-3 py-4 border-b" style={{ borderColor: "var(--sidebar-border)" }}>
        {!collapsed && (
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg" style={{ background: "var(--brand)" }}>
              <Sparkles className="h-4 w-4" style={{ color: "var(--brand-foreground)" }} strokeWidth={2.5} />
            </div>
            <div className="flex flex-col leading-none">
              <span className="text-[13px] font-extrabold tracking-tight" style={{ color: "var(--sidebar-accent-fg)", fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
                HARURAEL
              </span>
              <span className="text-[9px] uppercase tracking-[0.2em]" style={{ color: "var(--sidebar-muted)" }}>
                Control Center
              </span>
            </div>
          </div>
        )}
        {collapsed && (
          <div className="flex h-8 w-8 mx-auto items-center justify-center rounded-lg" style={{ background: "var(--brand)" }}>
            <Sparkles className="h-4 w-4" style={{ color: "var(--brand-foreground)" }} />
          </div>
        )}
        <button
          onClick={() => setCollapsed((v) => !v)}
          className="sidebar-item !p-1.5 !gap-0 ml-auto"
          title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {collapsed
            ? <PanelLeftOpen className="h-4 w-4" />
            : <PanelLeftClose className="h-4 w-4" />
          }
        </button>
      </div>

      {/* ── Nav ── */}
      <div className="flex-1 overflow-y-auto px-2 py-3 space-y-5">
        {navGroups.map((group) => (
          <div key={group.label}>
            {!collapsed && (
              <p className="mb-1.5 px-2 text-[10px] font-semibold uppercase tracking-[0.15em]" style={{ color: "var(--sidebar-muted)" }}>
                {group.label}
              </p>
            )}
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const active = isActive(item.url, item.exact);
                const hasChildren = !!item.children?.length;
                const isExpanded = expandedGroups[item.title];
                const childActive = item.children?.some((c) => isActive(c.url));

                return (
                  <div key={item.url}>
                    {hasChildren ? (
                      <button
                        onClick={() => !collapsed && toggleGroup(item.title)}
                        className={`sidebar-item w-full ${active || childActive ? "active" : ""}`}
                      >
                        <item.icon className="sidebar-icon h-4 w-4 shrink-0" />
                        {!collapsed && (
                          <>
                            <span className="sidebar-label flex-1 text-left">{item.title}</span>
                            {isExpanded
                              ? <ChevronDown className="h-3.5 w-3.5 shrink-0" style={{ color: "var(--sidebar-muted)" }} />
                              : <ChevronRight className="h-3.5 w-3.5 shrink-0" style={{ color: "var(--sidebar-muted)" }} />
                            }
                          </>
                        )}
                      </button>
                    ) : (
                      <Link
                        to={item.url}
                        className={`sidebar-item ${active ? "active" : ""}`}
                        title={collapsed ? item.title : undefined}
                      >
                        <item.icon className="sidebar-icon h-4 w-4 shrink-0" />
                        {!collapsed && (
                          <>
                            <span className="sidebar-label flex-1">{item.title}</span>
                            {item.badge && (
                              <span className="sidebar-badge h-2 w-2 rounded-full" style={{ background: "var(--brand)" }} />
                            )}
                          </>
                        )}
                      </Link>
                    )}

                    {/* Children submenu */}
                    {hasChildren && isExpanded && !collapsed && (
                      <div className="mt-0.5 ml-4 pl-3 space-y-0.5" style={{ borderLeft: "1px solid var(--sidebar-border)" }}>
                        {item.children!.map((child) => (
                          <Link
                            key={child.url}
                            to={child.url}
                            className={`sidebar-item !text-[12px] ${isActive(child.url) ? "active" : ""}`}
                          >
                            <span>{child.title}</span>
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* ── Footer: User + Logout ── */}
      <div className="border-t p-2 space-y-1" style={{ borderColor: "var(--sidebar-border)" }}>
        {/* Logout */}
        <button
          onClick={handleSignOut}
          className="sidebar-item w-full text-left"
          title={collapsed ? "Sign out" : undefined}
        >
          <LogOut className="h-4 w-4 shrink-0" />
          {!collapsed && <span className="sidebar-label">Sign out</span>}
        </button>

        {/* User info */}
        {!collapsed && (
          <div className="flex items-center gap-2.5 rounded-lg p-2.5" style={{ background: "var(--sidebar-accent)" }}>
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[11px] font-bold"
              style={{ background: "var(--brand)", color: "var(--brand-foreground)" }}>
              {initials}
            </div>
            <div className="min-w-0 flex-1">
              <div className="truncate text-[12px] font-semibold" style={{ color: "var(--sidebar-accent-fg)" }}>
                {displayName}
              </div>
              <div className="text-[10px] capitalize" style={{ color: "var(--sidebar-muted)" }}>
                {profile?.role ?? "admin"}
              </div>
            </div>
          </div>
        )}
        {collapsed && (
          <div className="flex h-8 w-8 mx-auto items-center justify-center rounded-full text-[11px] font-bold"
            style={{ background: "var(--brand)", color: "var(--brand-foreground)" }}>
            {initials}
          </div>
        )}
      </div>
    </aside>
  );
}
