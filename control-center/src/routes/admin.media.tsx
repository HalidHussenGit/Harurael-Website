import { useState, useEffect } from "react";
import { createFileRoute } from "@tanstack/react-router";
import {
  Image as ImageIcon, Folder, File, Search, Trash2, Copy, Eye,
  Plus, Upload, Grid, List, ShieldAlert, CheckCircle2, X
} from "lucide-react";
import { PageHeader } from "@/components/shared/PageHeader";
import { DropZone } from "@/components/shared/ImageUpload";
import { Spinner, Toast } from "@/components/shared";
import { formatDate, formatFileSize } from "@/lib/utils";
import { supabase, trackMediaFile } from "@/lib/supabase";

export const Route = createFileRoute("/admin/media")({
  component: MediaLibraryPage,
});

type MediaRecord = {
  id: string;
  name: string;
  file_path: string;
  file_type: string | null;
  file_size: number | null;
  bucket_name: string;
  url: string;
  created_at: string;
};

function MediaLibraryPage() {
  const [files, setFiles] = useState<MediaRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [toast, setToast] = useState<{ type: "success" | "error"; message: string } | null>(null);

  // Preview state
  const [previewFile, setPreviewFile] = useState<MediaRecord | null>(null);

  useEffect(() => {
    fetchFiles();
  }, []);

  async function fetchFiles() {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("media_files")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;
      setFiles(data || []);
    } catch (err: any) {
      setToast({ type: "error", message: "Failed to load files: " + err.message });
    } finally {
      setLoading(false);
    }
  }

  // Upload handler from dropzone
  async function handleUploaded(url: string, file: File) {
    try {
      const { data, error } = await supabase
        .from("media_files")
        .insert([{
          name: file.name,
          file_path: `uploads/${file.name}`,
          file_type: file.type,
          file_size: file.size,
          bucket_name: "media",
          url: url
        }])
        .select()
        .single();

      if (error) throw error;
      setFiles(prev => [data, ...prev]);
      setToast({ type: "success", message: `Successfully uploaded ${file.name}!` });
    } catch (err: any) {
      setToast({ type: "error", message: "Failed to track upload: " + err.message });
    }
  }

  // Delete handler
  async function handleDelete(file: MediaRecord) {
    if (!confirm(`Are you sure you want to delete ${file.name}?`)) return;
    try {
      // 1. Remove from database
      const { error: dbError } = await supabase
        .from("media_files")
        .delete()
        .eq("id", file.id);

      if (dbError) throw dbError;

      // 2. Remove from bucket storage (optional, if using Supabase Storage paths)
      const pathOnly = file.url.split("/media/").pop();
      if (pathOnly) {
        await supabase.storage.from("media").remove([pathOnly]);
      }

      setFiles(prev => prev.filter(f => f.id !== file.id));
      if (previewFile?.id === file.id) setPreviewFile(null);
      setToast({ type: "success", message: "File removed successfully!" });
    } catch (err: any) {
      setToast({ type: "error", message: "Failed to delete: " + err.message });
    }
  }

  // Copy handler
  function handleCopy(url: string) {
    navigator.clipboard.writeText(url);
    setToast({ type: "success", message: "Public URL copied to clipboard!" });
  }

  const filtered = files.filter(f => f.name.toLowerCase().includes(search.toLowerCase()));

  // Render type helper
  function getFileIcon(type: string | null) {
    if (!type) return <File className="h-6 w-6" />;
    if (type.startsWith("image/")) return <ImageIcon className="h-6 w-6 text-emerald-500" />;
    if (type.includes("pdf")) return <File className="h-6 w-6 text-red-500" />;
    if (type.includes("zip")) return <File className="h-6 w-6 text-blue-500" />;
    return <File className="h-6 w-6 text-gray-500" />;
  }

  return (
    <div className="flex flex-col gap-6 max-w-[1400px] mx-auto animate-fade-in">
      {toast && <Toast type={toast.type} message={toast.message} onClose={() => setToast(null)} />}

      <PageHeader
        title="Enterprise Media Library"
        description="Google Drive style file system integration. Manage image assets, program videos, ZIP files, PDFs and SVGs."
        actions={
          <div className="flex gap-1.5 border rounded-lg p-1 bg-muted" style={{ borderColor: "var(--border)" }}>
            <button
              onClick={() => setViewMode("grid")}
              className={`p-1.5 rounded cursor-pointer ${viewMode === "grid" ? "bg-card text-foreground" : "text-muted-foreground"}`}
            >
              <Grid className="h-4 w-4" />
            </button>
            <button
              onClick={() => setViewMode("list")}
              className={`p-1.5 rounded cursor-pointer ${viewMode === "list" ? "bg-card text-foreground" : "text-muted-foreground"}`}
            >
              <List className="h-4 w-4" />
            </button>
          </div>
        }
      />

      {/* Upload Zone */}
      <div className="cc-card !p-6">
        <DropZone onUpload={handleUploaded} />
      </div>

      {/* Folder view details / Search bar */}
      <div className="cc-card !p-4 flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="relative flex-1 w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4" style={{ color: "var(--muted-foreground)" }} />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search filenames, asset categories..."
            className="cc-input !h-9 pl-9"
          />
        </div>
      </div>

      {/* Files Display Container */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 gap-2">
          <Spinner />
          <span className="text-xs text-muted-foreground">Loading asset logs…</span>
        </div>
      ) : filtered.length === 0 ? (
        <div className="cc-card text-center py-16 text-xs text-muted-foreground">
          No files available in this directory. Upload your first file above.
        </div>
      ) : viewMode === "grid" ? (
        /* GRID VIEW */
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {filtered.map((file) => (
            <div
              key={file.id}
              onClick={() => setPreviewFile(file)}
              className="cc-card !p-3 flex flex-col justify-between group cursor-pointer hover:border-[var(--brand)] transition-all select-none"
            >
              <div className="h-28 w-full rounded-md border overflow-hidden bg-muted flex items-center justify-center relative" style={{ borderColor: "var(--border)" }}>
                {file.file_type?.startsWith("image/") ? (
                  <img src={file.url} alt="" className="h-full w-full object-cover" />
                ) : (
                  getFileIcon(file.file_type)
                )}
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center gap-1.5 transition-opacity" onClick={(e) => e.stopPropagation()}>
                  <button
                    onClick={() => handleCopy(file.url)}
                    className="p-1.5 bg-card hover:bg-[var(--accent)] rounded text-foreground"
                    title="Copy URL"
                  >
                    <Copy className="h-3.5 w-3.5" />
                  </button>
                  <button
                    onClick={() => handleDelete(file)}
                    className="p-1.5 bg-card hover:bg-red-500/20 rounded text-red-500"
                    title="Delete File"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <div className="mt-2 text-left min-w-0">
                <p className="text-xs font-bold truncate">{file.name}</p>
                <p className="text-[10px]" style={{ color: "var(--muted-foreground)" }}>
                  {file.file_size ? formatFileSize(file.file_size) : "Unknown size"}
                </p>
              </div>
            </div>
          ))}
        </div>
      ) : (
        /* LIST VIEW */
        <div className="cc-card !p-0 overflow-hidden">
          <table className="cc-table">
            <thead>
              <tr>
                <th>File Name</th>
                <th>Type</th>
                <th>Size</th>
                <th>Uploaded At</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((file) => (
                <tr key={file.id} className="cursor-pointer" onClick={() => setPreviewFile(file)}>
                  <td>
                    <div className="flex items-center gap-3">
                      <div className="h-8 w-8 shrink-0 flex items-center justify-center bg-muted rounded">
                        {file.file_type?.startsWith("image/") ? (
                          <img src={file.url} alt="" className="h-full w-full object-cover rounded" />
                        ) : (
                          getFileIcon(file.file_type)
                        )}
                      </div>
                      <span className="font-bold text-xs truncate max-w-xs">{file.name}</span>
                    </div>
                  </td>
                  <td>
                    <span className="text-xs text-muted-foreground">{file.file_type || "document"}</span>
                  </td>
                  <td>
                    <span className="text-xs text-muted-foreground">
                      {file.file_size ? formatFileSize(file.file_size) : "—"}
                    </span>
                  </td>
                  <td>
                    <span className="text-xs text-muted-foreground">{formatDate(file.created_at)}</span>
                  </td>
                  <td className="text-right" onClick={(e) => e.stopPropagation()}>
                    <div className="flex justify-end gap-1.5">
                      <button
                        onClick={() => handleCopy(file.url)}
                        className="cc-btn cc-btn-outline cc-btn-icon !h-8 !w-8"
                        title="Copy Public URL"
                      >
                        <Copy className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={() => handleDelete(file)}
                        className="cc-btn cc-btn-danger cc-btn-icon !h-8 !w-8"
                        title="Delete File"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* File Preview Modal */}
      {previewFile && (
        <div className="cc-overlay" onClick={() => setPreviewFile(null)}>
          <div className="cc-modal cc-modal-lg" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between p-4 border-b" style={{ borderColor: "var(--border)" }}>
              <h2 className="text-sm font-bold uppercase tracking-wider truncate max-w-sm">Preview: {previewFile.name}</h2>
              <button onClick={() => setPreviewFile(null)} className="p-1 hover:bg-[var(--border)] rounded text-muted-foreground">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="p-5 flex flex-col items-center gap-4 bg-muted/40">
              <div className="max-h-96 max-w-full overflow-hidden border rounded bg-card p-2 flex items-center justify-center" style={{ borderColor: "var(--border)" }}>
                {previewFile.file_type?.startsWith("image/") ? (
                  <img src={previewFile.url} alt="" className="max-h-80 object-contain" />
                ) : (
                  <div className="py-20 px-32 flex flex-col items-center gap-3">
                    {getFileIcon(previewFile.file_type)}
                    <span className="text-xs font-semibold">{previewFile.name}</span>
                  </div>
                )}
              </div>

              <div className="w-full space-y-2.5 text-left bg-card p-4 rounded-xl border" style={{ borderColor: "var(--border)" }}>
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <span className="text-muted-foreground block text-[10px] font-bold uppercase tracking-wider">File Size</span>
                    <span className="font-semibold">{previewFile.file_size ? formatFileSize(previewFile.file_size) : "—"}</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground block text-[10px] font-bold uppercase tracking-wider">File Type</span>
                    <span className="font-semibold">{previewFile.file_type || "Unknown"}</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground block text-[10px] font-bold uppercase tracking-wider">Storage Path</span>
                    <span className="font-mono">{previewFile.file_path}</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground block text-[10px] font-bold uppercase tracking-wider">Created Date</span>
                    <span className="font-semibold">{formatDate(previewFile.created_at)}</span>
                  </div>
                </div>

                <div className="pt-3 border-t flex gap-2" style={{ borderColor: "var(--border)" }}>
                  <button
                    onClick={() => handleCopy(previewFile.url)}
                    className="cc-btn cc-btn-primary flex-1 gap-1.5"
                  >
                    <Copy className="h-4 w-4" /> Copy Public Asset URL
                  </button>
                  <button
                    onClick={() => handleDelete(previewFile)}
                    className="cc-btn cc-btn-danger gap-1.5"
                  >
                    <Trash2 className="h-4 w-4" /> Delete Asset
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
