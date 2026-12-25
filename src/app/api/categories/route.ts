import { db } from "@/lib/db";
import { NextRequest, NextResponse } from "next/server";

export async function GET() {
  try {
    const categories = await db.category.findMany({
      orderBy: { sortOrder: "asc" },
    });
    return NextResponse.json(categories);
  } catch (error) {
    console.error("Error fetching categories:", error);
    return NextResponse.json(
      { error: "Помилка завантаження категорій" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const { verifyAdminAuth } = await import("@/lib/auth");
    const isAuth = await verifyAdminAuth();
    if (!isAuth) {
      return NextResponse.json({ error: "Не авторизовано" }, { status: 401 });
    }

    const body = await request.json();
    const { name, sortOrder } = body;

    if (!name || !name.trim()) {
      return NextResponse.json(
        { error: "Назва категорії обов'язкова" },
        { status: 400 }
      );
    }

    // Check for duplicate
    const existing = await db.category.findUnique({ where: { name: name.trim() } });
    if (existing) {
      return NextResponse.json(
        { error: "Категорія з такою назвою вже існує" },
        { status: 409 }
      );
    }

    const category = await db.category.create({
      data: {
        name: name.trim(),
        sortOrder: sortOrder ?? 0,
      },
    });

    return NextResponse.json(category, { status: 201 });
  } catch (error) {
    console.error("Error creating category:", error);
    return NextResponse.json(
      { error: "Помилка створення категорії" },
      { status: 500 }
    );
  }
}
