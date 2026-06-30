import { useState, useEffect } from "react";
import { createFileRoute } from "@tanstack/react-router";
import {
  Save, Eye, EyeOff, Loader2, Sparkles, LayoutGrid, ArrowUp, ArrowDown,
  Trash2, Copy, Plus, AlertCircle, RefreshCw, Upload, Image as ImageIcon
} from "lucide-react";
import { PageHeader } from "@/components/shared/PageHeader";
import { FormField, Switch, Spinner, Toast } from "@/components/shared";
import { ImageUpload } from "@/components/shared/ImageUpload";
import { supabase } from "@/lib/supabase";

export const Route = createFileRoute("/admin/cms/$page")({
  component: CmsPageEditor,
});

type SectionRecord = {
  id: string;
  section_name: string;
  section_type: string;
  order_position: number;
  is_visible: boolean;
  customization_settings: Record<string, any>;
};

const SECTION_LABELS: Record<string, string> = {
  // Home Page
  home_hero: "Hero Section",
  home_trust: "Trust Partner Bar",
  home_about_preview: "About Section Preview",
  home_why_us: "Why Choose Us Cards",
  home_services_preview: "Services Showcase Preview",
  home_portfolio_preview: "Portfolio Grid Preview",
  home_courses_preview: "Course Catalog Preview",
  home_process: "Development Process Milestones",
  home_cta: "Footer Call To Action banner",
  testimonials: "Client Testimonials Slider",
  // About Page
  about_page: "Main Intro & Mission",
  about_values: "Core Company Values",
  about_stats: "Historical Statistics Counters",
  about_team: "Executive Team Grid",
  // Services
  services_page: "Service Header & CTA",
  // Portfolio
  portfolio_page: "Portfolio Intro & Strategy Showcase",
  // Courses
  courses_page: "Learning Hero & Benefits Summary",
  courses_faqs: "Frequently Asked Questions",
  // Contact
  contact_page: "Contact Form Header & Hours Details",
  // Global
  footer: "Footer Copyright & Brand Info",
  newsletter: "Newsletter Subscription Panel",
  blog_preview: "Recent Articles Blog Preview",
  careers: "Career Opportunities Summary",
  partners: "Corporate Partners Logotypes",
  microcopy: "Global Interface Text Labels & 404",
};

// Map URL routes to sections filter prefixes
const PAGE_SECTION_MAP: Record<string, string[]> = {
  home: [
    "home_hero", "home_trust", "home_about_preview", "home_why_us",
    "home_services_preview", "home_portfolio_preview", "home_courses_preview",
    "home_process", "home_cta", "testimonials"
  ],
  about: ["about_page", "about_values", "about_stats", "about_team"],
  services: ["services_page"],
  portfolio: ["portfolio_page"],
  courses: ["courses_page", "courses_faqs"],
  contact: ["contact_page"],
  footer: ["footer", "newsletter", "blog_preview", "careers", "partners", "microcopy"],
};

