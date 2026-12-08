import "server-only";

import { imageObjectPath, PORTFOLIO_BUCKET } from "@/lib/portfolioImages.mjs";

export function referencedObjects(data) {
  const urls = [data.profile.photo, ...data.projects.flatMap((project) => project.images || []),
    ...data.techStack.map((item) => item.image), ...data.socialLinks.map((item) => item.image),
    ...data.certifications.flatMap((item) => [item.image, item.appendixImage])];
  return new Set(urls.map(imageObjectPath).filter(Boolean));
}

export async function removeObsoleteImages(client, obsolete) {
  if (obsolete.length === 0) return;
  const { error } = await client.storage.from(PORTFOLIO_BUCKET).remove(obsolete);
  if (error) throw error;
}
