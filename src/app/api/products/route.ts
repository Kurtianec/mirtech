import { db } from "@/lib/db";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get("category");
    const search = searchParams.get("search");
    const condition = searchParams.get("condition");
    const available = searchParams.get("available");

    const where: Record<string, unknown> = {};

    if (category && category !== "Всі") {
      where.category = category;
    }

    if (condition) {
      where.condition = condition;
    }

    if (available !== null && available !== undefined && available !== "") {
      where.available = available === "true";
    }

    const ids = searchParams.get("ids");
    if (ids) {
      where.id = { in: ids.split(",") };
    }

    if (search) {
      where.OR = [
        { name: { contains: search } },
        { description: { contains: search } },
        { processor: { contains: search } },
        { category: { contains: search } },
      ];
    }

    const products = await db.product.findMany({
      where,
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(products);
  } catch (error) {
    console.error("Error fetching products:", error);
    return NextResponse.json(
      { error: "Помилка завантаження товарів" },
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
    const { name, description, price, condition, category, processor, ram, storage, year, imageUrl, available } = body;

    if (!name || !description || price === undefined || !condition || !category) {
      return NextResponse.json(
        { error: "Заповніть всі обов'язкові поля" },
        { status: 400 }
      );
    }

    const product = await db.product.create({
      data: {
        name,
        description,
        price: Number(price),
        condition,
        category,
        processor: processor || null,
        ram: ram || null,
        storage: storage || null,
        year: year || null,
        imageUrl: imageUrl || null,
        available: available !== undefined ? available : true,
      },
    });

    return NextResponse.json(product, { status: 201 });
  } catch (error) {
    console.error("Error creating product:", error);
    return NextResponse.json(
      { error: "Помилка створення товару" },
      { status: 500 }
    );
  }
}
