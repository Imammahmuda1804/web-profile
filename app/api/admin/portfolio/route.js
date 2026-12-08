import { NextResponse } from "next/server";
import { ADMIN_COOKIE_NAME, verifyAdminToken } from "@/lib/adminAuth";
import { defaultPortfolioData } from "@/data/portfolio";
import { revisionSchema, validatePortfolio } from "@/lib/portfolioSchema.mjs";
import { createPortfolioClient, loadPortfolio, persistPortfolio } from "@/lib/server/portfolioRepository";
import { referencedObjects, removeObsoleteImages } from "@/lib/server/portfolioAssets";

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
    return json(await loadPortfolio(client));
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
      return json({ error: "Salah satu gambar sudah dilepas dari publikasi. Unggah lagi untuk menggunakannya kembali." }, 409);
    }
    const obsolete = [...referencedObjects(previous.portfolio)].filter((path) => !used.has(path));
    const next = await persistPortfolio(client, content.data, revision.data, [...previous.retiredAssets, ...obsolete]);
    if (!next) return conflict();

    let warning;
    try {
      await removeObsoleteImages(client, obsolete);
    } catch (cause) {
      console.error("Portfolio image cleanup", cause);
      warning = "Konten tersimpan. Sebagian gambar lama masih tersimpan di Storage.";
    }
    return json({ portfolio: content.data, revision: next, warning });
  } catch (cause) {
    console.error("Admin portfolio save", cause);
    return json({ error: "Konten gagal disimpan. Draf masih tersedia di editor." }, 503);
  }
}

export const PUT = (request) => write(request);
export const DELETE = (request) => write(request, true);
