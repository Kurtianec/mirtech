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
    const period = searchParams.get("period") || "7d";

    const now = new Date();
    let startDate: Date;

    switch (period) {
      case "30d":
        startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        break;
      case "7d":
      default:
        startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        break;
    }

    // Total visits in period
    const totalVisits = await db.visit.count({
      where: {
        createdAt: { gte: startDate },
      },
    });

    // Visits by day
    const visits = await db.visit.findMany({
      where: {
        createdAt: { gte: startDate },
      },
      orderBy: { createdAt: "asc" },
    });

    // Group visits by day
    const visitsByDay: Record<string, number> = {};
    for (const visit of visits) {
      const day = visit.createdAt.toISOString().split("T")[0];
      visitsByDay[day] = (visitsByDay[day] || 0) + 1;
    }

    // Fill missing days
    const days: { date: string; visits: number }[] = [];
    const current = new Date(startDate);
    while (current <= now) {
      const dayStr = current.toISOString().split("T")[0];
      days.push({
        date: dayStr,
        visits: visitsByDay[dayStr] || 0,
      });
      current.setDate(current.getDate() + 1);
    }

    // Visits by page
    const visitsByPage: Record<string, number> = {};
    for (const visit of visits) {
      visitsByPage[visit.page] = (visitsByPage[visit.page] || 0) + 1;
    }

    const pageStats = Object.entries(visitsByPage)
      .map(([page, count]) => ({ page, visits: count }))
      .sort((a, b) => b.visits - a.visits);

    // Today's visits
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const todayVisits = await db.visit.count({
      where: { createdAt: { gte: todayStart } },
    });

    // This week visits
    const weekStart = new Date(now);
    weekStart.setDate(now.getDate() - now.getDay());
    weekStart.setHours(0, 0, 0, 0);
    const weekVisits = await db.visit.count({
      where: { createdAt: { gte: weekStart } },
    });

    // This month visits
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const monthVisits = await db.visit.count({
      where: { createdAt: { gte: monthStart } },
    });

    // Total unique visits (approximation by distinct dates)
    const totalProducts = await db.product.count();

    return NextResponse.json({
      totalVisits,
      todayVisits,
      weekVisits,
      monthVisits,
      totalProducts,
      visitsByDay: days,
      visitsByPage: pageStats,
    });
  } catch (error) {
    console.error("Error fetching stats:", error);
    return NextResponse.json(
      { error: "Помилка завантаження статистики" },
      { status: 500 }
    );
  }
}
