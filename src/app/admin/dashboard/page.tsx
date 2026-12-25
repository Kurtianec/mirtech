"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import AdminSidebar from "@/components/AdminSidebar";
import StatsChart from "@/components/StatsChart";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Eye, Package, Calendar, TrendingUp, Loader2 } from "lucide-react";

interface Stats {
  totalVisits: number;
  todayVisits: number;
  weekVisits: number;
  monthVisits: number;
  totalProducts: number;
  visitsByDay: { date: string; visits: number }[];
  visitsByPage: { page: string; visits: number }[];
}

export default function AdminDashboardPage() {
  const router = useRouter();
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState<"7d" | "30d">("7d");

  useEffect(() => {
    async function checkAuth() {
      const res = await fetch("/api/admin/verify");
      const data = await res.json();
      if (!data.authenticated) {
        router.push("/admin");
      }
    }
    checkAuth();
  }, [router]);

  useEffect(() => {
    async function fetchStats() {
      try {
        const res = await fetch(`/api/stats/visits?period=${period}`);
        if (res.ok) {
          const data = await res.json();
          setStats(data);
        }
      } catch (error) {
        console.error("Error fetching stats:", error);
      } finally {
        setLoading(false);
      }
    }
    fetchStats();
  }, [period]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <Loader2 className="w-8 h-8 animate-spin text-gray-400" />
      </div>
    );
  }

  if (!stats) return null;

  const statCards = [
    {
      title: "Відвідувань сьогодні",
      value: stats.todayVisits,
      icon: Eye,
    },
    {
      title: "За тиждень",
      value: stats.weekVisits,
      icon: Calendar,
    },
    {
      title: "За місяць",
      value: stats.monthVisits,
      icon: TrendingUp,
    },
    {
      title: "Товарів",
      value: stats.totalProducts,
      icon: Package,
    },
  ];

  return (
    <div className="min-h-screen flex bg-gray-50">
      <AdminSidebar />

      <div className="flex-1 p-6 lg:p-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-black">Статистика</h1>
            <p className="text-sm text-gray-500 mt-1">
              Огляд відвідувань та активності
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setPeriod("7d")}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors ${
                period === "7d"
                  ? "bg-black text-white"
                  : "bg-white text-gray-600 border border-gray-200 hover:border-gray-400"
              }`}
            >
              7 днів
            </button>
            <button
              onClick={() => setPeriod("30d")}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors ${
                period === "30d"
                  ? "bg-black text-white"
                  : "bg-white text-gray-600 border border-gray-200 hover:border-gray-400"
              }`}
            >
              30 днів
            </button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {statCards.map((card) => (
            <Card key={card.title} className="border-gray-200">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-xs font-medium text-gray-500">
                  {card.title}
                </CardTitle>
                <card.icon className="w-4 h-4 text-gray-400" />
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold text-black">{card.value}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Charts */}
        <StatsChart
          visitsByDay={stats.visitsByDay}
          visitsByPage={stats.visitsByPage}
        />
      </div>
    </div>
  );
}
