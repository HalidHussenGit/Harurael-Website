import { useState, useEffect } from "react";
import { createFileRoute } from "@tanstack/react-router";
import {
  BarChart, Bar, AreaChart, Area, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from "recharts";
import { PageHeader } from "@/components/shared/PageHeader";
import { Spinner } from "@/components/shared";
import {
  TrendingUp, Users, Eye, Mail, Globe, Sparkles, RefreshCw, Info
} from "lucide-react";
import { supabase } from "@/lib/supabase";

export const Route = createFileRoute("/admin/analytics")({
  component: AnalyticsDashboardPage,
});

// ── Types ─────────────────────────────────────────────────────────────
type HourlyRow   = { hour: string; visitors: number; pageviews: number };
type PageRow     = { path: string; views: number; name: string };
type DeviceRow   = { name: string; value: number; color: string };

function detectDevice(ua: string): "Mobile" | "Tablet" | "Desktop" {
  if (/tablet|ipad|playbook|silk/i.test(ua)) return "Tablet";
  if (/mobile|android|iphone|ipod|blackberry|iemobile|opera mini/i.test(ua)) return "Mobile";
  return "Desktop";
}

function AnalyticsDashboardPage() {
  const [loading, setLoading]           = useState(true);
  const [hourlyTraffic, setHourlyTraffic] = useState<HourlyRow[]>([]);
  const [popularPages, setPopularPages]   = useState<PageRow[]>([]);
  const [deviceShare, setDeviceShare]     = useState<DeviceRow[]>([]);
  const [totalViews, setTotalViews]       = useState<number | null>(null);
  const [totalLeads, setTotalLeads]       = useState<number | null>(null);

  useEffect(() => { fetchAnalytics(); }, []);

  async function fetchAnalytics() {
    setLoading(true);
    try {
      // 1. All visitor_logs rows for last 7 days
      const since7d = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();
      const { data: logs, error: logsErr } = await supabase
        .from("visitor_logs")
        .select("path, user_agent, created_at")
        .gte("created_at", since7d)
        .order("created_at", { ascending: true });
      if (logsErr) throw logsErr;

      const rows = logs || [];

      // 2. Total page views (last 24h stat card)
      const since24h = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
      const views24h = rows.filter(r => r.created_at >= since24h).length;
      setTotalViews(views24h);

      // 3. Hourly traffic — last 24 h, bucketed per 4 h
      const hourBuckets: Record<string, number> = {};
      const BUCKET_LABELS = ["00:00","04:00","08:00","12:00","16:00","20:00"];
      BUCKET_LABELS.forEach(h => { hourBuckets[h] = 0; });
      rows
        .filter(r => r.created_at >= since24h)
        .forEach(r => {
          const h = new Date(r.created_at).getUTCHours();
          const bucket = BUCKET_LABELS[Math.floor(h / 4)];
          if (bucket !== undefined) hourBuckets[bucket]++;
        });
      setHourlyTraffic(
        BUCKET_LABELS.map(h => ({
          hour: h,
          visitors: Math.round(hourBuckets[h] * 0.7), // approx unique (no session id)
          pageviews: hourBuckets[h],
        }))
      );

      // 4. Popular pages — top 5 by hit count (last 7 days)
      const pageCounts: Record<string, number> = {};
      rows.forEach(r => {
        const p = r.path || "/";
        pageCounts[p] = (pageCounts[p] || 0) + 1;
      });
      const PAGE_LABELS: Record<string, string> = {
        "/": "Home Landing", "/services": "Services Catalog",
        "/portfolio": "Portfolio Grid", "/courses": "Courses Catalog",
        "/about": "About Story", "/blog": "Blog Articles",
        "/contact": "Contact Page",
      };
      const top5 = Object.entries(pageCounts)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5)
        .map(([path, views]) => ({ path, views, name: PAGE_LABELS[path] || path }));
      setPopularPages(top5);

      // 5. Device share from user_agent (last 7 days)
      const deviceCounts: Record<string, number> = { Desktop: 0, Mobile: 0, Tablet: 0 };
      rows.forEach(r => { deviceCounts[detectDevice(r.user_agent || "")]++; });
      const total = rows.length || 1;
      setDeviceShare([
        { name: "Desktop", value: Math.round((deviceCounts.Desktop / total) * 100), color: "var(--brand)" },
        { name: "Mobile",  value: Math.round((deviceCounts.Mobile  / total) * 100), color: "var(--primary)" },
        { name: "Tablet",  value: Math.round((deviceCounts.Tablet  / total) * 100), color: "oklch(0.68 0.16 152)" },
      ]);

      // 6. Total leads from messages table
      const { count: leadCount, error: leadErr } = await supabase
        .from("messages")
        .select("*", { count: "exact", head: true });
      if (leadErr) throw leadErr;
      setTotalLeads(leadCount ?? 0);

    } catch (err: any) {
      console.error("Analytics fetch error:", err.message);
    } finally {
      setLoading(false);
    }
  }

  const statCards = [
    {
      label: "Page Views (24h)",
      val: loading ? "—" : totalViews !== null ? totalViews.toLocaleString() : "—",
      change: "From visitor_logs · last 24 h",
      icon: Eye,
      color: "var(--brand)",
    },
    {
      label: "Total Leads",
      val: loading ? "—" : totalLeads !== null ? totalLeads.toLocaleString() : "—",
      change: "All time · from messages table",
      icon: Mail,
      color: "oklch(0.68 0.16 152)",
    },
    {
      label: "Bounce Rate",
      val: "N/A",
      change: "Requires session tracking integration",
      icon: TrendingUp,
      color: "var(--primary)",
      unavailable: true,
    },
    {
      label: "Unique Countries",
      val: "N/A",
      change: "Requires GeoIP service integration",
      icon: Globe,
      color: "oklch(0.55 0.14 260)",
      unavailable: true,
    },
  ];

  return (
    <div className="flex flex-col gap-6 max-w-[1400px] mx-auto animate-fade-in">
      <PageHeader
        title="Performance Analytics"
        description="Audience metrics derived from visitor_logs. Traffic charts cover last 24 h; popular pages cover last 7 days."
        actions={
          <button
            onClick={fetchAnalytics}
            disabled={loading}
            className="cc-btn cc-btn-outline !h-8 text-xs gap-1.5"
          >
            <RefreshCw className={`h-3 w-3 ${loading ? "animate-spin" : ""}`} />
            {loading ? "Loading…" : "Refresh Data"}
          </button>
        }
      />

      {/* Stats row */}
      <div className="stats-grid">
        {statCards.map((s, idx) => (
          <div key={idx} className={`cc-card flex flex-col justify-between ${s.unavailable ? "opacity-60" : ""}`}>
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium" style={{ color: "var(--muted-foreground)" }}>{s.label}</span>
              <s.icon className="h-4 w-4" style={{ color: s.color }} />
            </div>
            <div className="mt-3">
              <p className="text-xl font-bold">{s.val}</p>
              <p className="text-[10px] font-semibold mt-0.5 flex items-center gap-1" style={{ color: "var(--muted-foreground)" }}>
                {s.unavailable && <Info className="h-2.5 w-2.5 shrink-0" />}
                {s.change}
              </p>
            </div>
          </div>
        ))}
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-24 gap-2">
          <Spinner size={28} />
          <span className="text-sm text-muted-foreground">Loading analytics from visitor_logs…</span>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* Hourly Traffic Area Chart */}
          <div className="cc-card lg:col-span-2">
            <h3 className="text-sm font-bold uppercase tracking-wider mb-1" style={{ color: "var(--muted-foreground)" }}>
              Hourly Traffic (last 24 h)
            </h3>
            <p className="text-[10px] mb-5" style={{ color: "var(--muted-foreground)" }}>
              Derived from visitor_logs · unique visitors estimated at 70% of pageviews
            </p>
            <div className="h-64">
              {hourlyTraffic.every(r => r.pageviews === 0) ? (
                <div className="flex items-center justify-center h-full text-xs text-muted-foreground">
                  No visitor_logs data yet. Traffic will appear here once your public site starts logging visits.
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={hourlyTraffic} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorVis" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%"  stopColor="var(--brand)" stopOpacity={0.25} />
                        <stop offset="95%" stopColor="var(--brand)" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                    <XAxis dataKey="hour" stroke="var(--muted-foreground)" fontSize={11} tickLine={false} />
                    <YAxis stroke="var(--muted-foreground)" fontSize={11} tickLine={false} />
                    <Tooltip contentStyle={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: "8px", fontSize: "12px" }} />
                    <Area type="monotone" dataKey="visitors"  stroke="var(--brand)"   fill="url(#colorVis)" strokeWidth={2} name="Unique Visitors" />
                    <Area type="monotone" dataKey="pageviews" stroke="var(--primary)" fill="none"           strokeWidth={1} strokeDasharray="4 2" name="Page Views" />
                  </AreaChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>

          {/* Device Share Pie */}
          <div className="cc-card">
            <h3 className="text-sm font-bold uppercase tracking-wider mb-1" style={{ color: "var(--muted-foreground)" }}>
              Device Share (7 days)
            </h3>
            <p className="text-[10px] mb-4" style={{ color: "var(--muted-foreground)" }}>
              Parsed from user_agent strings in visitor_logs
            </p>
            {deviceShare.every(d => d.value === 0) ? (
              <div className="flex items-center justify-center h-44 text-xs text-muted-foreground text-center">
                No data yet.
              </div>
            ) : (
              <>
                <div className="h-44 flex justify-center items-center">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={deviceShare}
                        cx="50%" cy="50%"
                        innerRadius={50} outerRadius={70}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        {deviceShare.map((entry, idx) => (
                          <Cell key={idx} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip contentStyle={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: "8px", fontSize: "12px" }} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="flex justify-center gap-4 text-xs mt-4">
                  {deviceShare.map((d, i) => (
                    <span key={i} className="flex items-center gap-1.5">
                      <span className="h-2.5 w-2.5 rounded-full" style={{ background: d.color }} />
                      {d.name} ({d.value}%)
                    </span>
                  ))}
                </div>
              </>
            )}
          </div>

          {/* Popular Pages Bar Chart */}
          <div className="cc-card lg:col-span-3">
            <h3 className="text-sm font-bold uppercase tracking-wider mb-1" style={{ color: "var(--muted-foreground)" }}>
              Most Popular Pages (7 days)
            </h3>
            <p className="text-[10px] mb-5" style={{ color: "var(--muted-foreground)" }}>
              Hit count per path from visitor_logs
            </p>
            <div className="h-60">
              {popularPages.length === 0 ? (
                <div className="flex items-center justify-center h-full text-xs text-muted-foreground">
                  No visitor_logs data yet.
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={popularPages} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                    <XAxis dataKey="name" stroke="var(--muted-foreground)" fontSize={11} tickLine={false} />
                    <YAxis stroke="var(--muted-foreground)" fontSize={11} tickLine={false} />
                    <Tooltip contentStyle={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: "8px", fontSize: "12px" }} />
                    <Bar dataKey="views" fill="var(--brand)" radius={[4, 4, 0, 0]} name="Page Views" />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>

        </div>
      )}
    </div>
  );
}
