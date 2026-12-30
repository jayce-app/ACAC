import { useCallback, useRef, useState } from "react";
import { Link } from "react-router-dom";
import heic2any from "heic2any";
import { uploadProjectPhoto } from "../lib/projectPhotos";
import "./MediaConverter.css";

type QueueItem = {
  id: string;
  name: string;
  status: "queued" | "converting" | "uploading" | "done" | "error";
  src?: string;
  error?: string;
};

const HEIC_TYPES = new Set([
  "image/heic",
  "image/heif",
  "image/heic-sequence",
  "image/heif-sequence",
]);

function isHeicFile(file: File): boolean {
  if (HEIC_TYPES.has(file.type.toLowerCase())) return true;
  return /\.(heic|heif)$/i.test(file.name);
}

function jpgName(original: string): string {
  return original.replace(/\.(heic|heif|jpe?g|png|webp)$/i, "") + ".jpg";
}

async function fileToJpegBlob(file: File): Promise<Blob> {
  if (isHeicFile(file)) {
    const result = await heic2any({
      blob: file,
      toType: "image/jpeg",
      quality: 0.88,
    });
    return Array.isArray(result) ? result[0] : result;
  }

  if (/^image\/(jpeg|png|webp)$/i.test(file.type) || /\.(jpe?g|png|webp)$/i.test(file.name)) {
    return file;
  }

  throw new Error("Use HEIC, JPG, PNG, or WebP");
}

export function MediaConverter() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [items, setItems] = useState<QueueItem[]>([]);
  const [banner, setBanner] = useState("");

  const patchItem = useCallback((id: string, patch: Partial<QueueItem>) => {
    setItems((prev) => prev.map((item) => (item.id === id ? { ...item, ...patch } : item)));
  }, []);

  const processFiles = useCallback(
    async (fileList: FileList | File[]) => {
      const files = Array.from(fileList);
      if (!files.length) return;

      setBusy(true);
      setBanner("");
      const seeded: QueueItem[] = files.map((file, i) => ({
        id: `${file.name}-${file.size}-${file.lastModified}-${i}`,
        name: jpgName(file.name),
        status: "queued",
      }));
      setItems(seeded);

      let uploaded = 0;
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const id = seeded[i]!.id;
        try {
          patchItem(id, { status: "converting" });
          const blob = await fileToJpegBlob(file);
          patchItem(id, { status: "uploading" });
          const photo = await uploadProjectPhoto(jpgName(file.name), blob);
          patchItem(id, { status: "done", src: photo.thumb || photo.src });
          uploaded += 1;
        } catch (err) {
          patchItem(id, {
            status: "error",
            error: err instanceof Error ? err.message : "Failed",
          });
        }
      }

      setBanner(
        uploaded > 0
          ? `${uploaded} photo${uploaded === 1 ? "" : "s"} added to Projects.`
          : "No photos were uploaded.",
      );

      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    },
    [patchItem],
  );

  return (
    <div className="media-converter">
      <h2 id="media-converter-title">Add project photos</h2>
      <p>
        Drop job photos here (HEIC from iPhone is fine). They convert in your browser and appear on
        the Projects page for every visitor.
      </p>

      <div
        className={dragOver ? "media-converter__bucket is-dragover" : "media-converter__bucket"}
        onDragEnter={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          if (!busy) void processFiles(e.dataTransfer.files);
        }}
      >
        <p className="media-converter__bucket-title">
          {busy ? "Uploading…" : "Drop photos here"}
        </p>
        <p className="media-converter__bucket-sub">or</p>
        <label className="media-converter__pick">
          <input
            ref={inputRef}
            type="file"
            accept="image/heic,image/heif,image/jpeg,image/png,image/webp,.heic,.heif,.jpg,.jpeg,.png,.webp"
            multiple
            disabled={busy}
            onChange={(e) => {
              if (e.target.files) void processFiles(e.target.files);
            }}
          />
          Choose from phone
        </label>
      </div>

      {banner ? (
        <p className="media-converter__banner" role="status">
          {banner} <Link to="/projects">Open Projects</Link>
        </p>
      ) : (
        <p className="media-converter__hint">
          After upload, check <Link to="/projects">Projects</Link> to confirm the photos are live.
        </p>
      )}

      {items.length > 0 ? (
        <ul className="media-converter__list">
          {items.map((item) => (
            <li key={item.id} className="media-converter__item">
              {item.src ? (
                <img src={item.src} alt="" className="media-converter__thumb" />
              ) : (
                <span className="media-converter__thumb media-converter__thumb--empty" />
              )}
              <div className="media-converter__meta">
                <span className="media-converter__name">{item.name}</span>
                <span
                  className={
                    item.status === "error"
                      ? "media-converter__error"
                      : "media-converter__status"
                  }
                >
                  {item.status === "queued" && "Queued"}
                  {item.status === "converting" && "Converting…"}
                  {item.status === "uploading" && "Saving to Projects…"}
                  {item.status === "done" && "On Projects"}
                  {item.status === "error" && (item.error || "Error")}
                </span>
              </div>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
