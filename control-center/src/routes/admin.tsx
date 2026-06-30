import { useEffect } from "react";
import { createFileRoute, Outlet, useNavigate, useLocation } from "@tanstack/react-router";
import { useAuth } from "@/context/AuthContext";
import { Sidebar } from "@/components/layout/Sidebar";
import { TopNav } from "@/components/layout/TopNav";
import { Spinner } from "@/components/shared";
import { ShieldAlert } from "lucide-react";

export const Route = createFileRoute("/admin")({
  component: AdminLayout,
});

function AdminLayout() {
  const { user, loading, isAdmin, signOut } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const isAuthRoute = 
    location.pathname === "/admin/login" || 
    location.pathname === "/admin/forgot-password" || 
    location.pathname === "/admin/reset-password";

  useEffect(() => {
    if (!loading && !user && !isAuthRoute) {
      navigate({ to: "/admin/login" });
    }
  }, [user, loading, isAuthRoute, navigate]);

  if (loading) {
    return (
      <div className="flex min-h-screen w-full items-center justify-center" style={{ background: "var(--background)" }}>
        <div className="flex flex-col items-center gap-2">
          <Spinner size={32} />
          <span className="text-xs font-medium" style={{ color: "var(--muted-foreground)" }}>
            Checking authentication session...
          </span>
        </div>
      </div>
    );
  }

  // If it's a login/forgot-password/reset-password page, render it directly without sidebars
  if (isAuthRoute) {
    return <Outlet />;
  }

  if (!user) return null;

  // Handle unauthorized users
  if (!isAdmin) {
    return (
      <div className="flex min-h-screen w-full items-center justify-center p-6 text-center" style={{ background: "var(--background)" }}>
        <div className="max-w-md w-full border rounded-2xl p-8 bg-card shadow-lg" style={{ borderColor: "var(--border)" }}>
          <div className="w-12 h-12 rounded-full bg-red-500/10 text-red-500 flex items-center justify-center mx-auto mb-4 border border-red-500/20">
            <ShieldAlert className="h-6 w-6" />
          </div>
          <h2 className="text-lg font-bold text-foreground mb-2">Access Denied</h2>
          <p className="text-xs text-muted-foreground mb-6">
            Your account ({user.email}) does not have permission to access the Control Center. Only Administrators and Super Administrators are authorized.
          </p>
          <button
            onClick={() => signOut()}
            className="cc-btn cc-btn-primary py-2 px-4 text-xs font-bold"
            style={{ background: "oklch(0.12 0.02 260)", color: "#ffffff" }}
          >
            Sign Out & Switch Account
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen w-full overflow-hidden" style={{ background: "var(--background)" }}>
      {/* Permanent collapsible dark sidebar */}
      <Sidebar />
      
      {/* Main content workspace area */}
      <div className="flex flex-1 flex-col min-w-0">
        <TopNav />
        <main className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

