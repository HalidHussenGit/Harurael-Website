import { useState, useEffect } from "react";
import { createFileRoute } from "@tanstack/react-router";
import {
  FolderKanban, Pencil, Trash2, Plus, X, Loader2, Save,
  Search, ExternalLink, Sparkles, FolderOpen, Tag, Users
} from "lucide-react";
import { PageHeader } from "@/components/shared/PageHeader";
import { FormField, StatusBadge, Spinner, Toast } from "@/components/shared";
import { ImageUpload } from "@/components/shared/ImageUpload";
import { supabase } from "@/lib/supabase";
import { slugify } from "@/lib/utils";

export const Route = createFileRoute("/admin/portfolio")({
  component: PortfolioPage,
});

type ProjectRecord = {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  content: string | null;
  cover_image: string | null;
  gallery_images: string[] | null;
  video_url: string | null;
  technologies: string[] | null;
  client_name: string | null;
  project_url: string | null;
  category_id: string | null;
  is_featured: boolean;
  status: "published" | "draft" | "archived";
  created_at: string;
};

type CategoryRecord = {
  id: string;
  name: string;
  slug: string;
};

function PortfolioPage() {
  const [projects, setProjects] = useState<ProjectRecord[]>([]);
  const [categories, setCategories] = useState<CategoryRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");

  const [toast, setToast] = useState<{ type: "success" | "error"; message: string } | null>(null);

  // Modals
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<ProjectRecord | null>(null);
  const [formData, setFormData] = useState({
    title: "",
    slug: "",
    client_name: "",
    project_url: "",
    video_url: "",
    description: "",
    content: "",
    cover_image: "",
    technologiesStr: "",
    category_id: "",
    is_featured: false,
    status: "published" as "published" | "draft" | "archived",
  });
  const [saving, setSaving] = useState(false);

  // Category management modal
  const [isCatModalOpen, setIsCatModalOpen] = useState(false);
  const [newCatName, setNewCatName] = useState("");
  const [creatingCat, setCreatingCat] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    setLoading(true);
    try {
      const [projRes, catRes] = await Promise.all([
        supabase.from("portfolio_projects").select("*").order("created_at", { ascending: false }),
        supabase.from("portfolio_categories").select("*").order("name", { ascending: true })
      ]);

      if (projRes.error) throw projRes.error;
      if (catRes.error) throw catRes.error;

      setProjects(projRes.data || []);
      setCategories(catRes.data || []);
    } catch (err: any) {
      setToast({ type: "error", message: "Failed to fetch portfolio: " + err.message });
    } finally {
      setLoading(false);
    }
  }

  function handleOpenCreate() {
    setEditingProject(null);
    setFormData({
      title: "",
      slug: "",
      client_name: "",
      project_url: "",
      video_url: "",
      description: "",
      content: "",
      cover_image: "",
      technologiesStr: "",
      category_id: categories[0]?.id || "",
      is_featured: false,
      status: "published",
    });
    setIsModalOpen(true);
  }

  function handleOpenEdit(proj: ProjectRecord) {
    setEditingProject(proj);
    setFormData({
      title: proj.title,
      slug: proj.slug,
      client_name: proj.client_name || "",
      project_url: proj.project_url || "",
      video_url: proj.video_url || "",
      description: proj.description || "",
      content: proj.content || "",
      cover_image: proj.cover_image || "",
      technologiesStr: proj.technologies ? proj.technologies.join(", ") : "",
      category_id: proj.category_id || "",
      is_featured: proj.is_featured,
      status: proj.status,
    });
    setIsModalOpen(true);
  }

  async function handleDelete(id: string) {
    if (!confirm("Are you sure you want to delete this project permanently?")) return;
    try {
      const { error } = await supabase.from("portfolio_projects").delete().eq("id", id);
      if (error) throw error;
      setProjects(prev => prev.filter(p => p.id !== id));
      setToast({ type: "success", message: "Project deleted successfully!" });
    } catch (err: any) {
      setToast({ type: "error", message: "Failed to delete project: " + err.message });
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setToast(null);

    const slug = formData.slug.trim() || slugify(formData.title);
    const techArray = formData.technologiesStr
      ? formData.technologiesStr.split(",").map(t => t.trim()).filter(Boolean)
      : [];

    const payload = {
      title: formData.title,
      slug,
      client_name: formData.client_name || null,
      project_url: formData.project_url || null,
      video_url: formData.video_url || null,
      description: formData.description,
      content: formData.content,
      cover_image: formData.cover_image,
      technologies: techArray,
      category_id: formData.category_id || null,
      is_featured: formData.is_featured,
      status: formData.status,
      updated_at: new Date().toISOString(),
    };

    try {
      if (editingProject) {
        // Update
        const { data, error } = await supabase
          .from("portfolio_projects")
          .update(payload)
          .eq("id", editingProject.id)
          .select()
          .single();

        if (error) throw error;
        setProjects(prev => prev.map(p => p.id === data.id ? data : p));
        setToast({ type: "success", message: "Project updated successfully!" });
      } else {
        // Create
        const { data, error } = await supabase
          .from("portfolio_projects")
          .insert([payload])
          .select()
          .single();

        if (error) throw error;
        setProjects(prev => [data, ...prev]);
        setToast({ type: "success", message: "Project created successfully!" });
      }
      setIsModalOpen(false);
    } catch (err: any) {
      setToast({ type: "error", message: err.message || "Failed to save project." });
    } finally {
      setSaving(false);
    }
  }

  async function handleAddCategory(e: React.FormEvent) {
    e.preventDefault();
    if (!newCatName.trim()) return;
    setCreatingCat(true);
    try {
      const slug = slugify(newCatName);
      const { data, error } = await supabase
        .from("portfolio_categories")
        .insert([{ name: newCatName, slug }])
        .select()
        .single();

      if (error) throw error;
      setCategories(prev => [...prev, data]);
      setNewCatName("");
      setToast({ type: "success", message: "Category created!" });
    } catch (err: any) {
      setToast({ type: "error", message: "Failed to create category: " + err.message });
    } finally {
      setCreatingCat(false);
    }
  }

  async function handleDeleteCategory(id: string) {
    if (!confirm("Delete this category? Any linked projects will be unlinked.")) return;
    try {
      const { error } = await supabase.from("portfolio_categories").delete().eq("id", id);
      if (error) throw error;
      setCategories(prev => prev.filter(c => c.id !== id));
      setToast({ type: "success", message: "Category deleted!" });
    } catch (err: any) {
      setToast({ type: "error", message: err.message });
    }
  }

  const filtered = projects.filter((p) => {
    const matchesSearch = p.title.toLowerCase().includes(search.toLowerCase()) || 
                          (p.client_name && p.client_name.toLowerCase().includes(search.toLowerCase())) ||
                          (p.technologies && p.technologies.some(t => t.toLowerCase().includes(search.toLowerCase())));
    const matchesCategory = categoryFilter === "all" || p.category_id === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="flex flex-col gap-6 max-w-[1400px] mx-auto animate-fade-in">
      {toast && <Toast type={toast.type} message={toast.message} onClose={() => setToast(null)} />}

      <PageHeader
        title="Portfolio Projects"
        description="Configure client projects, case studies, technologies grid, URL links and visual layout."
        actions={
          <div className="flex gap-2">
            <button onClick={() => setIsCatModalOpen(true)} className="cc-btn cc-btn-outline !h-9 text-xs gap-1.5">
              <FolderOpen className="h-3.5 w-3.5" /> Project Categories
            </button>
            <button onClick={handleOpenCreate} className="cc-btn cc-btn-primary !h-9 text-xs gap-1.5">
              <Plus className="h-3.5 w-3.5" /> New Project
            </button>
          </div>
        }
      />

      {/* Filter and Search Bar */}
      <div className="cc-card !p-4 flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="relative flex-1 w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4" style={{ color: "var(--muted-foreground)" }} />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search projects, client names, technologies..."
            className="cc-input !h-9 pl-9"
          />
        </div>
        <div className="flex gap-2 w-full md:w-auto">
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="cc-select !h-9 text-xs w-full md:w-48"
          >
            <option value="all">All Categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Projects List Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {loading ? (
          <div className="col-span-full text-center py-20 text-xs text-muted-foreground">
            <div className="flex justify-center mb-2"><Spinner /></div>
            Loading portfolio data models…
          </div>
        ) : filtered.length === 0 ? (
          <div className="col-span-full text-center py-20 text-xs text-muted-foreground cc-card">
            No projects matched your criteria.
          </div>
        ) : (
          filtered.map((proj) => {
            const cat = categories.find(c => c.id === proj.category_id);
            return (
              <div key={proj.id} className="cc-card flex flex-col justify-between hover:border-[var(--brand)] transition-colors">
                <div>
                  <div className="h-40 w-full overflow-hidden rounded-lg border mb-4 relative" style={{ borderColor: "var(--border)" }}>
                    {proj.cover_image ? (
                      <img src={proj.cover_image} alt="" className="h-full w-full object-cover" />
                    ) : (
                      <div className="h-full w-full flex items-center justify-center bg-card">
                        <FolderKanban className="h-8 w-8 opacity-25" />
                      </div>
                    )}
                    <div className="absolute top-2.5 right-2.5">
                      <StatusBadge status={proj.status} />
                    </div>
                    {proj.is_featured && (
                      <div className="absolute top-2.5 left-2.5 flex items-center gap-1 text-[9px] font-bold text-amber-700 bg-amber-500/90 backdrop-blur-xs px-2 py-0.5 rounded-full">
                        <Sparkles className="h-2.5 w-2.5" /> FEATURED
                      </div>
                    )}
                  </div>

                  <div className="space-y-1.5 text-left">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-amber-600 bg-amber-500/5 px-2 py-0.5 rounded">
                      {cat?.name || "Uncategorized"}
                    </span>
                    <h3 className="text-sm font-bold truncate mt-1">{proj.title}</h3>
                    <p className="text-xs" style={{ color: "var(--muted-foreground)" }}>
                      Client: <span className="font-semibold text-foreground">{proj.client_name || "Internal"}</span>
                    </p>
                    <p className="text-xs font-mono text-muted-foreground mt-0.5">/portfolio/{proj.slug}</p>
                    
                    {proj.technologies && proj.technologies.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-3">
                        {proj.technologies.slice(0, 4).map((tech, i) => (
                          <span key={i} className="text-[9px] font-semibold bg-muted px-1.5 py-0.5 rounded text-muted-foreground border">
                            {tech}
                          </span>
                        ))}
                        {proj.technologies.length > 4 && (
                          <span className="text-[9px] text-muted-foreground self-center">+{proj.technologies.length - 4}</span>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between border-t pt-4 mt-5" style={{ borderColor: "var(--border)" }}>
                  {proj.project_url ? (
                    <a
                      href={proj.project_url}
                      target="_blank"
                      rel="noreferrer"
                      className="text-xs font-semibold hover:underline flex items-center gap-1"
                      style={{ color: "var(--brand)" }}
                    >
                      <ExternalLink className="h-3 w-3" /> Live URL
                    </a>
                  ) : (
                    <span className="text-[10px] text-muted-foreground">No External Link</span>
                  )}

                  <div className="flex gap-1.5">
                    <button
                      onClick={() => handleOpenEdit(proj)}
                      className="cc-btn cc-btn-outline cc-btn-icon !h-8 !w-8"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={() => handleDelete(proj.id)}
                      className="cc-btn cc-btn-danger cc-btn-icon !h-8 !w-8"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Create / Edit Project Modal */}
      {isModalOpen && (
        <div className="cc-overlay" onClick={() => setIsModalOpen(false)}>
          <div className="cc-modal cc-modal-lg" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between p-4 border-b" style={{ borderColor: "var(--border)" }}>
              <h2 className="text-sm font-bold uppercase tracking-wider">
                {editingProject ? "Edit Project Details" : "Publish New Portfolio Project"}
              </h2>
              <button onClick={() => setIsModalOpen(false)} className="p-1 hover:bg-[var(--border)] rounded text-muted-foreground">
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-5 space-y-4 max-h-[75vh] overflow-y-auto">
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField label="Project Title" required>
                  <input
                    required
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    placeholder="e.g. Enterprise ERP Automation Portal"
                    className="cc-input"
                  />
                </FormField>
                <FormField label="Custom URL Slug (optional)">
                  <input
                    value={formData.slug}
                    onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                    placeholder="e.g. erp-automation-portal"
                    className="cc-input"
                  />
                </FormField>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <FormField label="Client Name">
                  <input
                    value={formData.client_name}
                    onChange={(e) => setFormData({ ...formData, client_name: e.target.value })}
                    placeholder="e.g. Acme Corp"
                    className="cc-input"
                  />
                </FormField>
                <FormField label="External Live Project URL">
                  <input
                    value={formData.project_url}
                    onChange={(e) => setFormData({ ...formData, project_url: e.target.value })}
                    placeholder="https://example.com"
                    className="cc-input"
                  />
                </FormField>
                <FormField label="Demo Video Embed / Direct URL">
                  <input
                    value={formData.video_url}
                    onChange={(e) => setFormData({ ...formData, video_url: e.target.value })}
                    placeholder="https://youtube.com/embed/..."
                    className="cc-input"
                  />
                </FormField>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField label="Category">
                  <select
                    value={formData.category_id}
                    onChange={(e) => setFormData({ ...formData, category_id: e.target.value })}
                    className="cc-select"
                  >
                    <option value="">Choose category…</option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </FormField>
                
                <FormField label="Technologies (comma separated)">
                  <input
                    value={formData.technologiesStr}
                    onChange={(e) => setFormData({ ...formData, technologiesStr: e.target.value })}
                    placeholder="React, Supabase, TypeScript, Node.js"
                    className="cc-input"
                  />
                </FormField>
              </div>

              <ImageUpload
                label="Cover Image Art / Banner"
                value={formData.cover_image}
                onChange={(url) => setFormData({ ...formData, cover_image: url })}
              />

              <FormField label="Short Overview Description">
                <textarea
                  rows={2}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Summarized brief describing the project context..."
                  className="cc-textarea"
                />
              </FormField>

              <FormField label="Detailed Case Study / Content">
                <textarea
                  rows={5}
                  value={formData.content}
                  onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                  placeholder="Detailed breakdown explaining challenges, solution and tech details..."
                  className="cc-textarea"
                />
              </FormField>

              <div className="flex items-center justify-between border-t pt-4" style={{ borderColor: "var(--border)" }}>
                <div className="flex gap-4">
                  <FormField label="Featured Project Option">
                    <label className="flex items-center gap-2 cursor-pointer mt-1">
                      <input
                        type="checkbox"
                        checked={formData.is_featured}
                        onChange={(e) => setFormData({ ...formData, is_featured: e.target.checked })}
                        className="cc-checkbox"
                      />
                      <span className="text-xs">Feature in Home page slider</span>
                    </label>
                  </FormField>

                  <FormField label="Status">
                    <select
                      value={formData.status}
                      onChange={(e: any) => setFormData({ ...formData, status: e.target.value })}
                      className="cc-select !h-8 text-xs mt-1"
                    >
                      <option value="published">Published</option>
                      <option value="draft">Draft</option>
                      <option value="archived">Archived</option>
                    </select>
                  </FormField>
                </div>

                <div className="flex gap-2 self-end">
                  <button type="button" onClick={() => setIsModalOpen(false)} className="cc-btn cc-btn-outline">
                    Cancel
                  </button>
                  <button type="submit" disabled={saving} className="cc-btn cc-btn-primary">
                    {saving ? <Spinner size={14} /> : <><Save className="h-4 w-4" /> Save Project</>}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Category Modal */}
      {isCatModalOpen && (
        <div className="cc-overlay" onClick={() => setIsCatModalOpen(false)}>
          <div className="cc-modal" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between p-4 border-b" style={{ borderColor: "var(--border)" }}>
              <h2 className="text-sm font-bold uppercase tracking-wider">Project Categories</h2>
              <button onClick={() => setIsCatModalOpen(false)} className="p-1 hover:bg-[var(--border)] rounded text-muted-foreground">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="p-4 space-y-4">
              <form onSubmit={handleAddCategory} className="flex gap-2">
                <input
                  required
                  value={newCatName}
                  onChange={(e) => setNewCatName(e.target.value)}
                  placeholder="New category name..."
                  className="cc-input"
                />
                <button type="submit" disabled={creatingCat} className="cc-btn cc-btn-primary">
                  {creatingCat ? <Spinner size={14} /> : <Plus className="h-4 w-4" />}
                </button>
              </form>

              <div className="space-y-1.5 max-h-60 overflow-y-auto">
                {categories.length === 0 ? (
                  <p className="text-xs text-center py-4" style={{ color: "var(--muted-foreground)" }}>No categories configured.</p>
                ) : (
                  categories.map((c) => (
                    <div key={c.id} className="flex items-center justify-between p-2 border rounded bg-card" style={{ borderColor: "var(--border)" }}>
                      <span className="text-xs font-semibold">{c.name}</span>
                      <button
                        onClick={() => handleDeleteCategory(c.id)}
                        className="p-1 text-red-500 hover:bg-red-500/10 rounded"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
