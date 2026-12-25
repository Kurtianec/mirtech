import { db } from "@/lib/db";
import { productSchema } from "@/lib/product-validation";
import { verifyAdminAuth } from "@/lib/auth";
import { Prisma } from "@prisma/client";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  try {
    const params = request.nextUrl.searchParams;
    const category = params.get("category")?.trim();
    const search = params.get("search")?.trim().slice(0, 100);
    const condition = params.get("condition")?.trim();
    const availableParam = params.get("available");
    const where: Prisma.ProductWhereInput = {};

    if (category && category !== "Всі") where.category = category.slice(0, 100);
    if (condition) where.condition = condition.slice(0, 80);
    if (availableParam === "true") where.available = true;
    if (availableParam === "false") where.available = false;
    if (search) {
      where.OR = [
        { name: { contains: search, mode: "insensitive" } },
        { description: { contains: search, mode: "insensitive" } },
        { processor: { contains: search, mode: "insensitive" } },
        { category: { contains: search, mode: "insensitive" } },
      ];
    }

    const products = await db.product.findMany({
      where,
      orderBy: { createdAt: "desc" },
      take: 100,
    });
    // This endpoint is also used by the authenticated admin catalog; avoid shared CDN caching.
    return NextResponse.json(products, {
      headers: { "Cache-Control": "private, no-store" },
    });
  } catch (error) {
    console.error("Error fetching products:", error);
    return NextResponse.json({ error: "Помилка завантаження товарів" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    if (!(await verifyAdminAuth())) {
      return NextResponse.json({ error: "Не авторизовано" }, { status: 401 });
    }
    const parsed = productSchema.safeParse(await request.json());
    if (!parsed.success) {
      return NextResponse.json({ error: "Перевірте правильність заповнення полів", details: parsed.error.flatten() }, { status: 400 });
    }
    const data = parsed.data;
    const product = await db.product.create({
      data: {
        name: data.name,
        description: data.description,
        price: data.price,
        condition: data.condition,
        category: data.category,
        processor: data.processor || null,
        ram: data.ram || null,
        storage: data.storage || null,
        year: data.year || null,
        imageUrl: data.imageUrl || null,
        available: data.available ?? true,
      },
    });
    return NextResponse.json(product, { status: 201 });
  } catch (error) {
    console.error("Error creating product:", error);
    return NextResponse.json({ error: "Помилка створення товару" }, { status: 500 });
  }
}
