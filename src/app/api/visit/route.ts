import { db } from "@/lib/db";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const { page, referrer, userAgent } = await request.json();

    if (!page) {
      return NextResponse.json(
        { error: "Page is required" },
        { status: 400 }
      );
    }

    await db.visit.create({
      data: {
        page: page as string,
        referrer: (referrer as string) || null,
        userAgent: (userAgent as string) || null,
      },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error recording visit:", error);
    return NextResponse.json(
      { error: "Помилка запису візиту" },
      { status: 500 }
    );
  }
}
