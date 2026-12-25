import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

// POST /api/promocodes/validate — validate and use a promo code
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { code, use: shouldUse } = body;

    if (!code) {
      return NextResponse.json(
        { error: "Код промокоду обов'язковий" },
        { status: 400 }
      );
    }

    const promoCode = await db.promoCode.findUnique({
      where: { code: code.toUpperCase().trim() },
    });

    if (!promoCode) {
      return NextResponse.json(
        { error: "Промокод не знайдено" },
        { status: 404 }
      );
    }

    if (!promoCode.active) {
      return NextResponse.json(
        { error: "Промокод неактивний" },
        { status: 400 }
      );
    }

    // Check expiry
    if (promoCode.expiresAt && new Date(promoCode.expiresAt) < new Date()) {
      return NextResponse.json(
        { error: "Термін дії промокоду закінчився" },
        { status: 400 }
      );
    }

    // Check max uses
    if (promoCode.maxUses > 0 && promoCode.usedCount >= promoCode.maxUses) {
      return NextResponse.json(
        { error: "Промокод вже використано максимальну кількість разів" },
        { status: 400 }
      );
    }

    // Increment usage count if requested
    if (shouldUse) {
      await db.promoCode.update({
        where: { id: promoCode.id },
        data: { usedCount: { increment: 1 } },
      });
    }

    return NextResponse.json({
      valid: true,
      code: promoCode.code,
      discountPercent: promoCode.discountPercent,
    });
  } catch (error) {
    console.error("PromoCode validate error:", error);
    return NextResponse.json(
      { error: "Помилка перевірки промокоду" },
      { status: 500 }
    );
  }
}
