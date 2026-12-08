export const PORTFOLIO_BUCKET = "Foto Porto";
export const IMAGE_BUCKET_PATH = "/storage/v1/object/public/Foto%20Porto/";
export const MAX_IMAGE_BYTES = 4 * 1024 * 1024;

export function storageOrigin() {
  try {
    return new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).origin;
  } catch {
    return null;
  }
}

export function imageObjectPath(value) {
  if (!value || !storageOrigin()) return null;
  try {
    const url = new URL(value);
    if (url.origin !== storageOrigin() || !url.pathname.startsWith(IMAGE_BUCKET_PATH)) return null;
    const path = decodeURIComponent(url.pathname.slice(IMAGE_BUCKET_PATH.length));
    return /^uploads\/[a-z0-9_-]+\.(?:jpe?g|png|webp|gif|avif)$/i.test(path) ? path : null;
  } catch {
    return null;
  }
}

export function isPortfolioImage(value) {
  return typeof value === "string" && (
    /^\/(?!\/)[a-z0-9_./-]+\.(?:jpe?g|png|webp|gif|avif|svg)$/i.test(value) && !value.includes("..")
    || Boolean(imageObjectPath(value))
  );
}
