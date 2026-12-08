"use client";

import { useRef, useState } from "react";
import { Field } from "./EditorFields";
import { uploadAdminImage } from "@/lib/adminApi";
import { isPortfolioImage, MAX_IMAGE_BYTES } from "@/lib/portfolioImages.mjs";

export default function ImageUpload({ label = "Gambar", value, onChange, onRemove, onBusy }) {
  const input = useRef(null);
  const [error, setError] = useState("");
  const [uploading, setUploading] = useState(false);

  async function upload(event) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setError("");
    if (file.size > MAX_IMAGE_BYTES) {
      setError("Ukuran gambar maksimal 4 MB.");
      return;
    }
    setUploading(true);
    onBusy(true);
    try {
      const { url } = await uploadAdminImage(file);
      onChange(url);
    } catch (cause) {
      setError(cause.message);
    } finally {
      onBusy(false);
      setUploading(false);
    }
  }

  return (
    <div className="space-y-2">
      <Field label={label} value={value} onChange={onChange}
        hint="Gunakan path gambar lokal atau unggah JPG, PNG, WebP, GIF, atau AVIF." />
      <input ref={input} type="file" accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
        hidden onChange={upload} aria-label={`Pilih file untuk ${label}`} />
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" className="admin-button" disabled={uploading} onClick={() => input.current?.click()}>
          {uploading ? "Mengunggah…" : "Unggah gambar"}
        </button>
        {onRemove && <button type="button" className="admin-button" onClick={onRemove}>Lepas gambar</button>}
        {isPortfolioImage(value) && (
          // eslint-disable-next-line @next/next/no-img-element -- Small preview supports uncommitted URL values.
          <img src={value} alt="" width={48} height={48} className="size-12 rounded object-cover" />
        )}
      </div>
      {error && <p role="alert" className="text-sm text-red-400">{error}</p>}
    </div>
  );
}
