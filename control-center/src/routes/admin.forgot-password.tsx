import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { supabase } from "@/lib/supabase";
import { FormField, Spinner, Toast } from "@/components/shared";
import { Sparkles, ArrowLeft, Mail } from "lucide-react";

export const Route = createFileRoute("/admin/forgot-password")({
  component: ForgotPasswordPage,
});

function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState<{ type: "success" | "error"; message: string } | null>(null);

  async function handleResetRequest(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setToast(null);

    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/admin/reset-password`,
      });

      if (error) throw error;

      setToast({
        type: "success",
        message: "Password reset link sent! Please check your email inbox.",
      });
      setEmail("");
    } catch (err: any) {
      setToast({
        type: "error",
        message: err.message || "Failed to send password reset link.",
      });
    } finally {
      setSubmitting(false);
    }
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
            Reset Password
          </h1>
          <p className="text-xs font-medium mt-2 text-muted-foreground max-w-xs">
            Enter your email below and we'll send you a link to reset your control center access credentials.
          </p>
        </div>

        <form onSubmit={handleResetRequest} className="space-y-4">
          <FormField label="Email Address" required>
            <div className="relative">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@harurael.com"
                className="cc-input text-sm pl-10"
                style={{ background: "var(--muted)" }}
              />
              <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            </div>
          </FormField>

          <button
            type="submit"
            disabled={submitting}
            className="cc-btn cc-btn-primary w-full !h-10 text-sm mt-4 font-bold"
            style={{ background: "oklch(0.12 0.02 260)", color: "#ffffff" }}
          >
            {submitting ? <Spinner size={16} /> : "Send Reset Link"}
          </button>
        </form>

        <div className="mt-6 text-center">
          <Link
            to="/admin/login"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-600 hover:text-amber-700 dark:text-amber-400 dark:hover:text-amber-300"
          >
            <ArrowLeft className="h-3 w-3" />
            Back to login
          </Link>
        </div>
      </div>
    </div>
  );
}