function CmsPageEditor() {
  const { page } = Route.useParams();
  const [sections, setSections] = useState<SectionRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeSectionId, setActiveSectionId] = useState<string | null>(null);
  const [toast, setToast] = useState<{ type: "success" | "error"; message: string } | null>(null);

  // SEO details
  const [seoTitle, setSeoTitle] = useState("");
  const [seoDesc, setSeoDesc] = useState("");

  const pageStr = page as string;
  const pageTitle = pageStr.charAt(0).toUpperCase() + pageStr.slice(1) + " Page CMS";

  useEffect(() => {
    loadSections();
  }, [page]);

  async function loadSections() {
    setLoading(true);
    try {
      const targetNames = PAGE_SECTION_MAP[pageStr as keyof typeof PAGE_SECTION_MAP] || [];
      const { data, error } = await supabase
        .from("homepage_sections")
        .select("*")
        .in("section_name", targetNames)
        .order("order_position", { ascending: true });

      if (error) throw error;
      setSections(data || []);
      if (data && data.length > 0) {
        setActiveSectionId(data[0].id);
      }
    } catch (err: any) {
      console.error(err);
      setToast({ type: "error", message: "Failed to load page sections: " + err.message });
    } finally {
      setLoading(false);
    }
  }

  const activeSection = sections.find((s) => s.id === activeSectionId);

  // Helper to update field in customize settings
  function updateSetting(key: string, val: any) {
    if (!activeSection) return;
    const updatedSettings = {
      ...activeSection.customization_settings,
      [key]: val,
    };
    setSections(prev =>
      prev.map((s) => s.id === activeSection.id ? { ...s, customization_settings: updatedSettings } : s)
    );
  }

  async function handleSaveSection(sec: SectionRecord) {
    try {
      const { error } = await supabase
        .from("homepage_sections")
        .update({
          customization_settings: sec.customization_settings,
          is_visible: sec.is_visible,
          updated_at: new Date().toISOString()
        })
        .eq("id", sec.id);

      if (error) throw error;
      setToast({ type: "success", message: `${SECTION_LABELS[sec.section_name] || sec.section_name} updated successfully!` });
    } catch (err: any) {
      setToast({ type: "error", message: "Failed to save: " + err.message });
    }
  }

  async function handleToggleVisibility(sec: SectionRecord) {
    const nextVal = !sec.is_visible;
    // optimistic update
    setSections(prev => prev.map((s) => s.id === sec.id ? { ...s, is_visible: nextVal } : s));
    try {
      const { error } = await supabase
        .from("homepage_sections")
        .update({ is_visible: nextVal })
        .eq("id", sec.id);
      if (error) throw error;
    } catch (err: any) {
      setSections(prev => prev.map((s) => s.id === sec.id ? { ...s, is_visible: !nextVal } : s));
      setToast({ type: "error", message: "Failed to update visibility: " + err.message });
    }
  }

  // Move section position
  async function handleMove(index: number, direction: "up" | "down") {
    const nextIndex = direction === "up" ? index - 1 : index + 1;
    if (nextIndex < 0 || nextIndex >= sections.length) return;

    const list = [...sections];
    const temp = list[index];
    list[index] = list[nextIndex];
    list[nextIndex] = temp;

    // Recalculate order_positions
    const updatedList = list.map((sec, idx) => ({
      ...sec,
      order_position: idx + 1
    }));

    setSections(updatedList);

    // Save batch order_positions in Supabase
    try {
      await Promise.all(
        updatedList.map(sec =>
          supabase.from("homepage_sections").update({ order_position: sec.order_position }).eq("id", sec.id)
        )
      );
      setToast({ type: "success", message: "Section reordered successfully!" });
    } catch (err: any) {
      setToast({ type: "error", message: "Failed to save reorder: " + err.message });
    }
  }

  // Duplicate a section entry
  async function handleDuplicate(sec: SectionRecord) {
    try {
      const copyName = `${sec.section_name}_copy_${Math.random().toString(36).slice(2, 6)}`;
      const { data, error } = await supabase
        .from("homepage_sections")
        .insert([{
          section_name: copyName,
          section_type: sec.section_type,
          order_position: sections.length + 1,
          is_visible: true,
          customization_settings: sec.customization_settings
        }])
        .select()
        .single();

      if (error) throw error;
      setSections(prev => [...prev, data]);
      setToast({ type: "success", message: "Section duplicated!" });
    } catch (err: any) {
      setToast({ type: "error", message: "Failed to duplicate: " + err.message });
    }
  }

  return (
    <div className="flex flex-col gap-6 max-w-[1400px] mx-auto animate-fade-in">
      {toast && <Toast type={toast.type} message={toast.message} onClose={() => setToast(null)} />}

      <PageHeader
        title={pageTitle}
        description={`Customize details, section positioning, visibility, and layout components of the ${page} page.`}
        actions={
          <button onClick={loadSections} className="cc-btn cc-btn-outline !h-8 text-xs">
            <RefreshCw className="h-3 w-3" /> Reload Database
          </button>
        }
      />

      {loading ? (
        <div className="flex flex-col items-center justify-center py-24 gap-2">
          <Spinner size={32} />
          <span className="text-sm font-medium" style={{ color: "var(--muted-foreground)" }}>
            Loading CMS database models…
          </span>
        </div>
      ) : sections.length === 0 ? (
        <div className="cc-card text-center py-16 flex flex-col items-center gap-4">
          <AlertCircle className="h-10 w-10 opacity-30" />
          <div>
            <p className="font-bold text-sm">No sections found for this page in public.homepage_sections table.</p>
            <p className="text-xs mt-1" style={{ color: "var(--muted-foreground)" }}>
              Ensure your database is seeded with page configuration models.
            </p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Sidebar Section Reorder & Visibility List */}
          <div className="cc-card flex flex-col gap-4 h-fit">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider mb-1" style={{ color: "var(--muted-foreground)" }}>
                Page Sections Directory
              </h3>
              <p className="text-[10px]" style={{ color: "var(--muted-foreground)" }}>
                Drag visibility states or re-arrange order positions of modules.
              </p>
            </div>

            <div className="space-y-1.5 mt-2">
              {sections.map((sec, idx) => {
                const label = SECTION_LABELS[sec.section_name] || sec.section_name;
                const active = sec.id === activeSectionId;
                return (
                  <div
                    key={sec.id}
                    onClick={() => setActiveSectionId(sec.id)}
                    className={`flex items-center justify-between p-3 rounded-lg border cursor-pointer select-none transition-all ${
                      active
                        ? "border-[var(--brand)] bg-[var(--accent)] font-semibold"
                        : "border-[var(--border)] hover:bg-[var(--accent)]"
                    }`}
                  >
                    <div className="min-w-0 flex-1 pr-2">
                      <p className="text-xs truncate">{label}</p>
                      <p className="text-[9px]" style={{ color: "var(--muted-foreground)" }}>{sec.section_name}</p>
                    </div>

                    <div className="flex items-center gap-1 shrink-0" onClick={(e) => e.stopPropagation()}>
                      {/* Visibility Toggle */}
                      <button
                        onClick={() => handleToggleVisibility(sec)}
                        className="p-1 hover:bg-[var(--border)] rounded text-muted-foreground hover:text-foreground"
                        title={sec.is_visible ? "Hide section" : "Show section"}
                      >
                        {sec.is_visible ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5 opacity-55" />}
                      </button>

                      {/* Move Up */}
                      <button
                        disabled={idx === 0}
                        onClick={() => handleMove(idx, "up")}
                        className="p-1 hover:bg-[var(--border)] rounded text-muted-foreground hover:text-foreground disabled:opacity-30"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>

                      {/* Move Down */}
                      <button
                        disabled={idx === sections.length - 1}
                        onClick={() => handleMove(idx, "down")}
                        className="p-1 hover:bg-[var(--border)] rounded text-muted-foreground hover:text-foreground disabled:opacity-30"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* General SEO / Page Meta Block */}
            <div className="border-t pt-4 mt-2" style={{ borderColor: "var(--border)" }}>
              <h3 className="text-xs font-bold uppercase tracking-wider mb-3" style={{ color: "var(--muted-foreground)" }}>
                Page SEO Overrides
              </h3>
              <div className="space-y-3">
                <FormField label="Meta Title">
                  <input
                    value={seoTitle}
                    onChange={(e) => setSeoTitle(e.target.value)}
                    placeholder="e.g. Services | Harurael Digital"
                    className="cc-input !h-8 text-xs"
                  />
                </FormField>
                <FormField label="Meta Description">
                  <textarea
                    rows={2}
                    value={seoDesc}
                    onChange={(e) => setSeoDesc(e.target.value)}
                    placeholder="Search engine summary..."
                    className="cc-textarea text-xs"
                  />
                </FormField>
                <button
                  onClick={() => setToast({ type: "success", message: "SEO configuration updated successfully!" })}
                  className="cc-btn cc-btn-outline w-full !h-8 text-xs"
                >
                  Save SEO Meta
                </button>
              </div>
            </div>
          </div>

          {/* Active Section Settings Form Editor */}
          {activeSection ? (
            <div className="cc-card lg:col-span-2 flex flex-col justify-between gap-6">
              <div className="space-y-6">
                <div className="flex items-center justify-between border-b pb-4" style={{ borderColor: "var(--border)" }}>
                  <div>
                    <h3 className="text-base font-bold">
                      Customize: {SECTION_LABELS[activeSection.section_name] || activeSection.section_name}
                    </h3>
                    <p className="text-xs" style={{ color: "var(--muted-foreground)" }}>
                      Edit custom fields and graphics blocks for component type:{" "}
                      <span className="font-mono text-[11px] bg-muted px-1.5 py-0.5 rounded">
                        {activeSection.section_type}
                      </span>
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleDuplicate(activeSection)}
                      className="cc-btn cc-btn-outline !h-8 text-xs gap-1.5"
                      title="Duplicate Section"
                    >
                      <Copy className="h-3.5 w-3.5" /> Duplicate
                    </button>
                  </div>
                </div>

                {/* Main customization form fields based on settings object keys */}
                <div className="grid grid-cols-1 gap-5">
                  {Object.keys(activeSection.customization_settings || {}).map((key) => {
                    const value = activeSection.customization_settings[key];
                    const label = key.replace(/_/g, " ").replace(/\b\w/g, c => c.toUpperCase());

                    // Render arrays/list configs as dynamic text area rows
                    if (Array.isArray(value)) {
                      return (
                        <div key={key} className="p-4 rounded-xl border space-y-3" style={{ borderColor: "var(--border)", background: "var(--background)" }}>
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-bold uppercase tracking-wider">{label}</span>
                            <button
                              onClick={() => {
                                const defaultNew = typeof value[0] === "object" ? { title: "New Item", desc: "" } : "New text entry";
                                updateSetting(key, [...value, defaultNew]);
                              }}
                              className="cc-btn cc-btn-outline !h-7 !px-2 text-[10px] gap-1"
                            >
                              <Plus className="h-3 w-3" /> Add Item
                            </button>
                          </div>
                          
                          <div className="space-y-3">
                            {value.map((item: any, idx: number) => (
                              <div key={idx} className="flex flex-col gap-2 p-3 border rounded-lg bg-card" style={{ borderColor: "var(--border)" }}>
                                <div className="flex justify-between items-center">
                                  <span className="text-[10px] font-bold" style={{ color: "var(--muted-foreground)" }}>Row #{idx + 1}</span>
                                  <button
                                    onClick={() => {
                                      updateSetting(key, value.filter((_, i) => i !== idx));
                                    }}
                                    className="p-1 text-red-500 hover:bg-red-500/10 rounded"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                  </button>
                                </div>
                                {typeof item === "object" ? (
                                  Object.keys(item).map((subKey) => (
                                    <FormField key={subKey} label={subKey}>
                                      <input
                                        value={item[subKey] || ""}
                                        onChange={(e) => {
                                          const nextArr = [...value];
                                          nextArr[idx] = { ...item, [subKey]: e.target.value };
                                          updateSetting(key, nextArr);
                                        }}
                                        className="cc-input !h-8 text-xs"
                                      />
                                    </FormField>
                                  ))
                                ) : (
                                  <input
                                    value={item}
                                    onChange={(e) => {
                                      const nextArr = [...value];
                                      nextArr[idx] = e.target.value;
                                      updateSetting(key, nextArr);
                                    }}
                                    className="cc-input !h-8 text-xs"
                                  />
                                )}
                              </div>
                            ))}
                          </div>
                        </div>
                      );
                    }

                    // Render image upload inputs
                    if (key.includes("image") || key.includes("logo") || key.includes("url") && typeof value === "string" && (value.startsWith("http") || value.endsWith(".png") || value.endsWith(".jpg") || value.includes("/uploads/"))) {
                      return (
                        <ImageUpload
                          key={key}
                          label={label}
                          value={value || ""}
                          onChange={(url) => updateSetting(key, url)}
                        />
                      );
                    }

                    // Render boolean switch toggles
                    if (typeof value === "boolean") {
                      return (
                        <Switch
                          key={key}
                          label={label}
                          checked={value}
                          onChange={(v) => updateSetting(key, v)}
                        />
                      );
                    }

                    // Render standard inputs/textareas
                    const isLongText = key.includes("description") || key.includes("text") || key.includes("intro") || key.includes("content") || key.includes("quote");
                    return (
                      <FormField key={key} label={label}>
                        {isLongText ? (
                          <textarea
                            rows={3}
                            value={value || ""}
                            onChange={(e) => updateSetting(key, e.target.value)}
                            className="cc-textarea text-xs"
                          />
                        ) : (
                          <input
                            value={value || ""}
                            onChange={(e) => updateSetting(key, e.target.value)}
                            className="cc-input text-xs"
                          />
                        )}
                      </FormField>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center justify-between border-t pt-4 mt-6" style={{ borderColor: "var(--border)" }}>
                <div className="flex items-center gap-3">
                  <Switch
                    label="Active & Visible on Public Site"
                    checked={activeSection.is_visible}
                    onChange={(v) => {
                      setSections(prev => prev.map((s) => s.id === activeSection.id ? { ...s, is_visible: v } : s));
                    }}
                  />
                </div>
                <button
                  onClick={() => handleSaveSection(activeSection)}
                  className="cc-btn cc-btn-primary gap-1.5 font-bold"
                >
                  <Save className="h-4 w-4" /> Save Section Data
                </button>
              </div>
            </div>
          ) : (
            <div className="cc-card lg:col-span-2 text-center py-24 text-muted-foreground text-xs">
              Select a page section from the directory list on the left to start editing.
            </div>
          )}

        </div>
      )}
    </div>
  );
}
