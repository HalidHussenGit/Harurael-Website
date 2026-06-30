import { useState, useEffect } from "react";
import { createFileRoute } from "@tanstack/react-router";
import {
  FileText, Pencil, Trash2, Plus, X, Loader2, Save,
  Search, Calendar, User, Sparkles, FolderOpen
} from "lucide-react";
import { PageHeader } from "@/components/shared/PageHeader";
import { FormField, StatusBadge, Spinner, Toast } from "@/components/shared";
import { ImageUpload } from "@/components/shared/ImageUpload";
import { supabase } from "@/lib/supabase";
import { slugify, formatDate } from "@/lib/utils";

export const Route = createFileRoute("/admin/blog")({
  component: BlogPage,
});

type BlogRecord = {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  content: string | null;
  cover_image: string | null;
  author: string | null;
  category_id: string | null;
  tags: string[] | null;
  is_featured: boolean;
  status: "published" | "draft" | "archived";
  created_at: string;
};

type CategoryRecord = {
  id: string;
  name: string;
  slug: string;
};

function BlogPage() {
  const [blogs, setBlogs] = useState<BlogRecord[]>([]);
  const [categories, setCategories] = useState<CategoryRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");

  const [toast, setToast] = useState<{ type: "success" | "error"; message: string } | null>(null);

  // Modals
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingBlog, setEditingBlog] = useState<BlogRecord | null>(null);
  const [formData, setFormData] = useState({
    title: "",
    slug: "",
    excerpt: "",
    content: "",
    cover_image: "",
    author: "HARURAEL Team",
    tagsStr: "",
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
      const [blgRes, catRes] = await Promise.all([
        supabase.from("blogs").select("*").order("created_at", { ascending: false }),
        supabase.from("blog_categories").select("*").order("name", { ascending: true })
      ]);

      if (blgRes.error) throw blgRes.error;
      if (catRes.error) throw catRes.error;

      setBlogs(blgRes.data || []);
      setCategories(catRes.data || []);
    } catch (err: any) {
      setToast({ type: "error", message: "Failed to fetch articles: " + err.message });
    } finally {
      setLoading(false);
    }
  }

  function handleOpenCreate() {
    setEditingBlog(null);
    setFormData({
      title: "",
      slug: "",
      excerpt: "",
      content: "",
      cover_image: "",
      author: "HARURAEL Team",
      tagsStr: "",
      category_id: categories[0]?.id || "",
      is_featured: false,
      status: "published",
    });
    setIsModalOpen(true);
  }

  function handleOpenEdit(blg: BlogRecord) {
    setEditingBlog(blg);
    setFormData({
      title: blg.title,
      slug: blg.slug,
      excerpt: blg.excerpt || "",
      content: blg.content || "",
      cover_image: blg.cover_image || "",
      author: blg.author || "HARURAEL Team",
      tagsStr: blg.tags ? blg.tags.join(", ") : "",
      category_id: blg.category_id || "",
      is_featured: blg.is_featured,
      status: blg.status,
    });
    setIsModalOpen(true);
  }

  async function handleDelete(id: string) {
    if (!confirm("Are you sure you want to delete this article permanently?")) return;
    try {
      const { error } = await supabase.from("blogs").delete().eq("id", id);
      if (error) throw error;
      setBlogs(prev => prev.filter(b => b.id !== id));
      setToast({ type: "success", message: "Article deleted successfully!" });
    } catch (err: any) {
      setToast({ type: "error", message: "Failed to delete article: " + err.message });
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setToast(null);

    const slug = formData.slug.trim() || slugify(formData.title);
    const tagsArray = formData.tagsStr
      ? formData.tagsStr.split(",").map(t => t.trim()).filter(Boolean)
      : [];

    const payload = {
      title: formData.title,
      slug,
      excerpt: formData.excerpt || null,
      content: formData.content,
      cover_image: formData.cover_image,
      author: formData.author,
      tags: tagsArray,
      category_id: formData.category_id || null,
      is_featured: formData.is_featured,
      status: formData.status,
      updated_at: new Date().toISOString(),
    };

    try {
      if (editingBlog) {
        // Update
        const { data, error } = await supabase
          .from("blogs")
          .update(payload)
          .eq("id", editingBlog.id)
          .select()
          .single();

        if (error) throw error;
        setBlogs(prev => prev.map(b => b.id === data.id ? data : b));
        setToast({ type: "success", message: "Article updated successfully!" });
      } else {
        // Create
        const { data, error } = await supabase
          .from("blogs")
          .insert([payload])
          .select()
          .single();

        if (error) throw error;
        setBlogs(prev => [data, ...prev]);
        setToast({ type: "success", message: "Article published successfully!" });
      }
      setIsModalOpen(false);
    } catch (err: any) {
      setToast({ type: "error", message: err.message || "Failed to save article." });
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
        .from("blog_categories")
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
    if (!confirm("Delete this category? Any linked articles will be unlinked.")) return;
    try {
      const { error } = await supabase.from("blog_categories").delete().eq("id", id);
      if (error) throw error;
      setCategories(prev => prev.filter(c => c.id !== id));
      setToast({ type: "success", message: "Category deleted!" });
    } catch (err: any) {
      setToast({ type: "error", message: err.message });
    }
  }

  const filtered = blogs.filter((b) => {
    const matchesSearch = b.title.toLowerCase().includes(search.toLowerCase()) || 
                          (b.excerpt && b.excerpt.toLowerCase().includes(search.toLowerCase()));
    const matchesCategory = categoryFilter === "all" || b.category_id === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="flex flex-col gap-6 max-w-[1400px] mx-auto animate-fade-in">
      {toast && <Toast type={toast.type} message={toast.message} onClose={() => setToast(null)} />}

      <PageHeader
        title="Editorial Blog CMS"
        description="Publish announcements, technology insights, and corporate articles onto the Harurael blog."
        actions={
          <div className="flex gap-2">
            <button onClick={() => setIsCatModalOpen(true)} className="cc-btn cc-btn-outline !h-9 text-xs gap-1.5">
              <FolderOpen className="h-3.5 w-3.5" /> Blog Categories
            </button>
            <button onClick={handleOpenCreate} className="cc-btn cc-btn-primary !h-9 text-xs gap-1.5">
              <Plus className="h-3.5 w-3.5" /> Write Article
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
            placeholder="Search article titles, tags, content abstracts..."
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

      {/* Articles Grid list */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {loading ? (
          <div className="col-span-full text-center py-20 text-xs text-muted-foreground">
            <div className="flex justify-center mb-2"><Spinner /></div>
            Loading editorial database files…
          </div>
        ) : filtered.length === 0 ? (
          <div className="col-span-full text-center py-20 text-xs text-muted-foreground cc-card">
            No articles recorded in database.
          </div>
        ) : (
          filtered.map((blg) => {
            const cat = categories.find(c => c.id === blg.category_id);
            return (
              <div key={blg.id} className="cc-card flex flex-col justify-between hover:border-[var(--brand)] transition-colors">
                <div>
                  <div className="h-44 w-full overflow-hidden rounded-lg border mb-4 relative" style={{ borderColor: "var(--border)" }}>
                    {blg.cover_image ? (
                      <img src={blg.cover_image} alt="" className="h-full w-full object-cover" />
                    ) : (
                      <div className="h-full w-full flex items-center justify-center bg-card">
                        <FileText className="h-8 w-8 opacity-25" />
                      </div>
                    )}
                    <div className="absolute top-2.5 right-2.5">
                      <StatusBadge status={blg.status} />
                    </div>
                  </div>

                  <div className="space-y-1.5 text-left">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-amber-600 bg-amber-500/5 px-2 py-0.5 rounded">
                        {cat?.name || "General"}
                      </span>
                    </div>
                    <h3 className="text-sm font-bold mt-1.5 leading-snug line-clamp-2">{blg.title}</h3>
                    <p className="text-xs line-clamp-2" style={{ color: "var(--muted-foreground)" }}>{blg.excerpt}</p>
                    
                    <div className="flex items-center gap-3 text-[10px] mt-4" style={{ color: "var(--muted-foreground)" }}>
                      <span className="flex items-center gap-1"><User className="h-3.5 w-3.5" /> {blg.author}</span>
                      <span className="flex items-center gap-1"><Calendar className="h-3.5 w-3.5" /> {formatDate(blg.created_at)}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between border-t pt-4 mt-5" style={{ borderColor: "var(--border)" }}>
                  <span className="text-[10px] font-mono text-muted-foreground">/blog/{blg.slug}</span>
                  <div className="flex gap-1.5">
                    <button
                      onClick={() => handleOpenEdit(blg)}
                      className="cc-btn cc-btn-outline cc-btn-icon !h-8 !w-8"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={() => handleDelete(blg.id)}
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

      {/* Write / Edit Modal */}
      {isModalOpen && (
        <div className="cc-overlay" onClick={() => setIsModalOpen(false)}>
          <div className="cc-modal cc-modal-lg" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between p-4 border-b" style={{ borderColor: "var(--border)" }}>
              <h2 className="text-sm font-bold uppercase tracking-wider">
                {editingBlog ? "Edit Editorial Article" : "Write a New Article"}
              </h2>
              <button onClick={() => setIsModalOpen(false)} className="p-1 hover:bg-[var(--border)] rounded text-muted-foreground">
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-5 space-y-4 max-h-[75vh] overflow-y-auto">
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField label="Article Title" required>
                  <input
                    required
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    placeholder="e.g. Navigating AI Integrations in Business"
                    className="cc-input"
                  />
                </FormField>
                <FormField label="URL Slug (optional)">
                  <input
                    value={formData.slug}
                    onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                    placeholder="e.g. navigating-ai-integrations"
                    className="cc-input"
                  />
                </FormField>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <FormField label="Author Credit">
                  <input
                    value={formData.author}
                    onChange={(e) => setFormData({ ...formData, author: e.target.value })}
                    placeholder="e.g. HARURAEL Team"
                    className="cc-input"
                  />
                </FormField>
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
                <FormField label="Tags (comma separated)">
                  <input
                    value={formData.tagsStr}
                    onChange={(e) => setFormData({ ...formData, tagsStr: e.target.value })}
                    placeholder="AI, Tech, Corporate, Future"
                    className="cc-input"
                  />
                </FormField>
              </div>

              <ImageUpload
                label="Cover Image Banner"
                value={formData.cover_image}
                onChange={(url) => setFormData({ ...formData, cover_image: url })}
              />

              <FormField label="Article Excerpt (Summaries)">
                <textarea
                  rows={2}
                  value={formData.excerpt}
                  onChange={(e) => setFormData({ ...formData, excerpt: e.target.value })}
                  placeholder="Summarized text shown on search engines and listings..."
                  className="cc-textarea"
                />
              </FormField>

              <FormField label="Article Content (Supports markdown/HTML)">
                <textarea
                  rows={8}
                  value={formData.content}
                  onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                  placeholder="Write article details here..."
                  className="cc-textarea"
                />
              </FormField>

              <div className="flex items-center justify-between border-t pt-4" style={{ borderColor: "var(--border)" }}>
                <div className="flex gap-4">
                  <FormField label="Featured Article Option">
                    <label className="flex items-center gap-2 cursor-pointer mt-1">
                      <input
                        type="checkbox"
                        checked={formData.is_featured}
                        onChange={(e) => setFormData({ ...formData, is_featured: e.target.checked })}
                        className="cc-checkbox"
                      />
                      <span className="text-xs">Feature on blog landing header</span>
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
                    {saving ? <Spinner size={14} /> : <><Save className="h-4 w-4" /> Save Article</>}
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
              <h2 className="text-sm font-bold uppercase tracking-wider">Blog Categories</h2>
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
