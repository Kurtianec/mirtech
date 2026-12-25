import { NextRequest, NextResponse } from "next/server";

// Routes that require admin authentication
const ADMIN_ROUTES = ["/admin/dashboard"];

// Public API routes that need basic rate limiting
const RATE_LIMITED_ROUTES = ["/api/admin/login"];

// Simple in-memory rate limiter (per IP)
const rateLimiter = new Map<string, { count: number; resetAt: number }>();

function isRateLimited(ip: string, maxRequests: number, windowMs: number): boolean {
  const now = Date.now();
  const record = rateLimiter.get(ip);

  if (!record || now > record.resetAt) {
    rateLimiter.set(ip, { count: 1, resetAt: now + windowMs });
    return false;
  }

  record.count++;
  return record.count > maxRequests;
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Rate limiting for login endpoint
  if (RATE_LIMITED_ROUTES.some(route => pathname.startsWith(route))) {
    const ip = request.headers.get("x-forwarded-for") || request.headers.get("x-real-ip") || "unknown";
    if (isRateLimited(ip, 10, 60 * 1000)) { // 10 requests per minute
      return NextResponse.json(
        { error: "Занадто багато запитів. Спробуйте пізніше." },
        { status: 429 }
      );
    }
  }

  // Protect admin dashboard routes
  if (ADMIN_ROUTES.some(route => pathname.startsWith(route))) {
    const token = request.cookies.get("mirtech_admin_token")?.value;

    if (!token) {
      // Redirect to admin login page
      const loginUrl = new URL("/admin", request.url);
      return NextResponse.redirect(loginUrl);
    }

    // Note: We can't verify the token in middleware since Prisma isn't available.
    // The client-side will still check auth and redirect if invalid.
    // This middleware prevents serving the admin page HTML to unauthenticated users.
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/admin/dashboard/:path*",
    "/api/admin/login",
  ],
};
