import { NextResponse } from "next/server";
import sharp from "sharp";
import { ADMIN_COOKIE_NAME, verifyAdminToken } from "@/lib/adminAuth";
import { PORTFOLIO_BUCKET, MAX_IMAGE_BYTES } from "@/lib/portfolioImages.mjs";
import { createPortfolioClient } from "@/lib/server/portfolioRepository";

const json = (data, status = 200) => NextResponse.json(data, { status });
const extensions = { jpeg: "jpg", png: "png", webp: "webp", gif: "gif", heif: "avif" };
const mediaTypes = { jpg: "image/jpeg", png: "image/png", webp: "image/webp", gif: "image/gif", avif: "image/avif" };

export async function POST(request) {
  if (!(await verifyAdminToken(request.cookies.get(ADMIN_COOKIE_NAME)?.value))) {
    return json({ error: "Sesi admin berakhir. Silakan masuk kembali." }, 401);
  }
  const client = createPortfolioClient();
  if (!client) return json({ error: "Storage belum dikonfigurasi." }, 503);
  if (Number(request.headers.get("content-length")) > MAX_IMAGE_BYTES + 16384) {
    return json({ error: "Ukuran gambar maksimal 4 MB." }, 413);
  }
  const form = await request.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File) || !file.size) return json({ error: "Pilih satu gambar." }, 400);
  if (file.size > MAX_IMAGE_BYTES) return json({ error: "Ukuran gambar maksimal 4 MB." }, 413);

  const bytes = Buffer.from(await file.arrayBuffer());
  const metadata = await sharp(bytes, { limitInputPixels: 24_000_000 }).metadata().catch(() => null);
  let extension = extensions[metadata?.format];
  if (!extension || metadata.width * metadata.height > 24_000_000 || metadata.format === "heif" && metadata.compression !== "av1") {
    return json({ error: "Gunakan gambar JPG, PNG, WebP, GIF, atau AVIF berukuran maksimal 24 megapiksel." }, 415);
  }

  let output=bytes;
  if((metadata.pages || 1)===1){
    const webp=await sharp(bytes,{limitInputPixels:24_000_000}).rotate()
      .resize({width:2400,height:2400,fit:"inside",withoutEnlargement:true})
      .webp({quality:88,smartSubsample:true}).toBuffer().catch(()=>null);
    if(!webp)return json({error:"Gambar tidak bisa dibaca. Ekspor ulang berkasnya."},415);
    if(webp.length<bytes.length){output=webp;extension="webp";}
  }
  const path = `uploads/${crypto.randomUUID()}.${extension}`;
  const bucket = client.storage.from(PORTFOLIO_BUCKET);
  const { error } = await bucket.upload(path, output, { contentType: mediaTypes[extension], cacheControl: "31536000" });
  if (error) {
    console.error("Admin image upload", error);
    return json({ error: "Gambar gagal diunggah. Coba lagi." }, 503);
  }
  return json({ url: bucket.getPublicUrl(path).data.publicUrl }, 201);
}
