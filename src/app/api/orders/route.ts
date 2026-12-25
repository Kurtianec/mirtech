import { db } from "@/lib/db";
import { verifyAdminAuth } from "@/lib/auth";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  try {
    const isAuth = await verifyAdminAuth();
    if (!isAuth) {
      return NextResponse.json({ error: "Не авторизовано" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status");

    const where: Record<string, unknown> = {};
    if (status && status !== "all") {
      where.status = status;
    }

    // Dynamic re-import to get fresh Prisma client
    const { db: freshDb } = await import("@/lib/db");

    const orders = await freshDb.order.findMany({
      where,
      orderBy: { createdAt: "desc" },
    });

    const newOrdersCount = await freshDb.order.count({
      where: { status: "new" },
    });

    return NextResponse.json({ orders, newOrdersCount });
  } catch (error) {
    console.error("Error fetching orders:", error);
    return NextResponse.json(
      { error: "Помилка завантаження замовлень" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { productName, productId, productPrice, customerName, phone, contactMethod, telegram, message } = body;

    if (!productName || !customerName || !phone) {
      return NextResponse.json(
        { error: "Заповніть всі обов'язкові поля" },
        { status: 400 }
      );
    }

    // Validate phone format
    const phoneClean = phone.replace(/\s/g, "");
    const phoneRegex = /^\+380\d{9}$/;
    if (!phoneRegex.test(phoneClean)) {
      return NextResponse.json(
        { error: "Невірний формат телефону. Використовуйте формат +380XXXXXXXXX" },
        { status: 400 }
      );
    }

    if (contactMethod === "telegram" && !telegram) {
      return NextResponse.json(
        { error: "Вкажіть Telegram username" },
        { status: 400 }
      );
    }

    // Dynamic re-import to get fresh Prisma client
    const { db: freshDb } = await import("@/lib/db");

    const order = await freshDb.order.create({
      data: {
        productName,
        productId: productId || null,
        productPrice: productPrice || 0,
        customerName,
        phone: phoneClean,
        contactMethod: contactMethod || "phone",
        telegram: telegram || null,
        message: message || null,
        status: "new",
      },
    });

    return NextResponse.json(order, { status: 201 });
  } catch (error) {
    console.error("Error creating order:", error);
    return NextResponse.json(
      { error: "Помилка створення замовлення" },
      { status: 500 }
    );
  }
}
