import { useState, useEffect } from "react";
import { createFileRoute } from "@tanstack/react-router";
import {
  Save, Loader2, Sparkles, Building2, Palette, Mail, Database,
  Settings, UserCheck, BellRing, ShieldCheck, RefreshCw, Upload,
  SlidersHorizontal, CheckCircle2
} from "lucide-react";
import { PageHeader } from "@/components/shared/PageHeader";
import { FormField, Switch, Spinner, Toast } from "@/components/shared";
import { ImageUpload } from "@/components/shared/ImageUpload";
import { supabase } from "@/lib/supabase";

export const Route = createFileRoute("/admin/settings")({
  component: SettingsPage,
});

type SettingsData = {
  id?: string;
  company_name: string;
  logo_url: string;
  favicon_url: string;
  contact_email: string;
  contact_phone: string;
  address: string;
  social_links: Record<string, string>;
};

const defaultSettings: SettingsData = {
  company_name: "HARURAEL DIGITAL TECHNOLOGIES",
  logo_url: "",
  favicon_url: "",
  contact_email: "info@harurael.com",
  contact_phone: "+251 900 123 456",
  address: "Bole Medhanealem, Addis Ababa, Ethiopia",
  social_links: {
    facebook: "https://facebook.com/harurael",
    linkedin: "https://linkedin.com/company/harurael",
    instagram: "https://instagram.com/harurael",
    twitter: "https://x.com/harurael",
    github: "https://github.com/harurael",
  },
};

