import { useState, useEffect } from "react";
import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { supabase } from "@/lib/supabase";
import { FormField, Spinner, Toast } from "@/components/shared";
import { Sparkles, Eye, EyeOff, CheckCircle2, AlertCircle } from "lucide-react";

export const Route = createFileRoute("/admin/reset-password")({
  component: ResetPasswordPage,
});

function ResetPasswordPage() {
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  
  const [submitting, setSubmitting] = useState(false);
  const [sessionActive, setSessionActive] = useState<boolean | null>(null);
  const [toast, setToast] = useState<{ type: "success" | "error"; message: string } | null>(null);

  useEffect(() => {
    // Check if we have an active recovery session (from reset email redirection)
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSessionActive(!!session);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "PASSWORD_RECOVERY") {
        setSessionActive(true);
      } else if (!session) {
        setSessionActive(false);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  async function handleResetPassword(e: React.FormEvent) {
    e.preventDefault();
    if (password !== confirmPassword) {
      setToast({ type: "error", message: "Passwords do not match." });
      return;
    }

    if (password.length < 6) {
      setToast({ type: "error", message: "Password must be at least 6 characters long." });
      return;
    }

    setSubmitting(true);
    setToast(null);

    try {
      const { error } = await supabase.auth.updateUser({ password });
      if (error) throw error;

      setToast({
        type: "success",
        message: "Your password has been reset successfully! Redirecting to login…",
      });

      // Sign out to clear the temporary recovery session and navigate to login
      setTimeout(async () => {
        await supabase.auth.signOut();
        navigate({ to: "/admin/login" });
      }, 2000);
    } catch (err: any) {
      setToast({
        type: "error",
        message: err.message || "Failed to update password.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  if (sessionActive === null) {
    return (
      <div className="flex min-h-screen w-full items-center justify-center" style={{ background: "var(--background)" }}>
        <Spinner size={32} />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center p-4" style={{ background: "var(--background)" }}>
      {toast && <Toast type={toast.type} message={toast.message} onClose={() => setToast(null)} />}
      
      <div className="w-full max-w-md rounded-2xl border p-8 shadow-xl bg-card" style={{ borderColor: "var(--border)" }}>
        <div className="flex flex-col items-center text-center mb-8">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl mb-4" style={{ background: "oklch(0.12 0.02 260)" }}>
            <Sparkles className="h-6 w-6" style={{ color: "var(--brand)" }} strokeWidth={2} />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--foreground)]">
            Create New Password
          </h1>
          <p className="text-xs font-medium mt-2 text-muted-foreground max-w-xs">
            Set your new master security credentials for the Control Center.
          </p>
        </div>

        {sessionActive ? (
          <form onSubmit={handleResetPassword} className="space-y-4">
            <FormField label="New Password" required>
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

            <FormField label="Confirm New Password" required>
              <input
                type={showPassword ? "text" : "password"}
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="••••••••"
                className="cc-input text-sm"
                style={{ background: "var(--muted)" }}
              />
            </FormField>

            <button
              type="submit"
              disabled={submitting}
              className="cc-btn cc-btn-primary w-full !h-10 text-sm mt-6 font-bold animate-pulse-once"
              style={{ background: "oklch(0.12 0.02 260)", color: "#ffffff" }}
            >
              {submitting ? <Spinner size={16} /> : "Update Password"}
            </button>
          </form>
        ) : (
          <div className="text-center space-y-4 py-4">
            <div className="flex justify-center">
              <div className="p-3 bg-red-500/10 text-red-600 rounded-full border border-red-500/20">
                <AlertCircle className="h-6 w-6" />
              </div>
            </div>
            <p className="text-sm font-medium text-destructive">
              Invalid or Expired Link
            </p>
            <p className="text-xs text-muted-foreground px-4">
              The password recovery token is invalid or has expired. Please request a new recovery link.
            </p>
            <div className="pt-4">
              <Link
                to="/admin/forgot-password"
                className="cc-btn cc-btn-primary py-2 px-4 text-xs font-bold"
                style={{ background: "oklch(0.12 0.02 260)", color: "#ffffff" }}
              >
                Request New Link
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
