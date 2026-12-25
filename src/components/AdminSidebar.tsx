"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BarChart3, Package, Plus, LogOut, Home } from "lucide-react";
import { Button } from "@/components/ui/button";

const navItems = [
  {
    label: "Статистика",
    href: "/admin/dashboard",
    icon: BarChart3,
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
];

export default function AdminSidebar() {
  const pathname = usePathname();

  async function handleLogout() {
    await fetch("/api/admin/logout", { method: "POST" });
    window.location.href = "/admin";
  }

  return (
    <aside className="w-64 bg-gray-50 border-r border-gray-200 min-h-screen flex flex-col">
      <div className="p-6 border-b border-gray-200">
        <h2 className="font-bold text-lg text-black">MirTech</h2>
        <p className="text-xs text-gray-500 mt-1">Адмін-панель</p>
      </div>

      <nav className="flex-1 p-4 space-y-1">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                isActive
                  ? "bg-black text-white"
                  : "text-gray-600 hover:bg-gray-200 hover:text-black"
              }`}
            >
              <item.icon className="w-4 h-4" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-gray-200 space-y-2">
        <Link href="/">
          <Button
            variant="ghost"
            className="w-full justify-start text-gray-600 hover:text-black text-sm"
          >
            <Home className="w-4 h-4 mr-3" />
            На сайт
          </Button>
        </Link>
        <Button
          variant="ghost"
          onClick={handleLogout}
          className="w-full justify-start text-gray-600 hover:text-red-600 text-sm"
        >
          <LogOut className="w-4 h-4 mr-3" />
          Вийти
        </Button>
      </div>
    </aside>
  );
}
