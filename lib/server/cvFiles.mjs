import { PDFDocument } from "pdf-lib";
import { cvBucket, maxCvBytes } from "../cv.mjs";

export async function validateCvFile(file) {
  if (!(file instanceof File) || !file.size) return "Pilih berkas PDF.";
  if (file.size > maxCvBytes) return "Ukuran CV maksimal 4 MB.";
  if (!/\.pdf$/i.test(file.name) || !["application/pdf", "application/octet-stream", ""].includes(file.type)) {
    return "CV harus berupa PDF.";
  }
  const invalid = "PDF rusak atau terkunci. Ekspor ulang tanpa kata sandi.";
  const bytes = Buffer.from(await file.arrayBuffer());
  if (!bytes.subarray(0, 5).equals(Buffer.from("%PDF-")) || !/%%EOF\s*$/.test(bytes.subarray(-1024).toString("latin1"))) {
    return invalid;
  }
  try {
    const pdf = await PDFDocument.load(bytes, { updateMetadata: false, throwOnInvalidObject: true });
    if (!pdf.getPages().length) return "PDF harus berisi setidaknya satu halaman.";
  } catch {
    return invalid;
  }
  return null;
}

// Provision once on the first authenticated upload. Never expose drafts in a public bucket.
export async function privateCvBucket(storage) {
  let { data, error } = await storage.getBucket(cvBucket);
  if (Number(error?.statusCode) === 404 || /bucket not found/i.test(error?.message || "")) {
    const result = await storage.createBucket(cvBucket, {
      public: false, allowedMimeTypes: ["application/pdf"], fileSizeLimit: maxCvBytes,
    });
    if (result.error && Number(result.error.statusCode) !== 409) throw result.error;
    ({ data, error } = await storage.getBucket(cvBucket));
  }
  if (error || data?.public !== false) throw error || new Error("CV storage must be private");
  return storage.from(cvBucket);
}
