import { createHash, timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { ADMIN_COOKIE_NAME, createAdminToken } from "@/lib/adminAuth";
import { isAdminLoginConfigured } from "@/lib/server/adminConfiguration";
import { createPortfolioClient } from "@/lib/server/portfolioRepository";

const hash = (value) => createHash("sha256").update(value).digest();
const json = (body, status = 200, headers = {}) => NextResponse.json(body, {
  status, headers: { "Cache-Control": "no-store", ...headers },
});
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
    const { data: allowed, error } = await client.rpc("record_portfolio_login_attempt", { client: clientKey });
    if (error) throw error;
    if (!allowed) return json({ error: "Terlalu banyak percobaan. Coba lagi dalam 15 menit." }, 429, { "Retry-After": "900" });

    const { password } = (await request.json().catch(() => null)) || {};
    if (typeof password !== "string" || !password || password.length > 1024 ||
        !timingSafeEqual(hash(password), hash(process.env.ADMIN_PASSWORD))) {
      return json({ error: "Password salah." }, 401);
    }

    const { error: cleanupError } = await client.from("portfolio_login_attempts").delete().eq("client_key", clientKey);
    if (cleanupError) console.error("Admin login counter cleanup", cleanupError.message);

    const response = json({ ok: true });
    response.cookies.set(ADMIN_COOKIE_NAME, await createAdminToken(), {
      httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production",
      path: "/", maxAge: 60 * 60 * 12,
    });
    return response;
  } catch (error) {
    console.error("Admin login unavailable", error);
    return json({ error: "Login sedang tidak tersedia. Coba lagi." }, 503);
  }
}
