import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

// GET /api/reviews — get approved reviews (public)
export async function GET(req: NextRequest) {
  try {
    const admin = req.nextUrl.searchParams.get("admin");

    if (admin === "all") {
      // Admin: get ALL reviews (including unapproved)
      const reviews = await db.review.findMany({
        orderBy: { createdAt: "desc" },
      });
      return NextResponse.json(reviews);
    }

    // Public: only approved
    const reviews = await db.review.findMany({
      where: { approved: true },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json(reviews);
  } catch (error) {
    console.error("Reviews fetch error:", error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

// POST /api/reviews — submit a new review (public)
export async function POST(req: NextRequest) {
  try {
    const { name, text, rating } = await req.json();

    if (!name || !text || !rating) {
      return NextResponse.json({ error: "Всі поля обов'язкові" }, { status: 400 });
    }

    if (name.length > 100) {
      return NextResponse.json({ error: "Ім'я занадто довге" }, { status: 400 });
    }

    if (text.length > 1000) {
      return NextResponse.json({ error: "Відгук занадто довгий" }, { status: 400 });
    }

    if (rating < 1 || rating > 5) {
      return NextResponse.json({ error: "Оцінка від 1 до 5" }, { status: 400 });
    }

    const review = await db.review.create({
      data: {
        name: name.trim(),
        text: text.trim(),
        rating: Number(rating),
        approved: false, // needs moderation
      },
    });

    return NextResponse.json({ 
      success: true, 
      message: "Дякуємо за відгук! Він з'явиться на сайті після модерації.",
      review 
    });
  } catch (error) {
    console.error("Review create error:", error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
