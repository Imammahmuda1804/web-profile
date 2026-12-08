import { createHash, timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { ADMIN_COOKIE_NAME, createAdminToken } from "@/lib/adminAuth";
import { isAdminLoginConfigured } from "@/lib/server/adminConfiguration";
import { createPortfolioClient } from "@/lib/server/portfolioRepository";

const hash = (value) => createHash("sha256").update(value).digest();
const json = (body, status = 200, headers = {}) => NextResponse.json(body, {
  status, headers: { "Cache-Control": "no-store", ...headers },
});
const missingSchemaCodes = new Set(["PGRST202", "PGRST205", "42P01", "42883"]);
export function GET() {
  return json({ configured: isAdminLoginConfigured() });
}

export async function POST(request) {
  const client = isAdminLoginConfigured() ? createPortfolioClient() : null;
  if (!client) return json({ error: "Login admin belum dikonfigurasi." }, 503);

  // Only use a header whose value the reverse proxy sets and sanitizes.
  const ipHeader = process.env.ADMIN_CLIENT_IP_HEADER;
  const clientKey = hash((ipHeader && request.headers.get(ipHeader)) || "default").toString("hex");

  try {
    const { data: allowed, error, status } = await client.rpc("record_portfolio_login_attempt", { client: clientKey });
    if (error) {
      const missingSchema = missingSchemaCodes.has(error.code);
      console.error("Admin login rate limiter unavailable", { status, code: error.code || "none" });
      return json({ error: missingSchema
        ? "Login admin belum siap. Terapkan migrasi CMS di Supabase terlebih dahulu."
        : "Koneksi login ke Supabase bermasalah. Coba lagi." }, 503);
    }
    if (!allowed) return json({ error: "Terlalu banyak percobaan. Coba lagi dalam 15 menit." }, 429, { "Retry-After": "900" });

    const { password } = (await request.json().catch(() => null)) || {};
    if (typeof password !== "string" || !password || password.length > 1024 ||
        !timingSafeEqual(hash(password), hash(process.env.ADMIN_PASSWORD))) {
      return json({ error: "Password salah." }, 401);
    }

    const { error: cleanupError } = await client.from("portfolio_login_attempts").delete().eq("client_key", clientKey);
    if (cleanupError) console.error("Admin login counter cleanup", { code: cleanupError.code || "none" });

    const response = json({ ok: true });
    response.cookies.set(ADMIN_COOKIE_NAME, await createAdminToken(), {
      httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production",
      path: "/", maxAge: 60 * 60 * 12,
    });
    return response;
  } catch (error) {
    console.error("Admin login unavailable", { name: error instanceof Error ? error.name : "UnknownError" });
    return json({ error: "Login sedang tidak tersedia. Coba lagi." }, 503);
  }
}
