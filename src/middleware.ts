import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const PRIVATE_PREFIXES = ["/api/", "/profile", "/login", "/join", "/demands/new"];

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const response = NextResponse.next();

  if (request.method !== "GET" && request.method !== "HEAD") {
    return response;
  }

  if (PRIVATE_PREFIXES.some((p) => pathname.startsWith(p))) {
    response.headers.set("Cache-Control", "private, no-store");
    return response;
  }

  if (pathname.startsWith("/_next/")) {
    return response;
  }

  // 公开页面：允许 CDN 边缘缓存，国内 Cloudflare 节点可加速 HTML
  response.headers.set(
    "Cache-Control",
    "public, s-maxage=60, stale-while-revalidate=300",
  );
  response.headers.set("CDN-Cache-Control", "max-age=60, stale-while-revalidate=300");
  response.headers.set("Vary", "Accept-Encoding");

  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
