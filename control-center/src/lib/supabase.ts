import { createClient } from "@supabase/supabase-js";

const supabaseUrl = (import.meta.env.VITE_SUPABASE_URL as string) || "https://swcsabvkdlaubvixnjlk.supabase.co";
const supabaseAnonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY as string) || "sb_publishable_lwWhJ44S-ogd2-vAh0fhBQ_0ift9JlA";

if (!supabaseUrl) console.warn("⚠️  VITE_SUPABASE_URL missing in .env");
if (!supabaseAnonKey) console.warn("⚠️  VITE_SUPABASE_ANON_KEY missing in .env");

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// ─── Upload a file to Supabase Storage ────────────────────────────────────────
export async function uploadFile(file: File, bucket = "media"): Promise<string> {
  const ext = file.name.split(".").pop() ?? "bin";
  const randomName = `${Date.now()}_${Math.random().toString(36).slice(2)}.${ext}`;
  const filePath = `uploads/${randomName}`;

  const { error } = await supabase.storage.from(bucket).upload(filePath, file, {
    upsert: true,
    contentType: file.type,
  });

  if (!error) {
    const { data } = supabase.storage.from(bucket).getPublicUrl(filePath);
    if (data?.publicUrl) return data.publicUrl;
  }

  // Fallback: Data URL
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

// ─── Record a file in media_files table ───────────────────────────────────────
export async function trackMediaFile(params: {
  name: string;
  filePath: string;
  fileType: string;
  fileSize: number;
  url: string;
  bucket?: string;
}) {
  await supabase.from("media_files").insert([{
    name: params.name,
    file_path: params.filePath,
    file_type: params.fileType,
    file_size: params.fileSize,
    bucket_name: params.bucket ?? "media",
    url: params.url,
  }]);
}
