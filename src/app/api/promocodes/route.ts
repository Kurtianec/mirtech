import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { verifyAdminAuth } from "@/lib/auth";

// GET /api/promocodes — list all (admin) or active (public)
export async function GET(request: NextRequest) {
  const isAdmin = await verifyAdminAuth();
  

  if (isAdmin) {
    const codes = await db.promoCode.findMany({
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json(codes);
  }

  // Public: only return active, non-expired codes (limited info)
  const now = new Date();
  const codes = await db.promoCode.findMany({
    where: {
      active: true,
      OR: [{ expiresAt: null }, { expiresAt: { gt: now } }],
    },
    select: { code: true, discountPercent: true },
  });
  return NextResponse.json(codes);
}

// POST /api/promocodes — create new promo code (admin only)
export async function POST(request: NextRequest) {
  const isAdmin = await verifyAdminAuth();
  if (!isAdmin) {
    return NextResponse.json({ error: "Не авторизовано" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { code, discountPercent, maxUses, expiresAt } = body;

    if (!code || !discountPercent) {
      return NextResponse.json(
        { error: "Код та відсоток знижки обов'язкові" },
        { status: 400 }
      );
    }

    if (discountPercent < 1 || discountPercent > 99) {
      return NextResponse.json(
        { error: "Відсоток знижки має бути від 1 до 99" },
        { status: 400 }
      );
    }

    const existing = await db.promoCode.findUnique({
      where: { code: code.toUpperCase() },
    });
    if (existing) {
      return NextResponse.json(
        { error: "Промокод з таким кодом вже існує" },
        { status: 400 }
      );
    }

    const promoCode = await db.promoCode.create({
      data: {
        code: code.toUpperCase().trim(),
        discountPercent: Number(discountPercent),
        maxUses: Number(maxUses) || 0,
        expiresAt: expiresAt ? new Date(expiresAt) : null,
      },
    });

    return NextResponse.json(promoCode);
  } catch (error) {
    console.error("PromoCode create error:", error);
    return NextResponse.json(
      { error: "Помилка створення промокоду" },
      { status: 500 }
    );
  }
}

// DELETE /api/promocodes?id=xxx — delete promo code (admin only)
export async function DELETE(request: NextRequest) {
  const isAdmin = await verifyAdminAuth();
  if (!isAdmin) {
    return NextResponse.json({ error: "Не авторизовано" }, { status: 401 });
  }

  const id = request.nextUrl.searchParams.get("id");
  if (!id) {
    return NextResponse.json(
      { error: "ID промокоду обов'язковий" },
      { status: 400 }
    );
  }

  try {
    await db.promoCode.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json(
      { error: "Промокод не знайдено" },
      { status: 404 }
    );
  }
}

// PATCH /api/promocodes?id=xxx — toggle active status
export async function PATCH(request: NextRequest) {
  const isAdmin = await verifyAdminAuth();
  if (!isAdmin) {
    return NextResponse.json({ error: "Не авторизовано" }, { status: 401 });
  }

  const id = request.nextUrl.searchParams.get("id");
  if (!id) {
    return NextResponse.json(
      { error: "ID промокоду обов'язковий" },
      { status: 400 }
    );
  }

  try {
    const body = await request.json();
    const promoCode = await db.promoCode.update({
      where: { id },
      data: { active: body.active },
    });
    return NextResponse.json(promoCode);
  } catch {
    return NextResponse.json(
      { error: "Промокод не знайдено" },
      { status: 404 }
    );
  }
}
