import { useState, useEffect } from "react";
import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useAuth } from "@/context/AuthContext";
import { supabase } from "@/lib/supabase";
import { FormField, Spinner, Toast } from "@/components/shared";
import { Sparkles, ShieldAlert, Eye, EyeOff } from "lucide-react";

export const Route = createFileRoute("/admin/login")({
  component: LoginPage,
});

function LoginPage() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState<{ type: "success" | "error"; message: string } | null>(null);

  // Load saved email if Remember Me was checked previously
  useEffect(() => {
    const savedEmail = localStorage.getItem("harurael_remember_email");
    if (savedEmail) {
      setEmail(savedEmail);
      setRememberMe(true);
    }
  }, []);

  useEffect(() => {
    if (!loading && user) {
      navigate({ to: "/admin" });
    }
  }, [user, loading, navigate]);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setToast(null);

    try {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;

      if (rememberMe) {
        localStorage.setItem("harurael_remember_email", email);
      } else {
        localStorage.removeItem("harurael_remember_email");
      }

      setToast({ type: "success", message: "Signed in successfully! Redirecting…" });
      setTimeout(() => {
        navigate({ to: "/admin" });
      }, 1000);
    } catch (err: any) {
      setToast({ type: "error", message: err.message || "Invalid login credentials." });
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-screen w-full items-center justify-center" style={{ background: "var(--background)" }}>
        <Spinner size={32} />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center p-4" style={{ background: "var(--background)" }}>
      {toast && <Toast type={toast.type} message={toast.message} onClose={() => setToast(null)} />}
      
      <div className="w-full max-w-md rounded-2xl border p-8 shadow-xl bg-card animate-fade-in" style={{ borderColor: "var(--border)" }}>
        <div className="flex flex-col items-center text-center mb-8">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl mb-4" style={{ background: "oklch(0.12 0.02 260)" }}>
            <Sparkles className="h-6 w-6" style={{ color: "var(--brand)" }} strokeWidth={2} />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--foreground)]">
            HARURAEL
          </h1>
          <p className="text-xs uppercase tracking-[0.2em] font-semibold mt-1 text-[var(--muted-foreground)]">
            Control Center
          </p>
          <div className="flex items-center gap-1.5 mt-3 py-1 px-3 rounded-full border bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/20 text-[10px] font-medium">
            <ShieldAlert className="h-3 w-3" />
            Protected Enterprise Operating System
          </div>
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
          <FormField label="Email Address" required>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@harurael.com"
              className="cc-input text-sm"
              style={{ background: "var(--muted)" }}
            />
          </FormField>

          <FormField label="Password" required>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="cc-input text-sm pr-10"
                style={{ background: "var(--muted)" }}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </FormField>

          <div className="flex items-center justify-between text-xs mt-2">
            <label className="flex items-center gap-2 cursor-pointer font-medium text-muted-foreground">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="rounded border-gray-300 text-amber-500 focus:ring-amber-500"
              />
              Remember me
            </label>
            <Link
              to="/admin/forgot-password"
              className="font-semibold text-amber-600 hover:text-amber-700 dark:text-amber-400 dark:hover:text-amber-300"
            >
              Forgot password?
            </Link>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="cc-btn cc-btn-primary w-full !h-10 text-sm mt-6 font-bold"
            style={{ background: "oklch(0.12 0.02 260)", color: "#ffffff" }}
          >
            {submitting ? <Spinner size={16} /> : "Sign in to Control Center"}
          </button>
        </form>

        <div className="mt-8 text-center text-xs text-muted-foreground">
          &copy; {new Date().getFullYear()} HARURAEL DIGITAL TECHNOLOGIES. All rights reserved.
        </div>
      </div>
    </div>
  );
}
