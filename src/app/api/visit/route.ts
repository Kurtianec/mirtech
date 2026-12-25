import { db } from "@/lib/db";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const body: unknown = await request.json();
    if (typeof body !== "object" || body === null || !("page" in body) || typeof body.page !== "string") {
      return NextResponse.json({ error: "Некоректна сторінка" }, { status: 400 });
    }
    const page = body.page.trim();
    if (!page.startsWith("/") || page.length > 200 || page.startsWith("//")) {
      return NextResponse.json({ error: "Некоректна сторінка" }, { status: 400 });
    }
    const referrer = "referrer" in body && typeof body.referrer === "string" ? body.referrer.slice(0, 500) : null;
    const userAgent = request.headers.get("user-agent")?.slice(0, 500) ?? null;
    await db.visit.create({ data: { page, referrer, userAgent } });
    return new NextResponse(null, { status: 204 });
  } catch (error) {
    console.error("Error recording visit:", error);
    return NextResponse.json({ error: "Помилка запису візиту" }, { status: 500 });
  }
}
