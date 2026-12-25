"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import AdminSidebar from "@/components/AdminSidebar";
import StatsChart from "@/components/StatsChart";
import StatusBadge from "@/components/StatusBadge";
import { Eye, Package, Calendar, TrendingUp, Loader2, ShoppingCart, Plus, ExternalLink, Users, Clock, Banknote } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

interface Stats {
  totalVisits: number;
  todayVisits: number;
  weekVisits: number;
  monthVisits: number;
  totalProducts: number;
  visitsByDay: { date: string; visits: number }[];
  visitsByPage: { page: string; visits: number }[];
}

interface Order {
  id: string;
  productName: string;
  customerName: string;
  phone: string;
  status: string;
  productPrice: number;
  createdAt: string;
}

export default function AdminDashboardPage() {
  const router = useRouter();
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState<"7d" | "30d">("7d");
  const [orders, setOrders] = useState<Order[]>([]);
  const [totalOrders, setTotalOrders] = useState(0);
  const [newOrdersCount, setNewOrdersCount] = useState(0);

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
      }
    }
    fetchStats();
  }, [period]);

  useEffect(() => {
    async function fetchOrders() {
      try {
        const res = await fetch("/api/orders");
        if (res.ok) {
          const data = await res.json();
          setOrders(data.orders?.slice(0, 5) || []);
          setTotalOrders(data.orders?.length || 0);
          setNewOrdersCount(data.newOrdersCount || 0);
        }
      } catch {
        // silent
      } finally {
        setLoading(false);
      }
    }
    fetchOrders();
  }, []);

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
      color: "text-blue-500",
      bg: "bg-blue-50",
    },
    {
      title: "За тиждень",
      value: stats.weekVisits,
      icon: Calendar,
      color: "text-violet-500",
      bg: "bg-violet-50",
    },
    {
      title: "За місяць",
      value: stats.monthVisits,
      icon: TrendingUp,
      color: "text-emerald-500",
      bg: "bg-emerald-50",
    },
    {
      title: "Товарів",
      value: stats.totalProducts,
      icon: Package,
      color: "text-amber-500",
      bg: "bg-amber-50",
    },
    {
      title: "Замовлень",
      value: totalOrders,
      icon: ShoppingCart,
      color: "text-pink-500",
      bg: "bg-pink-50",
    },
    {
      title: "Нових замовлень",
      value: newOrdersCount,
      icon: Users,
      color: "text-orange-500",
      bg: "bg-orange-50",
    },
  ];

  // Revenue calculations
  const completedOrders = orders.filter((o) => o.status === "completed");
  const totalRevenue = completedOrders.reduce((sum, o) => sum + (o.productPrice || 0), 0);
  const avgOrderValue = completedOrders.length > 0 ? Math.round(totalRevenue / completedOrders.length) : 0;

  return (
    <div className="min-h-screen flex bg-gray-50">
      <AdminSidebar />

      <div className="flex-1 p-6 lg:p-8 md:pt-6 pt-20">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-black">Статистика</h1>
            <p className="text-sm text-gray-500 mt-1">
              Огляд відвідувань та активності
            </p>
          </div>
          <div className="flex items-center gap-2 bg-white rounded-lg p-1 border border-gray-200">
            <button
              onClick={() => setPeriod("7d")}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                period === "7d"
                  ? "bg-black text-white"
                  : "text-gray-600 hover:bg-gray-50"
              }`}
            >
              7 днів
            </button>
            <button
              onClick={() => setPeriod("30d")}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                period === "30d"
                  ? "bg-black text-white"
                  : "text-gray-600 hover:bg-gray-50"
              }`}
            >
              30 днів
            </button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 mb-4">
          {statCards.map((card) => (
            <div key={card.title} className="bg-white rounded-xl shadow-sm p-5 border border-gray-100">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-medium text-gray-500">
                  {card.title}
                </span>
                <div className={`w-8 h-8 rounded-lg ${card.bg} flex items-center justify-center`}>
                  <card.icon className={`w-4 h-4 ${card.color}`} />
                </div>
              </div>
              <p className="text-2xl font-bold text-black">{card.value}</p>
            </div>
          ))}
        </div>

        {/* Revenue Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
          <div className="bg-white rounded-xl shadow-sm p-5 border border-emerald-100">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-medium text-gray-500">
                Загальна виручка
              </span>
              <div className="w-8 h-8 rounded-lg bg-emerald-50 flex items-center justify-center">
                <Banknote className="w-4 h-4 text-emerald-500" />
              </div>
            </div>
            <p className="text-2xl font-bold text-emerald-600">
              {totalRevenue.toLocaleString("uk-UA")} ₴
            </p>
            <p className="text-xs text-gray-400 mt-1">
              На основі {completedOrders.length} завершених замовлень
            </p>
          </div>
          <div className="bg-white rounded-xl shadow-sm p-5 border border-gray-100">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-medium text-gray-500">
                Середній чек
              </span>
              <div className="w-8 h-8 rounded-lg bg-sky-50 flex items-center justify-center">
                <TrendingUp className="w-4 h-4 text-sky-500" />
              </div>
            </div>
            <p className="text-2xl font-bold text-black">
              {avgOrderValue.toLocaleString("uk-UA")} ₴
            </p>
            <p className="text-xs text-gray-400 mt-1">
              Середня вартість завершеного замовлення
            </p>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="mb-8 flex flex-wrap gap-2">
          <Link href="/admin/dashboard/products/new">
            <Button size="sm" className="bg-black text-white hover:bg-gray-800 text-xs rounded-lg h-9">
              <Plus className="w-3.5 h-3.5 mr-1.5" />
              Додати товар
            </Button>
          </Link>
          <Link href="/admin/dashboard/orders">
            <Button variant="outline" size="sm" className="text-xs rounded-lg h-9 border-gray-200">
              <ShoppingCart className="w-3.5 h-3.5 mr-1.5" />
              Всі замовлення
            </Button>
          </Link>
          <Link href="/" target="_blank">
            <Button variant="outline" size="sm" className="text-xs rounded-lg h-9 border-gray-200">
              <ExternalLink className="w-3.5 h-3.5 mr-1.5" />
              Переглянути сайт
            </Button>
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Recent Orders */}
          <div className="bg-white rounded-xl shadow-sm p-5 border border-gray-100">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold text-black">
                Останні замовлення
              </h3>
              <Link href="/admin/dashboard/orders" className="text-xs text-gray-500 hover:text-black transition-colors">
                Всі &rarr;
              </Link>
            </div>
            {orders.length === 0 ? (
              <div className="text-center py-8">
                <ShoppingCart className="w-10 h-10 text-gray-200 mx-auto mb-3" />
                <p className="text-sm text-gray-400">Замовлень ще немає</p>
              </div>
            ) : (
              <div className="space-y-3">
                {orders.map((order) => (
                  <div
                    key={order.id}
                    className="flex items-center justify-between py-2.5 border-b border-gray-50 last:border-0"
                  >
                    <div>
                      <p className="text-sm font-medium text-black">{order.customerName}</p>
                      <p className="text-xs text-gray-400 mt-0.5">{order.productName}</p>
                    </div>
                    <StatusBadge status={order.status} size="sm" />
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Recent Visits */}
          <div className="bg-white rounded-xl shadow-sm p-5 border border-gray-100">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold text-black">
                Сторінки за відвідуваннями
              </h3>
            </div>
            {stats.visitsByPage.length === 0 ? (
              <div className="text-center py-8">
                <Eye className="w-10 h-10 text-gray-200 mx-auto mb-3" />
                <p className="text-sm text-gray-400">Відвідувань ще немає</p>
              </div>
            ) : (
              <div className="space-y-2">
                {stats.visitsByPage.slice(0, 8).map((page, i) => (
                  <div
                    key={page.page}
                    className="flex items-center gap-3 py-2 border-b border-gray-50 last:border-0"
                  >
                    <span className="text-[10px] font-semibold text-gray-400 w-4">{i + 1}</span>
                    <p className="text-sm text-gray-600 flex-1">
                      {page.page === "/" ? "Головна" : page.page}
                    </p>
                    <div className="flex items-center gap-2">
                      <div className="h-1.5 rounded-full bg-black/10 min-w-[20px]" style={{ width: `${Math.min(page.visits / (stats.visitsByPage[0]?.visits || 1) * 60, 60)}px` }} />
                      <p className="text-sm font-medium text-black w-8 text-right">{page.visits}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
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
