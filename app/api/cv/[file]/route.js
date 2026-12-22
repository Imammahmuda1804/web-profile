import { ADMIN_COOKIE_NAME, verifyAdminToken } from "@/lib/adminAuth";
import { cvBucket, cvDownloadName, cvObjectName, visibleCvs } from "@/lib/cv.mjs";
import { createPortfolioClient, loadPortfolio } from "@/lib/server/portfolioRepository";

const missing = () => new Response("CV tidak tersedia.", { status: 404 });

export async function GET(request, { params }) {
  const { file } = await params;
  const path = "/api/cv/" + file;
  if (!cvObjectName(path)) return missing();
  const client = createPortfolioClient();
  if (!client) return new Response("Penyimpanan CV belum dikonfigurasi.", { status: 503 });
  try {
    const { portfolio: { profile,projects } } = await loadPortfolio(client);
    const role = visibleCvs(profile).find(row => row.path === path || row.path_en === path);
    // A signed-in editor can download a replacement to verify it before publishing.
    const attachment=projects.filter(p=>!p.draft).flatMap(p=>p.attachments || []).find(a=>a.src===path);
    if (!role && !attachment && !(await verifyAdminToken(request.cookies.get(ADMIN_COOKIE_NAME)?.value))) return missing();
    const { data, error } = await client.storage.from(cvBucket).download(file);
    if (error || !data) return missing();
    const name = attachment ? "lampiran-"+file : cvDownloadName(profile.name, role?.label || "draf");
    return new Response(data, { headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": 'attachment; filename="' + name + '"',
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    } });
  } catch {
    return new Response("CV belum dapat diunduh. Coba lagi.", { status: 503 });
  }
}
