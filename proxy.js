import { NextResponse } from "next/server";
import { ADMIN_COOKIE_NAME, verifyAdminToken } from "@/lib/adminAuth";

export async function proxy(request) {
  const path = request.nextUrl.pathname;
  if (path === "/cv-imam-mahmuda.pdf") {
    return NextResponse.redirect(new URL("/cv/imam-mahmuda-programmer.pdf", request.url), 308);
  }
  if (path === "/admin/login") return NextResponse.next();
  if (path === "/admin" || path.startsWith("/admin/")) {
    const token = request.cookies.get(ADMIN_COOKIE_NAME)?.value;
    return await verifyAdminToken(token) ? NextResponse.next()
      : NextResponse.redirect(new URL("/admin/login", request.url));
  }

  const english = path === "/en" || path.startsWith("/en/");
  const requested = request.nextUrl.searchParams.get("lang");
  if (requested === "en" || requested === "id") {
    const target = request.nextUrl.clone();
    target.pathname = requested === "en" && !english ? `/en${path === "/" ? "" : path}`
      : requested === "id" && english ? path.slice(3) || "/" : path;
    target.searchParams.delete("lang");
    return NextResponse.redirect(target, 308);
  }

  const headers = new Headers(request.headers);
  headers.set("x-portfolio-lang", english ? "en" : "id");
  return NextResponse.next({ request: { headers } });
}

export const config = {
  matcher: ["/", "/en/:path*", "/projects/:path*", "/admin/:path*", "/cv-imam-mahmuda.pdf"],
};
