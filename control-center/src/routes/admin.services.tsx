import { useState, useEffect } from "react";
import { createFileRoute } from "@tanstack/react-router";
import {
  Briefcase, Pencil, Trash2, Plus, X, Loader2, Save,
  Search, Eye, ShieldCheck, Sparkles, FolderOpen
} from "lucide-react";
import { PageHeader } from "@/components/shared/PageHeader";
import { FormField, StatusBadge, Spinner, Toast } from "@/components/shared";
import { ImageUpload } from "@/components/shared/ImageUpload";
import { supabase } from "@/lib/supabase";
import { slugify } from "@/lib/utils";

export const Route = createFileRoute("/admin/services")({
  component: ServicesPage,
});

type ServiceRecord = {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  content: string | null;
  image_url: string | null;
  icon_name: string | null;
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

function ServicesPage() {
  const [services, setServices] = useState<ServiceRecord[]>([]);
  const [categories, setCategories] = useState<CategoryRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");

  const [toast, setToast] = useState<{ type: "success" | "error"; message: string } | null>(null);

  // Modals state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingService, setEditingService] = useState<ServiceRecord | null>(null);
  const [formData, setFormData] = useState({
    title: "",
    slug: "",
    description: "",
    content: "",
    image_url: "",
    icon_name: "Briefcase",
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
      const [srvRes, catRes] = await Promise.all([
        supabase.from("services").select("*").order("created_at", { ascending: false }),
        supabase.from("service_categories").select("*").order("name", { ascending: true })
      ]);

      if (srvRes.error) throw srvRes.error;
      if (catRes.error) throw catRes.error;

      setServices(srvRes.data || []);
      setCategories(catRes.data || []);
    } catch (err: any) {
      setToast({ type: "error", message: "Failed to fetch services: " + err.message });
    } finally {
      setLoading(false);
    }
  }

  function handleOpenCreate() {
    setEditingService(null);
    setFormData({
      title: "",
      slug: "",
      description: "",
      content: "",
      image_url: "",
      icon_name: "Briefcase",
      category_id: categories[0]?.id || "",
      is_featured: false,
      status: "published",
    });
    setIsModalOpen(true);
  }

  function handleOpenEdit(srv: ServiceRecord) {
    setEditingService(srv);
    setFormData({
      title: srv.title,
      slug: srv.slug,
      description: srv.description || "",
      content: srv.content || "",
      image_url: srv.image_url || "",
      icon_name: srv.icon_name || "Briefcase",
      category_id: srv.category_id || "",
      is_featured: srv.is_featured,
      status: srv.status,
    });
    setIsModalOpen(true);
  }

  async function handleDelete(id: string) {
    if (!confirm("Are you sure you want to delete this service permanently?")) return;
    try {
      const { error } = await supabase.from("services").delete().eq("id", id);
      if (error) throw error;
      setServices(prev => prev.filter(s => s.id !== id));
      setToast({ type: "success", message: "Service deleted successfully!" });
    } catch (err: any) {
      setToast({ type: "error", message: "Failed to delete: " + err.message });
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setToast(null);

    const slug = formData.slug.trim() || slugify(formData.title);

    const payload = {
      title: formData.title,
      slug,
      description: formData.description,
      content: formData.content,
      image_url: formData.image_url,
      icon_name: formData.icon_name,
      category_id: formData.category_id || null,
      is_featured: formData.is_featured,
      status: formData.status,
      updated_at: new Date().toISOString(),
    };

    try {
      if (editingService) {
        // Update
        const { data, error } = await supabase
          .from("services")
          .update(payload)
          .eq("id", editingService.id)
          .select()
          .single();

        if (error) throw error;
        setServices(prev => prev.map(s => s.id === data.id ? data : s));
        setToast({ type: "success", message: "Service updated successfully!" });
      } else {
        // Create
        const { data, error } = await supabase
          .from("services")
          .insert([payload])
          .select()
          .single();

        if (error) throw error;
        setServices(prev => [data, ...prev]);
        setToast({ type: "success", message: "Service created successfully!" });
      }
      setIsModalOpen(false);
    } catch (err: any) {
      setToast({ type: "error", message: err.message || "Failed to save service." });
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
        .from("service_categories")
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
    if (!confirm("Delete this category? Any linked services will be unlinked.")) return;
    try {
      const { error } = await supabase.from("service_categories").delete().eq("id", id);
      if (error) throw error;
      setCategories(prev => prev.filter(c => c.id !== id));
      setToast({ type: "success", message: "Category deleted!" });
    } catch (err: any) {
      setToast({ type: "error", message: err.message });
    }
  }

  const filtered = services.filter((s) => {
    const matchesSearch = s.title.toLowerCase().includes(search.toLowerCase()) || (s.description && s.description.toLowerCase().includes(search.toLowerCase()));
    const matchesCategory = categoryFilter === "all" || s.category_id === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="flex flex-col gap-6 max-w-[1400px] mx-auto animate-fade-in">
      {toast && <Toast type={toast.type} message={toast.message} onClose={() => setToast(null)} />}

      <PageHeader
        title="Services Catalog"
        description="Add, modify, categorize, and showcase the service capabilities offered by Harurael."
        actions={
          <div className="flex gap-2">
            <button onClick={() => setIsCatModalOpen(true)} className="cc-btn cc-btn-outline !h-9 text-xs gap-1.5">
              <FolderOpen className="h-3.5 w-3.5" /> Configure Categories
            </button>
            <button onClick={handleOpenCreate} className="cc-btn cc-btn-primary !h-9 text-xs gap-1.5">
              <Plus className="h-3.5 w-3.5" /> Add Service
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
            placeholder="Search service title, tags..."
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

      {/* Services List Table */}
      <div className="cc-card !p-0 overflow-hidden">
        <table className="cc-table">
          <thead>
            <tr>
              <th>Service Title</th>
              <th>Category</th>
              <th>Status</th>
              <th>Featured</th>
              <th className="text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={5} className="text-center py-16 text-xs text-muted-foreground">
                  <div className="flex justify-center mb-2"><Spinner /></div>
                  Loading services list…
                </td>
              </tr>
            ) : filtered.length === 0 ? (
              <tr>
                <td colSpan={5} className="text-center py-16 text-xs text-muted-foreground">
                  No services matching the search parameters were found.
                </td>
              </tr>
            ) : (
              filtered.map((srv) => {
                const cat = categories.find((c) => c.id === srv.category_id);
                return (
                  <tr key={srv.id}>
                    <td>
                      <div className="flex items-center gap-3">
                        {srv.image_url ? (
                          <img src={srv.image_url} alt="" className="h-9 w-12 rounded object-cover border" style={{ borderColor: "var(--border)" }} />
                        ) : (
                          <div className="h-9 w-12 rounded flex items-center justify-center border bg-card" style={{ borderColor: "var(--border)" }}>
                            <Briefcase className="h-4 w-4 opacity-40" />
                          </div>
                        )}
                        <div className="min-w-0">
                          <p className="font-bold text-xs truncate">{srv.title}</p>
                          <p className="text-[10px] text-muted-foreground font-mono">/services/{srv.slug}</p>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className="text-xs font-semibold" style={{ color: "var(--muted-foreground)" }}>
                        {cat?.name || "Uncategorized"}
                      </span>
                    </td>
                    <td>
                      <StatusBadge status={srv.status} />
                    </td>
                    <td>
                      {srv.is_featured ? (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-700 bg-amber-500/10 px-2 py-0.5 rounded-full border border-amber-500/20">
                          <Sparkles className="h-3 w-3" /> Featured
                        </span>
                      ) : (
                        <span className="text-[10px] text-muted-foreground">Standard</span>
                      )}
                    </td>
                    <td className="text-right">
                      <div className="flex justify-end gap-1.5">
                        <button
                          onClick={() => handleOpenEdit(srv)}
                          className="cc-btn cc-btn-outline cc-btn-icon !h-8 !w-8"
                          title="Edit"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          onClick={() => handleDelete(srv.id)}
                          className="cc-btn cc-btn-danger cc-btn-icon !h-8 !w-8"
                          title="Delete"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Create / Edit Modal */}
      {isModalOpen && (
        <div className="cc-overlay" onClick={() => setIsModalOpen(false)}>
          <div className="cc-modal cc-modal-lg" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between p-4 border-b" style={{ borderColor: "var(--border)" }}>
              <h2 className="text-sm font-bold uppercase tracking-wider">
                {editingService ? "Modify Service Item" : "Create Service Offering"}
              </h2>
              <button onClick={() => setIsModalOpen(false)} className="p-1 hover:bg-[var(--border)] rounded text-muted-foreground">
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-5 space-y-4 max-h-[75vh] overflow-y-auto">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField label="Service Title" required>
                  <input
                    required
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    placeholder="e.g. AI-Driven Automation solutions"
                    className="cc-input"
                  />
                </FormField>
                <FormField label="Custom Slug (optional)">
                  <input
                    value={formData.slug}
                    onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                    placeholder="e.g. ai-automation"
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

                <FormField label="Icon Class (Lucide name)">
                  <input
                    value={formData.icon_name}
                    onChange={(e) => setFormData({ ...formData, icon_name: e.target.value })}
                    placeholder="e.g. Briefcase, Cpu, Cloud"
                    className="cc-input"
                  />
                </FormField>
              </div>

              <ImageUpload
                label="Cover Art Thumbnail / Image"
                value={formData.image_url}
                onChange={(url) => setFormData({ ...formData, image_url: url })}
              />

              <FormField label="Short Description (Summary cards)">
                <textarea
                  rows={2}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Summary description shown on website cards..."
                  className="cc-textarea"
                />
              </FormField>

              <FormField label="Detailed Description (Detailed view content)">
                <textarea
                  rows={5}
                  value={formData.content}
                  onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                  placeholder="Comprehensive service explanation..."
                  className="cc-textarea"
                />
              </FormField>

              <div className="flex items-center justify-between border-t pt-4" style={{ borderColor: "var(--border)" }}>
                <div className="flex gap-4">
                  <FormField label="Feature Option">
                    <label className="flex items-center gap-2 cursor-pointer mt-1">
                      <input
                        type="checkbox"
                        checked={formData.is_featured}
                        onChange={(e) => setFormData({ ...formData, is_featured: e.target.checked })}
                        className="cc-checkbox"
                      />
                      <span className="text-xs">Feature on home page</span>
                    </label>
                  </FormField>

                  <FormField label="Publication Status">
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
                    {saving ? <Spinner size={14} /> : <><Save className="h-4 w-4" /> Save Service</>}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Category Management Modal */}
      {isCatModalOpen && (
        <div className="cc-overlay" onClick={() => setIsCatModalOpen(false)}>
          <div className="cc-modal" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between p-4 border-b" style={{ borderColor: "var(--border)" }}>
              <h2 className="text-sm font-bold uppercase tracking-wider">Configure Categories</h2>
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
                  <p className="text-xs text-center py-4" style={{ color: "var(--muted-foreground)" }}>No categories defined.</p>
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
