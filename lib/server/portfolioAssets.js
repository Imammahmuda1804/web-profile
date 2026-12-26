import "server-only";

import { cvBucket, cvObjectName } from "@/lib/cv.mjs";
import { studioImages } from "@/lib/studioCollection.mjs";
import { imageObjectPath, PORTFOLIO_BUCKET } from "@/lib/portfolioImages.mjs";

export function referencedObjects(data) {
  const attachments=data.projects.flatMap(p=>(p.attachments||[]).map(a=>a.src));
  const urls = [...attachments,...(data.profile.cvRoles || []).map(r=>r.proofImage),data.profile.photo, data.studio?.seo?.image, ...studioImages(data.studio), ...(data.studio?.playlist || []).map(s=>s.cover), ...data.projects.flatMap((project) => project.images || []),
    ...data.projects.flatMap(project=>(project.media || []).flatMap(item=>[
      item.type==="image"?item.src:item.poster,item.src_en,item.shareImage,item.shareImage_en])),
    ...data.projects.flatMap(project=>(project.sections || []).flatMap(item=>[item.image,item.image_en])),
    ...data.projects.flatMap(project=>(project.caseStudy?.diagrams || []).flatMap(item=>[item.image,item.image_en])),
    ...(data.experiences ?? []).map((item) => item.image),
    ...data.techStack.map((item) => item.image), ...data.socialLinks.map((item) => item.image),
    ...data.certifications.flatMap((item) => [item.image, item.appendixImage])];
  const assets = new Set(urls.map(imageObjectPath).filter(Boolean));
  // Include hidden categories so that re-enabling a CV or restoring a revision still works.
  for (const path of [...attachments, data.profile.cvPath, ...(data.profile.cvRoles || []).flatMap(row => [row.path,row.path_en])]) {
    const file = cvObjectName(path);
    if (file) assets.add("cv/" + file);
  }
  return assets;
}

export async function removeObsoleteAssets(client, obsolete) {
  const images = obsolete.filter(key => key.startsWith("uploads/"));
  const files = obsolete.filter(key => key.startsWith("cv/")).map(key => key.slice(3));
  for (const [bucket, paths] of [[PORTFOLIO_BUCKET, images], [cvBucket, files]]) {
    if (!paths.length) continue;
    const { error } = await client.storage.from(bucket).remove([...new Set(paths)]);
    if (error) throw error;
  }
}
