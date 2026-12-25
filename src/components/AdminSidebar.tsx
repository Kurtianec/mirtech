"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BarChart3, Package, Plus, LogOut, Home, ShoppingCart, Menu, X, MessageCircle, Layers, Star, Ticket, Settings } from "lucide-react";
import { Button } from "@/components/ui/button";
import Image from "next/image";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

const navItems = [
  {
    label: "Статистика",
    href: "/admin/dashboard",
    icon: BarChart3,
  },
  {
    label: "Замовлення",
    href: "/admin/dashboard/orders",
    icon: ShoppingCart,
    showBadge: true,
  },
  {
    label: "Онлайн чат",
    href: "/admin/dashboard/chat",
    icon: MessageCircle,
    showChatBadge: true,
  },
  {
    label: "Товари",
    href: "/admin/dashboard/products",
    icon: Package,
  },
  {
    label: "Додати товар",
    href: "/admin/dashboard/products/new",
    icon: Plus,
  },
  {
    label: "Категорії",
    href: "/admin/dashboard/categories",
    icon: Layers,
  },
  {
    label: "Відгуки",
    href: "/admin/dashboard/reviews",
    icon: Star,
    showReviewBadge: true,
  },
  {
    label: "Промокоди",
    href: "/admin/dashboard/promocodes",
    icon: Ticket,
  },
  {
    label: "Налаштування",
    href: "/admin/dashboard/settings",
    icon: Settings,
  },
];

export default function AdminSidebar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [newOrdersCount, setNewOrdersCount] = useState(0);
  const [unreadChats, setUnreadChats] = useState(0);
  const [pendingReviews, setPendingReviews] = useState(0);

  useEffect(() => {
    async function fetchBadges() {
      try {
        const ordersRes = await fetch("/api/orders?status=new");
        if (ordersRes.ok) {
          const data = await ordersRes.json();
          setNewOrdersCount(data.newOrdersCount || 0);
        }
      } catch {
        // silent
      }
      try {
        const chatRes = await fetch("/api/chat/session");
        if (chatRes.ok) {
          const sessions = await chatRes.json();
          const count = sessions.reduce(
            (sum: number, s: { _count?: { messages?: number } }) => sum + (s._count?.messages || 0),
            0
          );
          setUnreadChats(count);
        }
      } catch {
        // silent
      }
      try {
        const reviewsRes = await fetch("/api/reviews?admin=all");
        if (reviewsRes.ok) {
          const reviews = await reviewsRes.json();
          const pending = reviews.filter((r: { approved: boolean }) => !r.approved).length;
          setPendingReviews(pending);
        }
      } catch {
        // silent
      }
    }
    fetchBadges();
    const interval = setInterval(fetchBadges, 30000);
    return () => clearInterval(interval);
  }, []);

  async function handleLogout() {
    await fetch("/api/admin/logout", { method: "POST" });
    window.location.href = "/admin";
  }

  const sidebarContent = (
    <>
      {/* Logo */}
      <div className="p-5 border-b border-gray-100">
        <Link href="/admin/dashboard" className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-gray-50 border border-gray-100 flex items-center justify-center overflow-hidden shrink-0">
            <Image
              src="/logo.png"
              alt="MirTech"
              width={28}
              height={28}
              className="rounded"
            />
          </div>
          <div>
            <h2 className="font-bold text-base text-black leading-tight">MirTech</h2>
            <p className="text-[11px] text-gray-400">Адмін-панель</p>
          </div>
        </Link>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-3 space-y-0.5">
        <p className="px-3 pt-3 pb-2 text-[10px] font-semibold text-gray-400 uppercase tracking-wider">Меню</p>
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className={`relative flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${
                isActive
                  ? "bg-black text-white"
                  : "text-gray-600 hover:bg-gray-50 hover:text-black"
              }`}
            >
              <item.icon className="w-4 h-4 shrink-0" />
              {item.label}
              {item.showBadge && newOrdersCount > 0 && (
                <span className="ml-auto flex items-center justify-center min-w-[20px] h-5 text-[10px] font-bold bg-emerald-500 text-white rounded-md px-1.5">
                  {newOrdersCount}
                </span>
              )}
              {item.showChatBadge && unreadChats > 0 && (
                <span className="ml-auto flex items-center justify-center min-w-[20px] h-5 text-[10px] font-bold bg-sky-500 text-white rounded-md px-1.5">
                  {unreadChats}
                </span>
              )}
              {item.showReviewBadge && pendingReviews > 0 && (
                <span className="ml-auto flex items-center justify-center min-w-[20px] h-5 text-[10px] font-bold bg-amber-500 text-white rounded-md px-1.5">
                  {pendingReviews}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="p-3 border-t border-gray-100 space-y-0.5">
        <Link href="/" onClick={() => setMobileOpen(false)}>
          <Button
            variant="ghost"
            className="w-full justify-start text-gray-500 hover:text-black hover:bg-gray-50 text-sm rounded-lg"
          >
            <Home className="w-4 h-4 mr-3 shrink-0" />
            На сайт
          </Button>
        </Link>
        <Button
          variant="ghost"
          onClick={handleLogout}
          className="w-full justify-start text-gray-500 hover:text-red-600 hover:bg-red-50 text-sm rounded-lg"
        >
          <LogOut className="w-4 h-4 mr-3 shrink-0" />
          Вийти
        </Button>
      </div>
    </>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex w-60 bg-white border-r border-gray-100 min-h-screen flex-col">
        {sidebarContent}
      </aside>

      {/* Mobile Header */}
      <div className="md:hidden fixed top-0 left-0 right-0 z-50 bg-white border-b border-gray-100 px-4 h-14 flex items-center justify-between">
        <Link href="/admin/dashboard" className="flex items-center gap-2">
          <Image src="/logo.png" alt="MirTech" width={28} height={28} className="rounded" />
          <span className="font-bold text-black text-sm">MirTech</span>
          <span className="text-[10px] text-gray-400 bg-gray-100 px-1.5 py-0.5 rounded">Admin</span>
        </Link>
        <div className="flex items-center gap-2">
          {newOrdersCount > 0 && (
            <span className="flex items-center justify-center min-w-[20px] h-5 text-[10px] font-bold bg-emerald-500 text-white rounded-md px-1.5">
              {newOrdersCount}
            </span>
          )}
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setMobileOpen(!mobileOpen)}
            className="text-gray-600"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </Button>
        </div>
      </div>

      {/* Mobile Sidebar Overlay */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              className="md:hidden fixed inset-0 bg-black z-40"
              onClick={() => setMobileOpen(false)}
            />
            <motion.aside
              initial={{ x: -260 }}
              animate={{ x: 0 }}
              exit={{ x: -260 }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="md:hidden fixed left-0 top-0 bottom-0 w-60 bg-white border-r border-gray-100 z-50 flex flex-col"
            >
              {sidebarContent}
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
