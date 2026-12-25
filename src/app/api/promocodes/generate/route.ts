import { NextResponse } from "next/server";
import { db } from "@/lib/db";

// POST /api/promocodes/generate — public endpoint for pigeon promo code generation
// Creates a limited-use promo code without admin auth
export async function POST() {
  try {
    // Generate a unique code
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
    let code = "PIGEON";
    for (let i = 0; i < 4; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }

    // Check if code already exists (very unlikely but safe)
    const existing = await db.promoCode.findUnique({ where: { code } });
    if (existing) {
      // Try one more time with different suffix
      code = "PIGEON";
      for (let i = 0; i < 6; i++) {
        code += chars.charAt(Math.floor(Math.random() * chars.length));
      }
    }

    const promoCode = await db.promoCode.create({
      data: {
        code,
        discountPercent: 10,
        maxUses: 1,
        active: true,
      },
    });

    return NextResponse.json({ code: promoCode.code, discountPercent: promoCode.discountPercent });
  } catch (error) {
    console.error("PromoCode generate error:", error);
    return NextResponse.json(
      { error: "Помилка генерації промокоду" },
      { status: 500 }
    );
  }
}
