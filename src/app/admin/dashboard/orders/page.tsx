"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import AdminSidebar from "@/components/AdminSidebar";
import { Button } from "@/components/ui/button";
import StatusBadge, { getStatusDotColor } from "@/components/StatusBadge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Loader2, Trash2, MessageSquare, Phone, Send, Download } from "lucide-react";
import { toast } from "sonner";

interface Order {
  id: string;
  productName: string;
  productId: string | null;
  customerName: string;
  phone: string;
  contactMethod: string;
  telegram: string | null;
  message: string | null;
  status: string;
  createdAt: string;
  updatedAt: string;
}

const statusOptions = [
  { value: "new", label: "Нове" },
  { value: "contacted", label: "Контактовано" },
  { value: "completed", label: "Завершено" },
  { value: "cancelled", label: "Скасовано" },
];

const filterOptions = [
  { value: "all", label: "Всі замовлення" },
  { value: "new", label: "Нові" },
  { value: "contacted", label: "Контактовано" },
  { value: "completed", label: "Завершені" },
  { value: "cancelled", label: "Скасовані" },
];

export default function AdminOrdersPage() {
  const router = useRouter();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("all");
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [messageOpen, setMessageOpen] = useState(false);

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
    fetchOrders();
  }, [statusFilter]);

  async function fetchOrders() {
    try {
      const params = new URLSearchParams();
      if (statusFilter !== "all") {
        params.set("status", statusFilter);
      }
      const res = await fetch(`/api/orders?${params.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setOrders(data.orders || []);
      }
    } catch (error) {
      console.error("Error fetching orders:", error);
    } finally {
      setLoading(false);
    }
  }

  async function handleStatusChange(orderId: string, newStatus: string) {
    try {
      const res = await fetch(`/api/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      if (res.ok) {
        setOrders(orders.map((o) => (o.id === orderId ? { ...o, status: newStatus } : o)));
        toast.success("Статус оновлено");
      } else {
        toast.error("Помилка оновлення статусу");
      }
    } catch {
      toast.error("Помилка з'єднання");
    }
  }

  async function handleDelete() {
    if (!deleteId) return;
    try {
      const res = await fetch(`/api/orders/${deleteId}`, { method: "DELETE" });
      if (res.ok) {
        toast.success("Замовлення видалено");
        setOrders(orders.filter((o) => o.id !== deleteId));
      } else {
        toast.error("Помилка видалення");
      }
    } catch {
      toast.error("Помилка з'єднання");
    } finally {
      setDeleteId(null);
    }
  }

  function showMessage(order: Order) {
    setSelectedOrder(order);
    setMessageOpen(true);
  }

  function handleExportCSV() {
    if (orders.length === 0) {
      toast.error("Немає замовлень для експорту");
      return;
    }

    const statusLabels: Record<string, string> = {
      new: "Нове",
      contacted: "Контактовано",
      completed: "Завершено",
      cancelled: "Скасовано",
    };

    const headers = ["Клієнт", "Телефон", "Telegram", "Товар", "Статус", "Дата", "Повідомлення"];
    const rows = orders.map((o) => [
      o.customerName,
      o.phone,
      o.telegram || "",
      o.productName,
      statusLabels[o.status] || o.status,
      new Date(o.createdAt).toLocaleDateString("uk-UA"),
      (o.message || "").replace(/"/g, '""'),
    ]);

    const csvContent = [
      headers.join(","),
      ...rows.map((row) => row.map((cell) => `"${cell}"`).join(",")),
    ].join("\n");

    const BOM = "\uFEFF";
    const blob = new Blob([BOM + csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `mirtech-orders-${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("CSV експортовано");
  }

  return (
    <div className="min-h-screen flex bg-gray-50">
      <AdminSidebar />

      <div className="flex-1 p-6 lg:p-8 md:pt-6 pt-20">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl font-bold text-black">Замовлення</h1>
            <p className="text-sm text-gray-500 mt-1">
              Керування замовленнями клієнтів
            </p>
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-48 rounded-xl">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {filterOptions.map((opt) => (
                <SelectItem key={opt.value} value={opt.value}>
                  {opt.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button
            variant="outline"
            size="sm"
            onClick={handleExportCSV}
            className="text-xs rounded-xl border-gray-200"
          >
            <Download className="w-3.5 h-3.5 mr-1.5" />
            Експорт CSV
          </Button>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-gray-400" />
          </div>
        ) : orders.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-xl shadow-sm">
            <p className="text-gray-500 text-lg">Замовлень не знайдено</p>
            <p className="text-gray-400 text-sm mt-1">
              {statusFilter !== "all"
                ? "Спробуйте змінити фільтр"
                : "Замовлення з'являться після того, як клієнти оформлять заявку"}
            </p>
          </div>
        ) : (
          <div className="bg-white rounded-xl shadow-sm overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="border-b border-gray-100">
                  <TableHead className="text-xs">Клієнт</TableHead>
                  <TableHead className="text-xs">Контакти</TableHead>
                  <TableHead className="text-xs">Товар</TableHead>
                  <TableHead className="text-xs">Дата</TableHead>
                  <TableHead className="text-xs">Статус</TableHead>
                  <TableHead className="text-xs text-right">Дії</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {orders.map((order) => {
                  return (
                    <TableRow key={order.id} className="border-b border-gray-50 last:border-0">
                      <TableCell>
                        <div>
                          <p className="font-medium text-sm text-black">
                            {order.customerName}
                          </p>
                          {order.contactMethod === "telegram" && order.telegram && (
                            <p className="text-xs text-gray-400 flex items-center gap-1 mt-0.5">
                              <Send className="w-3 h-3" />
                              {order.telegram}
                            </p>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <a
                          href={`tel:${order.phone}`}
                          className="flex items-center gap-1.5 text-sm text-gray-600 hover:text-black transition-colors"
                        >
                          <Phone className="w-3.5 h-3.5" />
                          {order.phone}
                        </a>
                      </TableCell>
                      <TableCell className="text-sm text-gray-600">
                        {order.productName}
                      </TableCell>
                      <TableCell className="text-sm text-gray-400">
                        {new Date(order.createdAt).toLocaleDateString("uk-UA", {
                          day: "2-digit",
                          month: "2-digit",
                          year: "2-digit",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </TableCell>
                      <TableCell>
                        <Select
                          value={order.status}
                          onValueChange={(v) => handleStatusChange(order.id, v)}
                        >
                          <SelectTrigger className="h-8 w-36 rounded-xl">
                            <StatusBadge status={order.status} size="sm" />
                          </SelectTrigger>
                          <SelectContent>
                            {statusOptions.map((opt) => {
                              const dotColor = getStatusDotColor(opt.value);
                              return (
                                <SelectItem key={opt.value} value={opt.value}>
                                  <span className="inline-flex items-center gap-1.5">
                                    <span
                                      className="w-1.5 h-1.5 rounded-full shrink-0"
                                      style={{ backgroundColor: dotColor }}
                                    />
                                    {opt.label}
                                  </span>
                                </SelectItem>
                              );
                            })}
                          </SelectContent>
                        </Select>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-1">
                          {order.message && (
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 text-gray-400 hover:text-black rounded-lg"
                              onClick={() => showMessage(order)}
                            >
                              <MessageSquare className="w-4 h-4" />
                            </Button>
                          )}
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-gray-400 hover:text-red-600 rounded-lg"
                            onClick={() => setDeleteId(order.id)}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        )}
      </div>

      {/* Message Dialog */}
      <Dialog open={messageOpen} onOpenChange={setMessageOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Повідомлення від {selectedOrder?.customerName}</DialogTitle>
          </DialogHeader>
          <div className="py-4">
            <p className="text-sm text-gray-600 leading-relaxed whitespace-pre-line">
              {selectedOrder?.message}
            </p>
            <div className="mt-4 pt-4 border-t border-gray-200">
              <p className="text-xs text-gray-400">
                Товар: {selectedOrder?.productName}
              </p>
              <p className="text-xs text-gray-400 mt-1">
                Телефон: <a href={`tel:${selectedOrder?.phone}`} className="hover:text-black">{selectedOrder?.phone}</a>
              </p>
              {selectedOrder?.telegram && (
                <p className="text-xs text-gray-400 mt-1">
                  Telegram: {selectedOrder.telegram}
                </p>
              )}
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Видалити замовлення?</AlertDialogTitle>
            <AlertDialogDescription>
              Цю дію неможливо скасувати. Замовлення буде назавжди видалено.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Скасувати</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-red-600 text-white hover:bg-red-700"
            >
              Видалити
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
