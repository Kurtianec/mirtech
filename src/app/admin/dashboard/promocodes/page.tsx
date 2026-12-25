"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import AdminSidebar from "@/components/AdminSidebar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Ticket,
  Plus,
  Trash2,
  Loader2,
  Tag,
  Calendar,
  Power,
  PowerOff,
  Copy,
  Check,
  AlertTriangle,
} from "lucide-react";
import { toast } from "sonner";

interface PromoCode {
  id: string;
  code: string;
  discountPercent: number;
  active: boolean;
  usedCount: number;
  maxUses: number;
  expiresAt: string | null;
  createdAt: string;
}

interface FormData {
  code: string;
  discountPercent: number;
  maxUses: number;
  expiresAt: string;
  active: boolean;
}

const emptyForm: FormData = {
  code: "",
  discountPercent: 10,
  maxUses: 0,
  expiresAt: "",
  active: true,
};

export default function AdminPromoCodesPage() {
  const router = useRouter();
  const [codes, setCodes] = useState<PromoCode[]>([]);
  const [loading, setLoading] = useState(true);
  const [addOpen, setAddOpen] = useState(false);
  const [form, setForm] = useState<FormData>({ ...emptyForm });
  const [submitting, setSubmitting] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  // Auth check
  useEffect(() => {
    async function checkAuth() {
      try {
        const res = await fetch("/api/admin/verify");
        const data = await res.json();
        if (!data.authenticated) {
          router.push("/admin");
        }
      } catch {
        router.push("/admin");
      }
    }
    checkAuth();
  }, [router]);

  const fetchCodes = useCallback(async () => {
    try {
      const res = await fetch("/api/promocodes");
      if (res.ok) {
        const data = await res.json();
        setCodes(data);
      }
    } catch {
      // silent
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCodes();
  }, [fetchCodes]);

  // Create promo code
  async function handleCreate() {
    if (!form.code.trim()) {
      toast.error("Введіть код промокоду");
      return;
    }
    if (form.discountPercent < 1 || form.discountPercent > 99) {
      toast.error("Відсоток знижки має бути від 1 до 99");
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch("/api/promocodes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: form.code.toUpperCase().trim(),
          discountPercent: form.discountPercent,
          maxUses: form.maxUses,
          expiresAt: form.expiresAt || null,
        }),
      });
      if (res.ok) {
        const newCode = await res.json();
        setCodes((prev) => [newCode, ...prev]);
        toast.success("Промокод створено");
        setAddOpen(false);
        setForm({ ...emptyForm });
      } else {
        const data = await res.json();
        toast.error(data.error || "Помилка створення промокоду");
      }
    } catch {
      toast.error("Помилка з'єднання");
    } finally {
      setSubmitting(false);
    }
  }

  // Toggle active
  async function handleToggle(id: string, currentActive: boolean) {
    setTogglingId(id);
    try {
      const res = await fetch(`/api/promocodes?id=${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ active: !currentActive }),
      });
      if (res.ok) {
        setCodes((prev) =>
          prev.map((c) => (c.id === id ? { ...c, active: !currentActive } : c))
        );
        toast.success(currentActive ? "Промокод вимкнено" : "Промокод увімкнено");
      } else {
        toast.error("Помилка оновлення");
      }
    } catch {
      toast.error("Помилка з'єднання");
    } finally {
      setTogglingId(null);
    }
  }

  // Delete
  async function handleDelete() {
    if (!deleteId) return;
    try {
      const res = await fetch(`/api/promocodes?id=${deleteId}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setCodes((prev) => prev.filter((c) => c.id !== deleteId));
        toast.success("Промокод видалено");
      } else {
        toast.error("Помилка видалення");
      }
    } catch {
      toast.error("Помилка з'єднання");
    } finally {
      setDeleteId(null);
    }
  }

  // Copy code to clipboard
  async function copyCode(code: string) {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(code);
      toast.success("Код скопійовано");
      setTimeout(() => setCopiedCode(null), 2000);
    } catch {
      toast.error("Не вдалося скопіювати");
    }
  }

  // Check if expired
  function isExpired(expiresAt: string | null): boolean {
    if (!expiresAt) return false;
    return new Date(expiresAt) < new Date();
  }

  // Format date
  function formatDate(dateStr: string): string {
    return new Date(dateStr).toLocaleDateString("uk-UA", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  }

  // Stats
  const activeCount = codes.filter((c) => c.active && !isExpired(c.expiresAt)).length;
  const expiredCount = codes.filter((c) => isExpired(c.expiresAt)).length;
  const inactiveCount = codes.filter((c) => !c.active && !isExpired(c.expiresAt)).length;

  const deleteCode = codes.find((c) => c.id === deleteId);

  return (
    <div className="min-h-screen flex bg-gray-50">
      <AdminSidebar />

      <div className="flex-1 p-6 lg:p-8 md:pt-6 pt-20">
        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-black text-white flex items-center justify-center">
              <Ticket className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-black">Промокоди</h1>
              <p className="text-sm text-gray-500 mt-0.5">
                Керування промокодами та знижками
              </p>
            </div>
          </div>
          <Button
            onClick={() => {
              setForm({ ...emptyForm });
              setAddOpen(true);
            }}
            className="bg-black text-white hover:bg-gray-800 h-9"
          >
            <Plus className="w-4 h-4 mr-1.5" />
            Додати промокод
          </Button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
          <Card className="border-gray-200">
            <CardContent className="p-4">
              <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider">
                Всього
              </p>
              <p className="text-2xl font-bold text-black mt-1">{codes.length}</p>
            </CardContent>
          </Card>
          <Card className="border-gray-200">
            <CardContent className="p-4">
              <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider">
                Активні
              </p>
              <p className="text-2xl font-bold text-emerald-600 mt-1">{activeCount}</p>
            </CardContent>
          </Card>
          <Card className="border-gray-200">
            <CardContent className="p-4">
              <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider">
                Неактивні
              </p>
              <p className="text-2xl font-bold text-gray-400 mt-1">{inactiveCount}</p>
            </CardContent>
          </Card>
          <Card className="border-gray-200">
            <CardContent className="p-4">
              <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider">
                Минув термін
              </p>
              <p className="text-2xl font-bold text-red-500 mt-1">{expiredCount}</p>
            </CardContent>
          </Card>
        </div>

        {/* Content */}
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-gray-400" />
          </div>
        ) : codes.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-xl border border-gray-200">
            <Tag className="w-16 h-16 text-gray-200 mx-auto mb-4" />
            <p className="text-gray-500 text-lg">Промокодів ще немає</p>
            <p className="text-gray-400 text-sm mt-1">
              Створіть перший промокод для знижок клієнтів
            </p>
            <Button
              onClick={() => {
                setForm({ ...emptyForm });
                setAddOpen(true);
              }}
              className="mt-4 bg-black text-white hover:bg-gray-800"
            >
              <Plus className="w-4 h-4 mr-1.5" />
              Створити промокод
            </Button>
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden md:block bg-white rounded-xl border border-gray-200 overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow className="border-b border-gray-100">
                    <TableHead className="text-xs">Код</TableHead>
                    <TableHead className="text-xs">Знижка</TableHead>
                    <TableHead className="text-xs">Статус</TableHead>
                    <TableHead className="text-xs">Використано</TableHead>
                    <TableHead className="text-xs">Термін дії</TableHead>
                    <TableHead className="text-xs">Створено</TableHead>
                    <TableHead className="text-xs text-right">Дії</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {codes.map((promo) => {
                    const expired = isExpired(promo.expiresAt);
                    const exhausted =
                      promo.maxUses > 0 && promo.usedCount >= promo.maxUses;
                    const dimmed = expired || !promo.active || exhausted;

                    return (
                      <TableRow
                        key={promo.id}
                        className={`border-b border-gray-50 last:border-0 ${
                          dimmed ? "opacity-60" : ""
                        }`}
                      >
                        {/* Code */}
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <span className="font-mono font-bold text-sm text-black tracking-wide">
                              {promo.code}
                            </span>
                            <button
                              onClick={() => copyCode(promo.code)}
                              className="text-gray-400 hover:text-black transition-colors"
                              title="Скопіювати код"
                            >
                              {copiedCode === promo.code ? (
                                <Check className="w-3.5 h-3.5 text-emerald-500" />
                              ) : (
                                <Copy className="w-3.5 h-3.5" />
                              )}
                            </button>
                          </div>
                        </TableCell>

                        {/* Discount */}
                        <TableCell>
                          <span className="inline-flex items-center gap-1 text-sm font-semibold text-black">
                            <Tag className="w-3.5 h-3.5 text-gray-400" />
                            {promo.discountPercent}%
                          </span>
                        </TableCell>

                        {/* Status */}
                        <TableCell>
                          <div className="flex flex-col gap-1">
                            {promo.active ? (
                              <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md w-fit">
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                                Активний
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 text-xs font-medium text-gray-500 bg-gray-100 px-2 py-0.5 rounded-md w-fit">
                                <span className="w-1.5 h-1.5 rounded-full bg-gray-400" />
                                Неактивний
                              </span>
                            )}
                            {expired && (
                              <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-red-500 bg-red-50 px-2 py-0.5 rounded-md w-fit">
                                <AlertTriangle className="w-2.5 h-2.5" />
                                Минув термін
                              </span>
                            )}
                            {exhausted && !expired && (
                              <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-amber-600 bg-amber-50 px-2 py-0.5 rounded-md w-fit">
                                <AlertTriangle className="w-2.5 h-2.5" />
                                Вичерпано
                              </span>
                            )}
                          </div>
                        </TableCell>

                        {/* Used */}
                        <TableCell className="text-sm text-gray-600">
                          {promo.usedCount}
                          {promo.maxUses > 0 && (
                            <span className="text-gray-400">
                              {" "}
                              / {promo.maxUses}
                            </span>
                          )}
                          {promo.maxUses === 0 && (
                            <span className="text-gray-400"> / ∞</span>
                          )}
                        </TableCell>

                        {/* Expiry */}
                        <TableCell className="text-sm text-gray-500">
                          {promo.expiresAt ? (
                            <span
                              className={
                                expired ? "text-red-500 font-medium" : ""
                              }
                            >
                              {formatDate(promo.expiresAt)}
                            </span>
                          ) : (
                            <span className="text-gray-300">Безстроково</span>
                          )}
                        </TableCell>

                        {/* Created */}
                        <TableCell className="text-sm text-gray-400">
                          {formatDate(promo.createdAt)}
                        </TableCell>

                        {/* Actions */}
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-1">
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 rounded-lg"
                              onClick={() => handleToggle(promo.id, promo.active)}
                              disabled={togglingId === promo.id}
                              title={
                                promo.active ? "Вимкнути промокод" : "Увімкнути промокод"
                              }
                            >
                              {togglingId === promo.id ? (
                                <Loader2 className="w-4 h-4 animate-spin text-gray-400" />
                              ) : promo.active ? (
                                <PowerOff className="w-4 h-4 text-gray-400 hover:text-amber-600" />
                              ) : (
                                <Power className="w-4 h-4 text-emerald-500 hover:text-emerald-600" />
                              )}
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 text-gray-400 hover:text-red-600 rounded-lg"
                              onClick={() => setDeleteId(promo.id)}
                              title="Видалити промокод"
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

            {/* Mobile Cards */}
            <div className="md:hidden space-y-3">
              {codes.map((promo) => {
                const expired = isExpired(promo.expiresAt);
                const exhausted =
                  promo.maxUses > 0 && promo.usedCount >= promo.maxUses;
                const dimmed = expired || !promo.active || exhausted;

                return (
                  <Card
                    key={promo.id}
                    className={`border-gray-200 ${
                      dimmed ? "opacity-60" : ""
                    } ${expired ? "border-red-200" : ""}`}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex-1 min-w-0">
                          {/* Code & Discount */}
                          <div className="flex items-center gap-2 mb-2">
                            <span className="font-mono font-bold text-base text-black tracking-wide">
                              {promo.code}
                            </span>
                            <button
                              onClick={() => copyCode(promo.code)}
                              className="text-gray-400 hover:text-black transition-colors shrink-0"
                            >
                              {copiedCode === promo.code ? (
                                <Check className="w-3.5 h-3.5 text-emerald-500" />
                              ) : (
                                <Copy className="w-3.5 h-3.5" />
                              )}
                            </button>
                            <span className="inline-flex items-center gap-1 text-sm font-semibold text-black bg-gray-100 px-2 py-0.5 rounded-md shrink-0">
                              <Tag className="w-3 h-3 text-gray-400" />
                              {promo.discountPercent}%
                            </span>
                          </div>

                          {/* Status badges */}
                          <div className="flex flex-wrap gap-1.5 mb-3">
                            {promo.active ? (
                              <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md">
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                                Активний
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-gray-500 bg-gray-100 px-2 py-0.5 rounded-md">
                                <span className="w-1.5 h-1.5 rounded-full bg-gray-400" />
                                Неактивний
                              </span>
                            )}
                            {expired && (
                              <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-red-500 bg-red-50 px-2 py-0.5 rounded-md">
                                <AlertTriangle className="w-2.5 h-2.5" />
                                Минув термін
                              </span>
                            )}
                            {exhausted && !expired && (
                              <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-amber-600 bg-amber-50 px-2 py-0.5 rounded-md">
                                <AlertTriangle className="w-2.5 h-2.5" />
                                Вичерпано
                              </span>
                            )}
                          </div>

                          {/* Details */}
                          <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-xs">
                            <div className="text-gray-400">Використано</div>
                            <div className="text-gray-700 font-medium">
                              {promo.usedCount}
                              {promo.maxUses > 0
                                ? ` / ${promo.maxUses}`
                                : " / ∞"}
                            </div>
                            <div className="text-gray-400 flex items-center gap-1">
                              <Calendar className="w-3 h-3" />
                              Термін дії
                            </div>
                            <div
                              className={`font-medium ${
                                expired ? "text-red-500" : "text-gray-700"
                              }`}
                            >
                              {promo.expiresAt
                                ? formatDate(promo.expiresAt)
                                : "Безстроково"}
                            </div>
                            <div className="text-gray-400">Створено</div>
                            <div className="text-gray-500">
                              {formatDate(promo.createdAt)}
                            </div>
                          </div>
                        </div>

                        {/* Actions */}
                        <div className="flex flex-col gap-1 shrink-0">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 rounded-lg"
                            onClick={() => handleToggle(promo.id, promo.active)}
                            disabled={togglingId === promo.id}
                            title={
                              promo.active
                                ? "Вимкнути промокод"
                                : "Увімкнути промокод"
                            }
                          >
                            {togglingId === promo.id ? (
                              <Loader2 className="w-4 h-4 animate-spin text-gray-400" />
                            ) : promo.active ? (
                              <PowerOff className="w-4 h-4 text-gray-400" />
                            ) : (
                              <Power className="w-4 h-4 text-emerald-500" />
                            )}
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-gray-400 hover:text-red-600 rounded-lg"
                            onClick={() => setDeleteId(promo.id)}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </>
        )}
      </div>

      {/* Add Promo Code Dialog */}
      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Ticket className="w-5 h-5" />
              Новий промокод
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            {/* Code */}
            <div className="space-y-2">
              <Label htmlFor="code" className="text-sm font-medium">
                Код промокоду
              </Label>
              <Input
                id="code"
                placeholder="Наприклад: SUMMER2025"
                value={form.code}
                onChange={(e) =>
                  setForm({ ...form, code: e.target.value.toUpperCase() })
                }
                className="h-9 font-mono uppercase tracking-wider"
                maxLength={30}
              />
              <p className="text-[11px] text-gray-400">
                Літери та цифри. Код автоматично переводиться у верхній регістр.
              </p>
            </div>

            {/* Discount */}
            <div className="space-y-2">
              <Label htmlFor="discount" className="text-sm font-medium">
                Відсоток знижки
              </Label>
              <div className="flex items-center gap-2">
                <Input
                  id="discount"
                  type="number"
                  min={1}
                  max={99}
                  value={form.discountPercent}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      discountPercent: parseInt(e.target.value) || 1,
                    })
                  }
                  className="h-9 w-24"
                />
                <span className="text-sm text-gray-500 font-medium">%</span>
              </div>
              <p className="text-[11px] text-gray-400">
                Від 1 до 99 відсотків
              </p>
            </div>

            {/* Max Uses */}
            <div className="space-y-2">
              <Label htmlFor="maxUses" className="text-sm font-medium">
                Макс. використань
              </Label>
              <div className="flex items-center gap-2">
                <Input
                  id="maxUses"
                  type="number"
                  min={0}
                  value={form.maxUses}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      maxUses: Math.max(0, parseInt(e.target.value) || 0),
                    })
                  }
                  className="h-9 w-24"
                />
                <span className="text-sm text-gray-500 font-medium">
                  {form.maxUses === 0 ? "∞ Безліміт" : "разів"}
                </span>
              </div>
              <p className="text-[11px] text-gray-400">
                0 = необмежена кількість використань
              </p>
            </div>

            {/* Expiry Date */}
            <div className="space-y-2">
              <Label htmlFor="expiresAt" className="text-sm font-medium">
                Дата закінчення
              </Label>
              <Input
                id="expiresAt"
                type="date"
                value={form.expiresAt}
                onChange={(e) =>
                  setForm({ ...form, expiresAt: e.target.value })
                }
                className="h-9"
                min={new Date().toISOString().split("T")[0]}
              />
              <p className="text-[11px] text-gray-400">
                Необов&apos;язково. Залиште порожнім для безстрокового промокоду.
              </p>
            </div>

            {/* Active toggle */}
            <div className="flex items-center justify-between rounded-lg border border-gray-200 p-3">
              <div>
                <Label className="text-sm font-medium cursor-pointer">
                  Активний
                </Label>
                <p className="text-[11px] text-gray-400">
                  {form.active
                    ? "Промокод буде доступний для використання"
                    : "Промокод буде створений як неактивний"}
                </p>
              </div>
              <Switch
                checked={form.active}
                onCheckedChange={(checked) =>
                  setForm({ ...form, active: checked })
                }
              />
            </div>
          </div>
          <DialogFooter className="gap-2">
            <Button
              variant="outline"
              onClick={() => setAddOpen(false)}
              className="rounded-lg"
            >
              Скасувати
            </Button>
            <Button
              onClick={handleCreate}
              disabled={submitting || !form.code.trim()}
              className="bg-black text-white hover:bg-gray-800 rounded-lg"
            >
              {submitting ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                "Створити"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Видалити промокод?</AlertDialogTitle>
            <AlertDialogDescription>
              Промокод{" "}
              <span className="font-mono font-bold text-black">
                {deleteCode?.code}
              </span>{" "}
              буде назавжди видалено. Цю дію неможливо скасувати.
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
