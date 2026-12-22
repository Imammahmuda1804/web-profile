import { ADMIN_COOKIE_NAME, verifyAdminToken } from "@/lib/adminAuth";
import { maxCvBytes } from "@/lib/cv.mjs";
import { createPortfolioClient } from "@/lib/server/portfolioRepository";
import { privateCvBucket, validateCvFile } from "@/lib/server/cvFiles.mjs";

const fail = (error, status) => Response.json({ error }, { status });

export async function POST(request) {
  if (!(await verifyAdminToken(request.cookies.get(ADMIN_COOKIE_NAME)?.value))) {
    return fail("Sesi admin berakhir. Silakan masuk kembali.", 401);
  }
  const client = createPortfolioClient();
  if (!client) return fail("Penyimpanan CV belum dikonfigurasi.", 503);
  if (Number(request.headers.get("content-length")) > maxCvBytes + 16384) {
    return fail("Ukuran CV maksimal 4 MB.", 413);
  }
  const form = await request.formData().catch(() => null);
  const file = form?.get("file");
  const problem = await validateCvFile(file);
  if (problem) return fail(problem, file?.size > maxCvBytes ? 413 : 415);
  const name = crypto.randomUUID() + ".pdf";
  try {
    const bucket = await privateCvBucket(client.storage);
    const { error } = await bucket.upload(name, await file.arrayBuffer(), {
      contentType: "application/pdf", upsert: false, cacheControl: "0",
    });
    if (error) throw error;
    return Response.json({ path: "/api/cv/" + name, fileName: file.name.slice(-240) }, { status: 201 });
  } catch (error) {
    console.error("CV upload", error?.statusCode || error?.name);
    return fail("CV gagal diunggah. Periksa akses penyimpanan portfolio-cv di Supabase.", 503);
  }
}
