import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

// POST /api/promocodes/pigeon-generate — public endpoint for pigeon/pigeon-overlay promo codes
// Restricted: only PIGEON* and LOVE* prefixes, fixed discount, limited maxUses
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { code, discountPercent, maxUses } = body;

    // Only allow PIGEON or LOVE prefixed codes from this endpoint
    if (!code || typeof code !== "string") {
      return NextResponse.json({ error: "Код обов'язковий" }, { status: 400 });
    }

    const upperCode = code.toUpperCase().trim();
    if (!upperCode.startsWith("PIGEON") && !upperCode.startsWith("LOVE")) {
      return NextResponse.json({ error: "Недійсний префікс коду" }, { status: 400 });
    }

    // Restrict discount: PIGEON max 15%, LOVE max 25%
    const discount = Number(discountPercent) || 0;
    if (upperCode.startsWith("PIGEON") && (discount < 1 || discount > 15)) {
      return NextResponse.json({ error: "Недійсний відсоток знижки" }, { status: 400 });
    }
    if (upperCode.startsWith("LOVE") && (discount < 1 || discount > 25)) {
      return NextResponse.json({ error: "Недійсний відсоток знижки" }, { status: 400 });
    }

    // Restrict maxUses: min 1, max 100
    const uses = Number(maxUses) || 1;
    if (uses < 1 || uses > 100) {
      return NextResponse.json({ error: "Недійсна кількість використань" }, { status: 400 });
    }

    // Check if code already exists (idempotent — return existing if found)
    const existing = await db.promoCode.findUnique({
      where: { code: upperCode },
    });
    if (existing) {
      return NextResponse.json(existing);
    }

    // Rate limit: max 20 pigeon codes per hour (simple check)
    const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
    const recentPigeonCodes = await db.promoCode.count({
      where: {
        code: { startsWith: upperCode.startsWith("PIGEON") ? "PIGEON" : "LOVE" },
        createdAt: { gte: oneHourAgo },
      },
    });
    if (recentPigeonCodes >= 20) {
      return NextResponse.json({ error: "Лімит вичерпано" }, { status: 429 });
    }

    const promoCode = await db.promoCode.create({
      data: {
        code: upperCode,
        discountPercent: discount,
        maxUses: uses,
        active: true,
      },
    });

    return NextResponse.json(promoCode, { status: 201 });
  } catch (error) {
    console.error("Pigeon promo generate error:", error);
    return NextResponse.json(
      { error: "Помилка створення промокоду" },
      { status: 500 }
    );
  }
}
