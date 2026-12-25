import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { verifyAdminAuth } from "@/lib/auth";

// Default settings
const DEFAULT_SETTINGS: Record<string, string> = {
  siteName: "MirTech",
  siteDescription: "Магазин вживаної техніки преміум класу в Україні",
  contactPhone: "+380777007715",
  contactEmail: "support.mirtech@gmail.com",
  telegramUrl: "https://t.me/mirtechh",
  instagramUrl: "https://instagram.com/mirtechh",
  address: "Україна, Київ",
  workingHours: "Пн-Сб: 10:00 - 19:00",
  pigeonEnabled: "true",
  pigeonProbability: "25",
  pigeonPromoCode: "",
  birthdayDate: "", // Format: "MM-DD", e.g. "05-11" for May 11
};

// Load admin password from DB on startup
async function loadAdminPasswordFromDB() {
  try {
    const saved = await db.siteSetting.findUnique({ where: { key: "adminPassword" } });
    if (saved?.value) {
      process.env.ADMIN_PASSWORD = saved.value;
    }
  } catch {
    // DB not ready yet, use default
  }
}

// Load password on module import
loadAdminPasswordFromDB();

// GET /api/settings — get all settings (public)
export async function GET() {
  try {
    const settings = await db.siteSetting.findMany();
    const result: Record<string, string> = { ...DEFAULT_SETTINGS };

    for (const s of settings) {
      if (s.key !== "adminPassword") { // Never expose admin password
        result[s.key] = s.value;
      }
    }

    return NextResponse.json(result);
  } catch (error) {
    console.error("Settings GET error:", error);
    return NextResponse.json(DEFAULT_SETTINGS);
  }
}

// PUT /api/settings — update settings (admin only)
export async function PUT(request: NextRequest) {
  const isAdmin = await verifyAdminAuth();
  if (!isAdmin) {
    return NextResponse.json(
      { error: "Не авторизовано. Увійдіть в адмін-панель знову." },
      { status: 401 }
    );
  }

  try {
    const body = await request.json();

    // Handle password change separately
    if (body.adminPassword && typeof body.adminPassword === "string" && body.adminPassword.trim()) {
      if (body.adminPassword.trim().length < 4) {
        return NextResponse.json(
          { error: "Пароль має містити мінімум 4 символи" },
          { status: 400 }
        );
      }
      // Update the env variable at runtime
      process.env.ADMIN_PASSWORD = body.adminPassword.trim();
      // Also persist in settings for container restarts
      await upsertSetting("adminPassword", body.adminPassword.trim());
    }

    // Update other settings
    const allowedKeys = [
      "siteName",
      "siteDescription",
      "contactPhone",
      "contactEmail",
      "telegramUrl",
      "instagramUrl",
      "address",
      "workingHours",
      "pigeonEnabled",
      "pigeonProbability",
      "pigeonPromoCode",
      "birthdayDate",
    ];

    // Upsert each setting individually with error handling
    const errors: string[] = [];
    for (const key of allowedKeys) {
      if (body[key] !== undefined && body[key] !== null) {
        try {
          await upsertSetting(key, String(body[key]));
        } catch (err) {
          console.error(`Error upserting setting "${key}":`, err);
          errors.push(key);
        }
      }
    }

    if (errors.length > 0) {
      console.error("Settings update partial errors:", errors);
      return NextResponse.json(
        { error: `Помилка збереження: ${errors.join(", ")}` },
        { status: 500 }
      );
    }

    // Return updated settings
    const settings = await db.siteSetting.findMany();
    const result: Record<string, string> = { ...DEFAULT_SETTINGS };
    for (const s of settings) {
      if (s.key !== "adminPassword") {
        result[s.key] = s.value;
      }
    }

    return NextResponse.json(result);
  } catch (error) {
    console.error("Settings update error:", error);
    return NextResponse.json(
      { error: "Помилка оновлення налаштувань. Спробуйте ще раз." },
      { status: 500 }
    );
  }
}

async function upsertSetting(key: string, value: string) {
  await db.siteSetting.upsert({
    where: { key },
    update: { value },
    create: { key, value },
  });
}
