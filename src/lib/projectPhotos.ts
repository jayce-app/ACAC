import { isSupabaseConfigured, supabase } from "./supabase";
import type { ProjectMedia } from "../data/projects";

export const PROJECT_PHOTOS_BUCKET = "project-photos";
export const PROJECT_PHOTOS_TABLE = "project_photos";

export type ProjectPhotoRow = {
  id: string;
  src: string;
  thumb_src: string;
  title: string;
  storage_path: string;
  thumb_path: string;
  created_at?: string;
};

export function thumbForSrc(src: string, thumbSrc?: string): string {
  if (thumbSrc) return thumbSrc;
  if (src.startsWith("/projects/") && !src.includes("/thumbs/")) {
    const file = src.split("/").pop() ?? "";
    const stem = file.replace(/\.[^.]+$/, "");
    if (stem) return `/projects/thumbs/${stem}.jpg`;
  }
  return src;
}

export function photoAlt(item: Pick<ProjectMedia, "title" | "summary">): string {
  const title = item.title.trim();
  const generic =
    !title ||
    /^img[\s-]?\d+/i.test(title) ||
    /^\d[\d\s-]*$/.test(title) ||
    /^work collage/i.test(title) ||
    /^[0-9a-f]{8,}(?:[\s-][0-9a-f]{4,})+/i.test(title) ||
    /^\d{8,}/.test(title);
  if (!generic) {
    return `${title} — TX Ropers Construction project in Southeast Texas`;
  }
  return "TX Ropers Construction project photo from a job in Southeast Texas";
}

export async function loadRemoteProjectPhotos(): Promise<ProjectMedia[]> {
  if (!isSupabaseConfigured || !supabase) return [];
  const { data, error } = await supabase
    .from(PROJECT_PHOTOS_TABLE)
    .select("id, src, thumb_src, title, storage_path, thumb_path, created_at")
    .order("created_at", { ascending: false });
  if (error || !data) return [];
  return (data as ProjectPhotoRow[]).map((row) => ({
    id: row.id,
    title: row.title || "Project photo",
    category: "Jobsite",
    location: "Southeast Texas",
    summary: "Project photo added by TX Ropers Construction.",
    type: "image" as const,
    src: row.src,
    thumb: row.thumb_src,
  }));
}

function canvasToJpeg(canvas: HTMLCanvasElement, quality: number): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("JPEG encode failed"))),
      "image/jpeg",
      quality,
    );
  });
}

async function blobToBitmap(blob: Blob): Promise<ImageBitmap> {
  return createImageBitmap(blob);
}

export async function jpegVariants(source: Blob): Promise<{ full: Blob; thumb: Blob }> {
  const bitmap = await blobToBitmap(source);
  const fullCanvas = document.createElement("canvas");
  const maxFull = 1800;
  const fullScale = Math.min(1, maxFull / Math.max(bitmap.width, bitmap.height));
  fullCanvas.width = Math.max(1, Math.round(bitmap.width * fullScale));
  fullCanvas.height = Math.max(1, Math.round(bitmap.height * fullScale));
  const fullCtx = fullCanvas.getContext("2d");
  if (!fullCtx) throw new Error("Canvas unavailable");
  fullCtx.drawImage(bitmap, 0, 0, fullCanvas.width, fullCanvas.height);

  const thumbCanvas = document.createElement("canvas");
  const maxThumb = 480;
  const thumbScale = Math.min(1, maxThumb / Math.max(bitmap.width, bitmap.height));
  thumbCanvas.width = Math.max(1, Math.round(bitmap.width * thumbScale));
  thumbCanvas.height = Math.max(1, Math.round(bitmap.height * thumbScale));
  const thumbCtx = thumbCanvas.getContext("2d");
  if (!thumbCtx) throw new Error("Canvas unavailable");
  thumbCtx.drawImage(bitmap, 0, 0, thumbCanvas.width, thumbCanvas.height);
  bitmap.close();

  return {
    full: await canvasToJpeg(fullCanvas, 0.82),
    thumb: await canvasToJpeg(thumbCanvas, 0.7),
  };
}

export async function uploadProjectPhoto(fileName: string, source: Blob): Promise<ProjectMedia> {
  if (!supabase) throw new Error("Photo storage is not configured.");
  const { data: sessionData } = await supabase.auth.getSession();
  if (!sessionData.session) throw new Error("Sign in to upload photos.");

  const { full, thumb } = await jpegVariants(source);
  const id = crypto.randomUUID();
  const safe = fileName
    .replace(/\.[^.]+$/, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60) || "project-photo";
  const storagePath = `${id}/${safe}.jpg`;
  const thumbPath = `${id}/${safe}-thumb.jpg`;

  const fullUpload = await supabase.storage
    .from(PROJECT_PHOTOS_BUCKET)
    .upload(storagePath, full, { contentType: "image/jpeg", upsert: false });
  if (fullUpload.error) throw new Error(fullUpload.error.message);

  const thumbUpload = await supabase.storage
    .from(PROJECT_PHOTOS_BUCKET)
    .upload(thumbPath, thumb, { contentType: "image/jpeg", upsert: false });
  if (thumbUpload.error) {
    await supabase.storage.from(PROJECT_PHOTOS_BUCKET).remove([storagePath]);
    throw new Error(thumbUpload.error.message);
  }

  const src = supabase.storage.from(PROJECT_PHOTOS_BUCKET).getPublicUrl(storagePath).data.publicUrl;
  const thumbSrc = supabase.storage.from(PROJECT_PHOTOS_BUCKET).getPublicUrl(thumbPath).data.publicUrl;
  const title = safe.replace(/-/g, " ");

  const { error } = await supabase.from(PROJECT_PHOTOS_TABLE).insert({
    id,
    src,
    thumb_src: thumbSrc,
    title,
    storage_path: storagePath,
    thumb_path: thumbPath,
  });
  if (error) {
    await supabase.storage.from(PROJECT_PHOTOS_BUCKET).remove([storagePath, thumbPath]);
    throw new Error(error.message);
  }

  return {
    id,
    title,
    category: "Jobsite",
    location: "Southeast Texas",
    summary: "Project photo added by TX Ropers Construction.",
    type: "image",
    src,
    thumb: thumbSrc,
  };
}
