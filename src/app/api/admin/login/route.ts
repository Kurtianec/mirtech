import { createHash } from "node:crypto";
import { checkPassword, createAdminSession, getSessionCookieName, getSessionDuration } from "@/lib/auth";
import { db } from "@/lib/db";
import { NextRequest, NextResponse } from "next/server";

const WINDOW_MS = 15 * 60 * 1000;
const MAX_ATTEMPTS = 5;

export async function POST(request: NextRequest) {
  try {
    const origin = request.headers.get("origin");
    if (origin && origin !== request.nextUrl.origin) {
      return NextResponse.json({ error: "Недійсний запит" }, { status: 403 });
    }

    const body: unknown = await request.json();
    const password = typeof body === "object" && body !== null && "password" in body
      ? (body as { password?: unknown }).password
      : null;
    if (typeof password !== "string" || password.length > 256 || !password) {
      return NextResponse.json({ error: "Невірний пароль" }, { status: 401 });
    }

    const forwardedFor = request.headers.get("x-forwarded-for")?.split(",").at(-1)?.trim();
    const ip = request.headers.get("x-real-ip") || forwardedFor || "unknown";
    const ipHash = createHash("sha256").update(ip).digest("hex");
    const cutoff = new Date(Date.now() - WINDOW_MS);

    await db.adminLoginAttempt.deleteMany({ where: { createdAt: { lt: cutoff } } });
    const attempts = await db.adminLoginAttempt.count({
      where: { ipHash, createdAt: { gte: cutoff } },
    });
    if (attempts >= MAX_ATTEMPTS) {
      return NextResponse.json({ error: "Забагато спроб. Спробуйте через 15 хвилин." }, { status: 429 });
    }

    if (!checkPassword(password)) {
      await db.adminLoginAttempt.create({ data: { ipHash } });
      return NextResponse.json({ error: "Невірний пароль" }, { status: 401 });
    }

    await db.adminLoginAttempt.deleteMany({ where: { ipHash } });
    await db.adminSession.deleteMany({ where: { expiresAt: { lt: new Date() } } });
    const token = await createAdminSession();
    const response = NextResponse.json({ success: true });
    response.cookies.set(getSessionCookieName(), token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: getSessionDuration() / 1000,
      path: "/",
    });
    return response;
  } catch (error) {
    console.error("Admin login failed:", error);
    return NextResponse.json({ error: "Помилка авторизації" }, { status: 500 });
  }
}
