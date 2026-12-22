import { ADMIN_COOKIE_NAME, verifyAdminToken } from "@/lib/adminAuth";
import { createPortfolioClient } from "@/lib/server/portfolioRepository";
import { isStudioMP3 } from "@/lib/studioMusic.mjs";

const limit=4194304;
const fail=(error,status)=>Response.json({error},{status});
export async function POST(request) {
  if(!(await verifyAdminToken(request.cookies.get(ADMIN_COOKIE_NAME)?.value))) return fail("Sesi admin berakhir.",401);
  const client=createPortfolioClient();
  if(!client) return fail("Storage belum dikonfigurasi.",503);
  const size=Number(request.headers.get("content-length"));
  if(!size || size>limit+16384) return fail("Ukuran musik maksimal 4 MB.",413);
  const form=await request.formData().catch(()=>null);
  const file=form?.get("file");
  if(!(file instanceof File) || file.type!=="audio/mpeg" || !file.size || file.size>limit) return fail("Pilih berkas MP3 hingga 4 MB.",415);
  const bytes=new Uint8Array(await file.arrayBuffer());
  if(!isStudioMP3(bytes)) return fail("Berkas MP3 tidak bisa dibaca. Coba ekspor ulang.",415);
  const id=crypto.randomUUID();
  const {error}=await client.storage.from("studio-music").upload(id+".mp3",bytes,{contentType:"audio/mpeg",cacheControl:"31536000"});
  if(error) return fail("Unggahan gagal. Periksa bucket studio-music di Supabase.",503);
  return Response.json({id},{status:201});
}
