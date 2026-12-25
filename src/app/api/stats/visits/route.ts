import { db } from "@/lib/db";
import { verifyAdminAuth } from "@/lib/auth";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  try {
    if (!(await verifyAdminAuth())) return NextResponse.json({ error: "Не авторизовано" }, { status: 401 });
    const period = request.nextUrl.searchParams.get("period") === "30d" ? "30d" : "7d";
    const now = new Date();
    const startDate = new Date(now.getTime() - (period === "30d" ? 30 : 7) * 24 * 60 * 60 * 1000);
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const weekStart = new Date(now);
    weekStart.setDate(now.getDate() - now.getDay());
    weekStart.setHours(0, 0, 0, 0);
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

    const [totalVisits, todayVisits, weekVisits, monthVisits, totalProducts, pageGroups, dayGroups] = await Promise.all([
      db.visit.count({ where: { createdAt: { gte: startDate } } }),
      db.visit.count({ where: { createdAt: { gte: todayStart } } }),
      db.visit.count({ where: { createdAt: { gte: weekStart } } }),
      db.visit.count({ where: { createdAt: { gte: monthStart } } }),
      db.product.count(),
      db.visit.groupBy({ by: ["page"], where: { createdAt: { gte: startDate } }, _count: { _all: true }, orderBy: { _count: { page: "desc" } }, take: 20 }),
      db.$queryRaw<Array<{ day: string; visits: number }>>`
        SELECT TO_CHAR(DATE_TRUNC('day', "createdAt"), 'YYYY-MM-DD') AS day,
               COUNT(*)::int AS visits
        FROM "Visit"
        WHERE "createdAt" >= ${startDate}
        GROUP BY DATE_TRUNC('day', "createdAt")
        ORDER BY DATE_TRUNC('day', "createdAt") ASC
      `,
    ]);

    const visitsByDayMap = new Map(dayGroups.map((item) => [item.day, Number(item.visits)]));
    const days: { date: string; visits: number }[] = [];
    const cursor = new Date(startDate);
    cursor.setHours(0, 0, 0, 0);
    const end = new Date(now);
    end.setHours(0, 0, 0, 0);
    while (cursor <= end) {
      const key = `${cursor.getFullYear()}-${String(cursor.getMonth() + 1).padStart(2, "0")}-${String(cursor.getDate()).padStart(2, "0")}`;
      days.push({ date: key, visits: visitsByDayMap.get(key) ?? 0 });
      cursor.setDate(cursor.getDate() + 1);
    }

    return NextResponse.json({
      totalVisits, todayVisits, weekVisits, monthVisits, totalProducts,
      visitsByDay: days,
      visitsByPage: pageGroups.map((item) => ({ page: item.page, visits: item._count._all })),
    }, { headers: { "Cache-Control": "private, no-store" } });
  } catch (error) {
    console.error("Error fetching stats:", error);
    return NextResponse.json({ error: "Помилка завантаження статистики" }, { status: 500 });
  }
}
