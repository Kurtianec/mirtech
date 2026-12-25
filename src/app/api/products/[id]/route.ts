import { db } from "@/lib/db";
import { productUpdateSchema } from "@/lib/product-validation";
import { verifyAdminAuth } from "@/lib/auth";
import { Prisma } from "@prisma/client";
import { NextRequest, NextResponse } from "next/server";

export async function GET(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const product = await db.product.findUnique({ where: { id } });
    if (!product) return NextResponse.json({ error: "Товар не знайдено" }, { status: 404 });
    return NextResponse.json(product, { headers: { "Cache-Control": "public, s-maxage=30, stale-while-revalidate=120" } });
  } catch (error) {
    console.error("Error fetching product:", error);
    return NextResponse.json({ error: "Помилка завантаження товару" }, { status: 500 });
  }
}

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    if (!(await verifyAdminAuth())) return NextResponse.json({ error: "Не авторизовано" }, { status: 401 });
    const parsed = productUpdateSchema.safeParse(await request.json());
    if (!parsed.success) return NextResponse.json({ error: "Перевірте правильність заповнення полів", details: parsed.error.flatten() }, { status: 400 });
    const { id } = await params;
    const data = parsed.data;
    const product = await db.product.update({
      where: { id },
      data: {
        ...data,
        processor: data.processor === "" ? null : data.processor,
        ram: data.ram === "" ? null : data.ram,
        storage: data.storage === "" ? null : data.storage,
        year: data.year === "" ? null : data.year,
        imageUrl: data.imageUrl === "" ? null : data.imageUrl,
      },
    });
    return NextResponse.json(product);
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") {
      return NextResponse.json({ error: "Товар не знайдено" }, { status: 404 });
    }
    console.error("Error updating product:", error);
    return NextResponse.json({ error: "Помилка оновлення товару" }, { status: 500 });
  }
}

export async function DELETE(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    if (!(await verifyAdminAuth())) return NextResponse.json({ error: "Не авторизовано" }, { status: 401 });
    const { id } = await params;
    await db.product.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") {
      return NextResponse.json({ error: "Товар не знайдено" }, { status: 404 });
    }
    console.error("Error deleting product:", error);
    return NextResponse.json({ error: "Помилка видалення товару" }, { status: 500 });
  }
}
