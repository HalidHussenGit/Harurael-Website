import { useState, useEffect } from "react";
import { createFileRoute } from "@tanstack/react-router";
import {
  GraduationCap, Pencil, Trash2, Plus, X, Loader2, Save,
  Search, BookOpen, Clock, Tag, Award, Sparkles, FolderOpen
} from "lucide-react";
import { PageHeader } from "@/components/shared/PageHeader";
import { FormField, StatusBadge, Spinner, Toast } from "@/components/shared";
import { ImageUpload } from "@/components/shared/ImageUpload";
import { supabase } from "@/lib/supabase";
import { slugify } from "@/lib/utils";

export const Route = createFileRoute("/admin/courses")({
  component: CoursesPage,
});

type CourseRecord = {
  id: string;
  title: string;
  slug: string;
  thumbnail_url: string | null;
  description: string | null;
  instructor: string | null;
  duration: string | null;
  level: string | null;
  price: number;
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

function CoursesPage() {
  const [courses, setCourses] = useState<CourseRecord[]>([]);
  const [categories, setCategories] = useState<CategoryRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");

  const [toast, setToast] = useState<{ type: "success" | "error"; message: string } | null>(null);

  // Modals
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState<CourseRecord | null>(null);
  const [formData, setFormData] = useState({
    title: "",
    slug: "",
    thumbnail_url: "",
    description: "",
    instructor: "",
    duration: "",
    level: "Beginner",
    price: 0,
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
      const [crsRes, catRes] = await Promise.all([
        supabase.from("courses").select("*").order("created_at", { ascending: false }),
        supabase.from("course_categories").select("*").order("name", { ascending: true })
      ]);

      if (crsRes.error) throw crsRes.error;
      if (catRes.error) throw catRes.error;

      setCourses(crsRes.data || []);
      setCategories(catRes.data || []);
    } catch (err: any) {
      setToast({ type: "error", message: "Failed to fetch courses: " + err.message });
    } finally {
      setLoading(false);
    }
  }

  function handleOpenCreate() {
    setEditingCourse(null);
    setFormData({
      title: "",
      slug: "",
      thumbnail_url: "",
      description: "",
      instructor: "",
      duration: "4 weeks",
      level: "Beginner",
      price: 0,
      category_id: categories[0]?.id || "",
      is_featured: false,
      status: "published",
    });
    setIsModalOpen(true);
  }

  function handleOpenEdit(crs: CourseRecord) {
    setEditingCourse(crs);
    setFormData({
      title: crs.title,
      slug: crs.slug,
      thumbnail_url: crs.thumbnail_url || "",
      description: crs.description || "",
      instructor: crs.instructor || "",
      duration: crs.duration || "4 weeks",
      level: crs.level || "Beginner",
      price: crs.price,
      category_id: crs.category_id || "",
      is_featured: crs.is_featured,
      status: crs.status,
    });
    setIsModalOpen(true);
  }

  async function handleDelete(id: string) {
    if (!confirm("Are you sure you want to delete this course permanently?")) return;
    try {
      const { error } = await supabase.from("courses").delete().eq("id", id);
      if (error) throw error;
      setCourses(prev => prev.filter(c => c.id !== id));
      setToast({ type: "success", message: "Course deleted successfully!" });
    } catch (err: any) {
      setToast({ type: "error", message: "Failed to delete course: " + err.message });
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
      thumbnail_url: formData.thumbnail_url,
      description: formData.description,
      instructor: formData.instructor || null,
      duration: formData.duration || null,
      level: formData.level,
      price: Number(formData.price),
      category_id: formData.category_id || null,
      is_featured: formData.is_featured,
      status: formData.status,
      updated_at: new Date().toISOString(),
    };

    try {
      if (editingCourse) {
        // Update
        const { data, error } = await supabase
          .from("courses")
          .update(payload)
          .eq("id", editingCourse.id)
          .select()
          .single();

        if (error) throw error;
        setCourses(prev => prev.map(c => c.id === data.id ? data : c));
        setToast({ type: "success", message: "Course updated successfully!" });
      } else {
        // Create
        const { data, error } = await supabase
          .from("courses")
          .insert([payload])
          .select()
          .single();

        if (error) throw error;
        setCourses(prev => [data, ...prev]);
        setToast({ type: "success", message: "Course created successfully!" });
      }
      setIsModalOpen(false);
    } catch (err: any) {
      setToast({ type: "error", message: err.message || "Failed to save course." });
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
        .from("course_categories")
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
    if (!confirm("Delete this category? Any linked courses will be unlinked.")) return;
    try {
      const { error } = await supabase.from("course_categories").delete().eq("id", id);
      if (error) throw error;
      setCategories(prev => prev.filter(c => c.id !== id));
      setToast({ type: "success", message: "Category deleted!" });
    } catch (err: any) {
      setToast({ type: "error", message: err.message });
    }
  }

  const filtered = courses.filter((c) => {
    const matchesSearch = c.title.toLowerCase().includes(search.toLowerCase()) || 
                          (c.instructor && c.instructor.toLowerCase().includes(search.toLowerCase()));
    const matchesCategory = categoryFilter === "all" || c.category_id === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="flex flex-col gap-6 max-w-[1400px] mx-auto animate-fade-in">
      {toast && <Toast type={toast.type} message={toast.message} onClose={() => setToast(null)} />}

      <PageHeader
        title="Courses Management"
        description="Administer technology courses catalog, adjust pricing tiers, set experience levels, and upload thumbnails."
        actions={
          <div className="flex gap-2">
            <button onClick={() => setIsCatModalOpen(true)} className="cc-btn cc-btn-outline !h-9 text-xs gap-1.5">
              <FolderOpen className="h-3.5 w-3.5" /> Course Categories
            </button>
            <button onClick={handleOpenCreate} className="cc-btn cc-btn-primary !h-9 text-xs gap-1.5">
              <Plus className="h-3.5 w-3.5" /> Add New Course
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
            placeholder="Search courses, instructors..."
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

      {/* Courses List Table */}
      <div className="cc-card !p-0 overflow-hidden">
        <table className="cc-table">
          <thead>
            <tr>
              <th>Course / Program</th>
              <th>Instructor</th>
              <th>Category</th>
              <th>Duration / Level</th>
              <th>Price</th>
              <th>Status</th>
              <th className="text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={7} className="text-center py-16 text-xs text-muted-foreground">
                  <div className="flex justify-center mb-2"><Spinner /></div>
                  Loading course models…
                </td>
              </tr>
            ) : filtered.length === 0 ? (
              <tr>
                <td colSpan={7} className="text-center py-16 text-xs text-muted-foreground">
                  No courses found. Create one by clicking "Add New Course".
                </td>
              </tr>
            ) : (
              filtered.map((crs) => {
                const cat = categories.find(c => c.id === crs.category_id);
                return (
                  <tr key={crs.id}>
                    <td>
                      <div className="flex items-center gap-3">
                        {crs.thumbnail_url ? (
                          <img src={crs.thumbnail_url} alt="" className="h-9 w-12 rounded object-cover border" style={{ borderColor: "var(--border)" }} />
                        ) : (
                          <div className="h-9 w-12 rounded flex items-center justify-center border bg-card" style={{ borderColor: "var(--border)" }}>
                            <BookOpen className="h-4 w-4 opacity-40" />
                          </div>
                        )}
                        <div className="min-w-0">
                          <p className="font-bold text-xs truncate">{crs.title}</p>
                          <p className="text-[9px] text-muted-foreground font-mono">/courses/{crs.slug}</p>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className="text-xs font-semibold">{crs.instructor || "TBA"}</span>
                    </td>
                    <td>
                      <span className="text-xs font-semibold" style={{ color: "var(--muted-foreground)" }}>
                        {cat?.name || "Uncategorized"}
                      </span>
                    </td>
                    <td>
                      <div className="flex flex-col text-[11px]" style={{ color: "var(--muted-foreground)" }}>
                        <span className="flex items-center gap-1"><Clock className="h-3 w-3" /> {crs.duration || "Self-paced"}</span>
                        <span className="flex items-center gap-1 font-semibold"><Award className="h-3 w-3" /> {crs.level || "Beginner"}</span>
                      </div>
                    </td>
                    <td>
                      <span className="text-xs font-bold">
                        {crs.price === 0 ? "Free" : `$${crs.price}`}
                      </span>
                    </td>
                    <td>
                      <StatusBadge status={crs.status} />
                    </td>
                    <td className="text-right">
                      <div className="flex justify-end gap-1.5">
                        <button
                          onClick={() => handleOpenEdit(crs)}
                          className="cc-btn cc-btn-outline cc-btn-icon !h-8 !w-8"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          onClick={() => handleDelete(crs.id)}
                          className="cc-btn cc-btn-danger cc-btn-icon !h-8 !w-8"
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
                {editingCourse ? "Edit Course Catalog details" : "Publish a New Program"}
              </h2>
              <button onClick={() => setIsModalOpen(false)} className="p-1 hover:bg-[var(--border)] rounded text-muted-foreground">
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-5 space-y-4 max-h-[75vh] overflow-y-auto">
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField label="Course Title" required>
                  <input
                    required
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    placeholder="e.g. Modern Full-Stack web engineering"
                    className="cc-input"
                  />
                </FormField>
                <FormField label="Custom URL Slug (optional)">
                  <input
                    value={formData.slug}
                    onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                    placeholder="e.g. modern-web-engineering"
                    className="cc-input"
                  />
                </FormField>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <FormField label="Instructor Name">
                  <input
                    value={formData.instructor}
                    onChange={(e) => setFormData({ ...formData, instructor: e.target.value })}
                    placeholder="e.g. Aman Dev"
                    className="cc-input"
                  />
                </FormField>
                <FormField label="Course Level">
                  <select
                    value={formData.level}
                    onChange={(e) => setFormData({ ...formData, level: e.target.value })}
                    className="cc-select"
                  >
                    <option value="Beginner">Beginner</option>
                    <option value="Intermediate">Intermediate</option>
                    <option value="Advanced">Advanced</option>
                  </select>
                </FormField>
                <FormField label="Program Duration">
                  <input
                    value={formData.duration}
                    onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
                    placeholder="e.g. 6 weeks"
                    className="cc-input"
                  />
                </FormField>
                <FormField label="Course Fee ($ USD)">
                  <input
                    type="number"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: Number(e.target.value) })}
                    placeholder="e.g. 199"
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
              </div>

              <ImageUpload
                label="Course Art / Cover Thumbnail"
                value={formData.thumbnail_url}
                onChange={(url) => setFormData({ ...formData, thumbnail_url: url })}
              />

              <FormField label="Overview Summary Description">
                <textarea
                  rows={2}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Summarized brief describing the program target..."
                  className="cc-textarea"
                />
              </FormField>

              <div className="flex items-center justify-between border-t pt-4" style={{ borderColor: "var(--border)" }}>
                <div className="flex gap-4">
                  <FormField label="Featured Option">
                    <label className="flex items-center gap-2 cursor-pointer mt-1">
                      <input
                        type="checkbox"
                        checked={formData.is_featured}
                        onChange={(e) => setFormData({ ...formData, is_featured: e.target.checked })}
                        className="cc-checkbox"
                      />
                      <span className="text-xs">Feature in catalog landing</span>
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
                    {saving ? <Spinner size={14} /> : <><Save className="h-4 w-4" /> Save Course</>}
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
              <h2 className="text-sm font-bold uppercase tracking-wider">Course Categories</h2>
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
