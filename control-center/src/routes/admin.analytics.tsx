import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import {
  BarChart, Bar, AreaChart, Area, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from "recharts";
import { PageHeader } from "@/components/shared/PageHeader";
import {
  TrendingUp, Users, Eye, Mail, Globe, Sparkles, RefreshCw
} from "lucide-react";

export const Route = createFileRoute("/admin/analytics")({
  component: AnalyticsDashboardPage,
});

const hourlyTraffic = [
  { hour: "00:00", visitors: 45, pageviews: 90 },
  { hour: "04:00", visitors: 15, pageviews: 35 },
  { hour: "08:00", visitors: 110, pageviews: 280 },
  { hour: "12:00", visitors: 290, pageviews: 750 },
  { hour: "16:00", visitors: 340, pageviews: 910 },
  { hour: "20:00", visitors: 180, pageviews: 450 },
];

const popularPages = [
  { path: "/", views: 1845, name: "Home Landing" },
  { path: "/services", views: 980, name: "Services Catalog" },
  { path: "/portfolio", views: 820, name: "Portfolio Grid" },
  { path: "/courses", views: 640, name: "Courses Catalog" },
  { path: "/about", views: 420, name: "About Story" },
];

const deviceShare = [
  { name: "Desktop", value: 65, color: "var(--brand)" },
  { name: "Mobile", value: 30, color: "var(--primary)" },
  { name: "Tablet", value: 5, color: "oklch(0.68 0.16 152)" },
];

function AnalyticsDashboardPage() {
  const [loading, setLoading] = useState(false);

  function simulateRefresh() {
    setLoading(true);
    setTimeout(() => setLoading(false), 800);
  }

  return (
    <div className="flex flex-col gap-6 max-w-[1400px] mx-auto animate-fade-in">
      <PageHeader
        title="Performance Analytics"
        description="Comprehensive insights on audience metrics, popular pages, platform usage and conversion indexes."
        actions={
          <button onClick={simulateRefresh} className="cc-btn cc-btn-outline !h-8 text-xs gap-1.5" disabled={loading}>
            <RefreshCw className={`h-3 w-3 ${loading ? "animate-spin" : ""}`} /> Sync Live Logs
          </button>
        }
      />

      {/* Analytics stats row */}
      <div className="stats-grid">
        {[
          { label: "Total Page Views", val: "4,699", change: "+15% vs yesterday", icon: Eye, color: "var(--brand)" },
          { label: "Total Direct Leads", val: "32", change: "+2 this week", icon: Mail, color: "oklch(0.68 0.16 152)" },
          { label: "Bounce Rate Index", val: "34.5%", change: "-2.1% drop rate", icon: TrendingUp, color: "var(--primary)" },
          { label: "Unique Countries", val: "14", change: "Top: United States", icon: Globe, color: "oklch(0.55 0.14 260)" },
        ].map((s, idx) => (
          <div key={idx} className="cc-card flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium" style={{ color: "var(--muted-foreground)" }}>{s.label}</span>
              <s.icon className="h-4 w-4" style={{ color: s.color }} />
            </div>
            <div className="mt-3">
              <p className="text-xl font-bold">{s.val}</p>
              <p className="text-[10px] font-semibold mt-0.5" style={{ color: "var(--muted-foreground)" }}>{s.change}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Analytics charts grids */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Hourly Traffic Chart */}
        <div className="cc-card lg:col-span-2">
          <h3 className="text-sm font-bold uppercase tracking-wider mb-6" style={{ color: "var(--muted-foreground)" }}>
            Hourly Live Traffic logs
          </h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={hourlyTraffic} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorVis" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--brand)" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="var(--brand)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="hour" stroke="var(--muted-foreground)" fontSize={11} tickLine={false} />
                <YAxis stroke="var(--muted-foreground)" fontSize={11} tickLine={false} />
                <Tooltip contentStyle={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: "8px", fontSize: "12px" }} />
                <Area type="monotone" dataKey="visitors" stroke="var(--brand)" fill="url(#colorVis)" strokeWidth={2} name="Unique Visitors" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Device breakdown Pie chart */}
        <div className="cc-card">
          <h3 className="text-sm font-bold uppercase tracking-wider mb-6" style={{ color: "var(--muted-foreground)" }}>
            Device Share Percentages
          </h3>
          <div className="h-44 flex justify-center items-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={deviceShare}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={70}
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
        </div>

        {/* Popular Pages Bar chart */}
        <div className="cc-card lg:col-span-3">
          <h3 className="text-sm font-bold uppercase tracking-wider mb-6" style={{ color: "var(--muted-foreground)" }}>
            Most Popular Pages & Routes
          </h3>
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={popularPages} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="name" stroke="var(--muted-foreground)" fontSize={11} tickLine={false} />
                <YAxis stroke="var(--muted-foreground)" fontSize={11} tickLine={false} />
                <Tooltip contentStyle={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: "8px", fontSize: "12px" }} />
                <Bar dataKey="views" fill="var(--brand)" radius={[4, 4, 0, 0]} name="Page Views" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>
    </div>
  );
}