function SettingsPage() {
  const [data, setData] = useState<SettingsData>(defaultSettings);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState<"general" | "social" | "system">("general");

  const [toast, setToast] = useState<{ type: "success" | "error"; message: string } | null>(null);

  // System parameters
  const [maintenanceMode, setMaintenanceMode] = useState(false);
  const [togglingMaintenance, setTogglingMaintenance] = useState(false);

  useEffect(() => {
    loadSettings();
  }, []);

  async function loadSettings() {
    setLoading(true);
    try {
      const { data: rows, error } = await supabase
        .from("website_settings")
        .select("*")
        .limit(1);

      if (error) throw error;

      if (rows && rows.length > 0) {
        const row = rows[0];
        setData({
          id: row.id,
          company_name: row.company_name || defaultSettings.company_name,
          logo_url: row.logo_url || "",
          favicon_url: row.favicon_url || "",
          contact_email: row.contact_email || defaultSettings.contact_email,
          contact_phone: row.contact_phone || defaultSettings.contact_phone,
          address: row.address || defaultSettings.address,
          social_links: {
            ...defaultSettings.social_links,
            ...(row.social_links || {}),
          },
        });
        setMaintenanceMode(row.maintenance_mode ?? false);
      }
    } catch (err: any) {
      console.error(err);
      setToast({ type: "error", message: "Failed to load settings: " + err.message });
    } finally {
      setLoading(false);
    }
  }

  async function handleSave() {
    setSaving(true);
    setToast(null);

    const payload = {
      company_name: data.company_name,
      logo_url: data.logo_url,
      favicon_url: data.favicon_url,
      contact_email: data.contact_email,
      contact_phone: data.contact_phone,
      address: data.address,
      social_links: data.social_links,
      updated_at: new Date().toISOString(),
    };

    try {
      let error;
      if (data.id) {
        ({ error } = await supabase
          .from("website_settings")
          .update(payload)
          .eq("id", data.id));
      } else {
        const res = await supabase
          .from("website_settings")
          .insert([payload])
          .select()
          .single();
        error = res.error;
        if (!error && res.data) {
          setData(prev => ({ ...prev, id: res.data.id }));
        }
      }

      if (error) throw error;
      setToast({ type: "success", message: "Global platform settings updated successfully!" });
    } catch (err: any) {
      setToast({ type: "error", message: err.message || "Failed to update configuration settings." });
    } finally {
      setSaving(false);
    }
  }

  async function handleMaintenanceToggle(next: boolean) {
    setTogglingMaintenance(true);
    try {
      const { error } = await supabase
        .from("website_settings")
        .update({ maintenance_mode: next, updated_at: new Date().toISOString() })
        .eq("id", data.id!);
      if (error) throw error;
      setMaintenanceMode(next);
      setToast({ type: "success", message: `Maintenance mode ${next ? "enabled" : "disabled"}.` });
    } catch (err: any) {
      setToast({ type: "error", message: "Failed to update maintenance mode: " + err.message });
    } finally {
      setTogglingMaintenance(false);
    }
  }

  function setSocial(key: string, val: string) {
    setData((prev) => ({
      ...prev,
      social_links: { ...prev.social_links, [key]: val },
    }));
  }

  return (
    <div className="flex flex-col gap-6 max-w-[1000px] mx-auto animate-fade-in">
      {toast && <Toast type={toast.type} message={toast.message} onClose={() => setToast(null)} />}

      <PageHeader
        title="Operational Settings"
        description="Configure system variables, corporate coordinates, logo assets, theme profiles, and database links."
        actions={
          <button onClick={handleSave} disabled={saving} className="cc-btn cc-btn-primary gap-1.5 font-bold">
            {saving ? <Spinner size={14} /> : <><Save className="h-4 w-4" /> Save Configuration</>}
          </button>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        
        {/* Navigation tabs column */}
        <div className="flex flex-col gap-1 select-none">
          {[
            { key: "general", label: "General Coordinates", icon: Building2 },
            { key: "social", label: "Social Media links", icon: SlidersHorizontal },
            { key: "system", label: "Security & Operations", icon: Database },
          ].map(tab => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key as any)}
              className={`flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-xs font-semibold border text-left cursor-pointer transition-colors ${
                activeTab === tab.key 
                  ? "border-[var(--brand)] bg-[var(--accent)] font-bold text-foreground" 
                  : "border-transparent hover:bg-[var(--accent)] text-muted-foreground hover:text-foreground"
              }`}
            >
              <tab.icon className="h-4 w-4 shrink-0" />
              {tab.label}
            </button>
          ))}
        </div>

        {/* Configurations workspace column */}
        <div className="md:col-span-3 cc-card flex flex-col gap-5">
          {loading ? (
            <div className="flex justify-center py-20"><Spinner /></div>
          ) : activeTab === "general" ? (
            /* GENERAL DETAILS TAB */
            <div className="space-y-4 text-left">
              <h3 className="text-sm font-bold uppercase tracking-wider border-b pb-2 mb-4" style={{ borderColor: "var(--border)" }}>
                General corporate settings
              </h3>

              <FormField label="Company Name" required>
                <input
                  required
                  value={data.company_name}
                  onChange={(e) => setData({ ...data, company_name: e.target.value })}
                  placeholder="HARURAEL"
                  className="cc-input text-xs"
                />
              </FormField>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <ImageUpload
                  label="Logo Graphic Asset"
                  value={data.logo_url}
                  onChange={(url) => setData({ ...data, logo_url: url })}
                />
                <ImageUpload
                  label="Favicon ICO Asset"
                  value={data.favicon_url}
                  onChange={(url) => setData({ ...data, favicon_url: url })}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3">
                <FormField label="Company Contact Email" required>
                  <input
                    type="email"
                    required
                    value={data.contact_email}
                    onChange={(e) => setData({ ...data, contact_email: e.target.value })}
                    placeholder="info@harurael.com"
                    className="cc-input text-xs"
                  />
                </FormField>
                <FormField label="Company Contact Phone" required>
                  <input
                    required
                    value={data.contact_phone}
                    onChange={(e) => setData({ ...data, contact_phone: e.target.value })}
                    placeholder="+251 900 123 456"
                    className="cc-input text-xs"
                  />
                </FormField>
              </div>

              <FormField label="Office Address">
                <input
                  value={data.address}
                  onChange={(e) => setData({ ...data, address: e.target.value })}
                  placeholder="Bole, Addis Ababa, Ethiopia"
                  className="cc-input text-xs"
                />
              </FormField>
            </div>
          ) : activeTab === "social" ? (
            /* SOCIAL LINKS TAB */
            <div className="space-y-4 text-left">
              <h3 className="text-sm font-bold uppercase tracking-wider border-b pb-2 mb-4" style={{ borderColor: "var(--border)" }}>
                Social network mappings
              </h3>

              {Object.keys(data.social_links).map((key) => (
                <FormField key={key} label={`${key.charAt(0).toUpperCase() + key.slice(1)} URL`}>
                  <input
                    value={data.social_links[key] || ""}
                    onChange={(e) => setSocial(key, e.target.value)}
                    placeholder={`https://${key}.com/harurael`}
                    className="cc-input text-xs"
                  />
                </FormField>
              ))}
            </div>
          ) : (
            /* SYSTEM & BACKUP OPERATION TAB */
            <div className="space-y-4 text-left">
              <h3 className="text-sm font-bold uppercase tracking-wider border-b pb-2 mb-4" style={{ borderColor: "var(--border)" }}>
                System operational configuration
              </h3>

              <div className="p-4 rounded-xl border space-y-4" style={{ borderColor: "var(--border)", background: "var(--background)" }}>
                {/* Wired to website_settings.maintenance_mode */}
                <div className="flex items-center justify-between gap-3">
                  <Switch
                    label="Maintenance Mode (Hides public pages behind alert landing)"
                    checked={maintenanceMode}
                    onChange={handleMaintenanceToggle}
                  />
                  {togglingMaintenance && <Spinner size={14} />}
                </div>

                {/* Requires Supabase Auth MFA — not wired yet */}
                <div
                  title="2FA requires Supabase Auth MFA configuration — not available via client SDK alone. Enable via Supabase Dashboard → Auth → MFA."
                  className="opacity-50 cursor-not-allowed select-none"
                >
                  <Switch
                    label="Enforce Two-Factor Authentication (2FA) — requires server MFA setup"
                    checked={false}
                    onChange={() => {}}
                  />
                </div>

                {/* Requires server-side cron — not wired yet */}
                <div
                  title="Automatic backups require a server-side cron job (e.g. pg_dump via Edge Function). Not configurable from the client."
                  className="opacity-50 cursor-not-allowed select-none"
                >
                  <Switch
                    label="Automatic Database Backup — requires server-side cron setup"
                    checked={false}
                    onChange={() => {}}
                  />
                </div>
              </div>

              <div className="pt-3">
                <h4 className="text-xs font-bold uppercase tracking-wider mb-1 text-amber-600">Manual database actions</h4>
                <p className="text-[10px] mb-3" style={{ color: "var(--muted-foreground)" }}>
                  Backup and restore require a server-side Supabase Edge Function or pg_dump integration.
                  These buttons are disabled until that server function is deployed.
                </p>
                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled
                    title="Deploy a Supabase Edge Function that calls pg_dump to enable this."
                    className="cc-btn cc-btn-outline text-xs gap-1.5 opacity-40 cursor-not-allowed"
                  >
                    <RefreshCw className="h-3.5 w-3.5" /> Force Backup Dump
                  </button>
                  <button
                    type="button"
                    disabled
                    title="Deploy a Supabase Edge Function with restore capability to enable this."
                    className="cc-btn cc-btn-danger text-xs gap-1.5 opacity-40 cursor-not-allowed"
                  >
                    Restore Previous Snapshot
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
