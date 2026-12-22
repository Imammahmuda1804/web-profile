import { NextResponse } from "next/server";
import { ADMIN_COOKIE_NAME, verifyAdminToken } from "@/lib/adminAuth";
import { defaultPortfolioData } from "@/data/portfolio";
import { revisionSchema, validatePortfolio, mergePortfolio } from "@/lib/portfolioSchema.mjs";
import { createPortfolioClient, loadPortfolio, persistPortfolio } from "@/lib/server/portfolioRepository";
import { referencedObjects, removeObsoleteAssets } from "@/lib/server/portfolioAssets";
import { history, localTraffic, readCounts, restoreVersion } from "@/lib/server/studioRecords";

const json = (data, status = 200) => NextResponse.json(data, {
  status, headers: { "Cache-Control": "no-store" },
});

async function authorizedClient(request) {
  const token = request.cookies.get(ADMIN_COOKIE_NAME)?.value;
  if (!(await verifyAdminToken(token))) return { error: json({ error: "Sesi admin berakhir. Silakan masuk kembali." }, 401) };
  const client = createPortfolioClient();
  return client ? { client } : { error: json({ error: "Penyimpanan CMS belum dikonfigurasi." }, 503) };
}

export async function GET(request) {
  const { client, error } = await authorizedClient(request);
  if (error) return error;
  try {
    const revision=request.nextUrl.searchParams.get("restore");
    if(revision) {
      if(!revisionSchema.safeParse(revision).success) return json({error:"Revisi tidak valid."},400);
      const data=await restoreVersion(client,revision);
      if(!data) return json({error:"Revisi tidak tersedia."},404);
      const draft=validatePortfolio(mergePortfolio(defaultPortfolioData,data));
      return draft.success?json({portfolio:draft.data}):json({error:"Revisi ini tidak cocok dengan format editor."},422);
    }
    if(request.nextUrl.searchParams.has("studio")) {
      const [versions,counts]=await Promise.all([history(client),readCounts(client).catch(()=>null)]);
      return json({versions,counts,localTraffic});
    }
    return json(await loadPortfolio(client,false,true));
  } catch (cause) {
    console.error("Admin portfolio read", cause);
    return json({ error: "Konten gagal dimuat. Coba lagi." }, 503);
  }
}

async function write(request, reset = false) {
  const { client, error } = await authorizedClient(request);
  if (error) return error;
  const body = await request.json().catch(() => null);
  const revision = revisionSchema.safeParse(body?.revision);
  const content = validatePortfolio(reset ? defaultPortfolioData : body?.portfolio);
  if (!revision.success || !content.success) {
    const issue = content.error?.issues[0];
    return json({ error: issue
      ? `Periksa ${issue.path.join(".") || "data portofolio"}: ${issue.message}`
      : "Versi data tidak valid. Muat ulang editor." }, 400);
  }
  const conflict = () => json({ error: "Konten sudah diperbarui di sesi lain. Salin draf yang ingin dipertahankan, lalu muat ulang editor." }, 409);

  try {
    const previous = await loadPortfolio(client, true);
    if (previous.revision !== revision.data) return conflict();
    const used = referencedObjects(content.data);
    if (previous.retiredAssets.some((path) => used.has(path))) {
      return json({ error: "Salah satu berkas sudah dilepas dari publikasi. Unggah lagi untuk menggunakannya kembali." }, 409);
    }
    // The database archives the previous publication atomically with the revision update.
    const versions=await history(client,true,previous);
    const released=versions ? versions.slice(7) : [previous.portfolio];
    const retained=versions ? [previous.portfolio,...versions.slice(0,7)] : [];
    for(const doc of retained) for(const path of referencedObjects(doc)) used.add(path);
    const obsolete = released.flatMap(doc=>[...referencedObjects(doc)]).filter(path=>!used.has(path) && !previous.retiredAssets.includes(path));
    const next = await persistPortfolio(client, content.data, revision.data, [...previous.retiredAssets, ...obsolete]);
    if (!next) return conflict();

    let warning=versions?undefined:"Konten tersimpan. Riwayat akan aktif setelah migrasi studio di Supabase.";
    try {
      await removeObsoleteAssets(client, obsolete);
    } catch (cause) {
      console.error("Portfolio asset cleanup", cause);
      warning = "Konten tersimpan. Sebagian berkas lama masih tersimpan di Storage.";
    }
    return json({ portfolio: content.data, revision: next, warning });
  } catch (cause) {
    console.error("Admin portfolio save", cause);
    return json({ error: "Konten gagal disimpan. Draf masih tersedia di editor." }, 503);
  }
}

export const PUT = (request) => write(request);
export const DELETE = (request) => write(request, true);
