"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import AdminSidebar from "@/components/AdminSidebar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import ConditionBadge from "@/components/ConditionBadge";
import { Checkbox } from "@/components/ui/checkbox";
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
  Pencil,
  Trash2,
  Plus,
  Search,
  Loader2,
  Eye,
  EyeOff,
  Copy,
  Image as ImageIcon,
} from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { toast } from "sonner";

interface Product {
  id: string;
  name: string;
  price: number;
  condition: string;
  category: string;
  available: boolean;
  imageUrl?: string | null;
  createdAt: string;
}

function AvailabilityBadge({ available }: { available: boolean }) {
  return (
    <span
      className={`inline-flex items-center text-xs font-semibold px-2 py-0.5 rounded-md uppercase tracking-wide ${
        available
          ? "bg-emerald-500 text-white"
          : "bg-red-500 text-white"
      }`}
    >
      {available ? "Доступний" : "Продано"}
    </span>
  );
}

export default function AdminProductsPage() {
  const router = useRouter();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [bulkDeleteOpen, setBulkDeleteOpen] = useState(false);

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
    fetchProducts();
  }, [search]);

  async function fetchProducts() {
    try {
      const params = new URLSearchParams();
      if (search) params.set("search", search);
      const res = await fetch(`/api/products?${params.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setProducts(data);
      }
    } catch (error) {
      console.error("Error fetching products:", error);
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete() {
    if (!deleteId) return;
    try {
      const res = await fetch(`/api/products/${deleteId}`, { method: "DELETE" });
      if (res.ok) {
        toast.success("Товар видалено");
        setProducts(products.filter((p) => p.id !== deleteId));
        selectedIds.delete(deleteId);
        setSelectedIds(new Set(selectedIds));
      } else {
        toast.error("Помилка видалення");
      }
    } catch {
      toast.error("Помилка з'єднання");
    } finally {
      setDeleteId(null);
    }
  }

  async function handleBulkDelete() {
    try {
      const ids = Array.from(selectedIds);
      await Promise.all(ids.map((id) => fetch(`/api/products/${id}`, { method: "DELETE" })));
      toast.success(`Видалено ${ids.length} товарів`);
      setProducts(products.filter((p) => !selectedIds.has(p.id)));
      setSelectedIds(new Set());
    } catch {
      toast.error("Помилка видалення");
    } finally {
      setBulkDeleteOpen(false);
    }
  }

  async function toggleAvailability(product: Product) {
    try {
      const res = await fetch(`/api/products/${product.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ available: !product.available }),
      });
      if (res.ok) {
        setProducts(
          products.map((p) =>
            p.id === product.id ? { ...p, available: !p.available } : p
          )
        );
        toast.success(product.available ? "Товар приховано" : "Товар доступний");
      } else {
        toast.error("Помилка оновлення");
      }
    } catch {
      toast.error("Помилка з'єднання");
    }
  }

  async function duplicateProduct(product: Product) {
    try {
      const res = await fetch("/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: `${product.name} (копія)`,
          description: "Дублікат товару",
          price: product.price,
          condition: product.condition,
          category: product.category,
          available: true,
        }),
      });
      if (res.ok) {
        toast.success("Товар дубльовано");
        fetchProducts();
      } else {
        toast.error("Помилка дублювання");
      }
    } catch {
      toast.error("Помилка з'єднання");
    }
  }

  function toggleSelect(id: string) {
    const next = new Set(selectedIds);
    if (next.has(id)) {
      next.delete(id);
    } else {
      next.add(id);
    }
    setSelectedIds(next);
  }

  function toggleSelectAll() {
    if (selectedIds.size === products.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(products.map((p) => p.id)));
    }
  }

  return (
    <div className="min-h-screen flex bg-gray-50">
      <AdminSidebar />

      <div className="flex-1 p-6 lg:p-8 md:pt-6 pt-20">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-black">Товари</h1>
            <p className="text-sm text-gray-500 mt-1">
              Керування каталогом товарів
            </p>
          </div>
          <div className="flex items-center gap-2">
            {selectedIds.size > 0 && (
              <Button
                variant="outline"
                size="sm"
                className="text-red-600 border-red-200 hover:bg-red-50 rounded-xl"
                onClick={() => setBulkDeleteOpen(true)}
              >
                <Trash2 className="w-4 h-4 mr-1.5" />
                Видалити ({selectedIds.size})
              </Button>
            )}
            <Link href="/admin/dashboard/products/new">
              <Button className="bg-black text-white hover:bg-gray-800 rounded-xl">
                <Plus className="w-4 h-4 mr-2" />
                Додати товар
              </Button>
            </Link>
          </div>
        </div>

        {/* Search */}
        <div className="mb-6">
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input
              placeholder="Пошук товарів..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10 rounded-xl"
            />
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-gray-400" />
          </div>
        ) : products.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-xl shadow-sm">
            <ImageIcon className="w-12 h-12 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500 text-lg">Товарів ще немає</p>
            <p className="text-gray-400 text-sm mt-1">
              Додайте перший товар до каталогу
            </p>
            <Link href="/admin/dashboard/products/new">
              <Button className="mt-4 bg-black text-white hover:bg-gray-800 rounded-xl">
                <Plus className="w-4 h-4 mr-2" />
                Додати товар
              </Button>
            </Link>
          </div>
        ) : (
          <div className="bg-white rounded-xl shadow-sm overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="border-b border-gray-100">
                  <TableHead className="w-10">
                    <Checkbox
                      checked={selectedIds.size === products.length && products.length > 0}
                      onCheckedChange={toggleSelectAll}
                    />
                  </TableHead>
                  <TableHead className="text-xs">Фото</TableHead>
                  <TableHead className="text-xs">Назва</TableHead>
                  <TableHead className="text-xs">Категорія</TableHead>
                  <TableHead className="text-xs">Стан</TableHead>
                  <TableHead className="text-xs text-right">Ціна</TableHead>
                  <TableHead className="text-xs">Статус</TableHead>
                  <TableHead className="text-xs text-right">Дії</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {products.map((product) => (
                  <TableRow key={product.id} className="border-b border-gray-50 last:border-0">
                    <TableCell>
                      <Checkbox
                        checked={selectedIds.has(product.id)}
                        onCheckedChange={() => toggleSelect(product.id)}
                      />
                    </TableCell>
                    <TableCell>
                      {product.imageUrl ? (
                        <div className="w-10 h-10 rounded-lg bg-gray-100 overflow-hidden">
                          <Image
                            src={product.imageUrl}
                            alt={product.name}
                            width={40}
                            height={40}
                            className="w-full h-full object-cover"
                          />
                        </div>
                      ) : (
                        <div className="w-10 h-10 rounded-lg bg-gray-100 flex items-center justify-center">
                          <ImageIcon className="w-4 h-4 text-gray-300" />
                        </div>
                      )}
                    </TableCell>
                    <TableCell className="font-medium text-sm text-black max-w-[200px] truncate">
                      {product.name}
                    </TableCell>
                    <TableCell className="text-sm text-gray-600">
                      {product.category}
                    </TableCell>
                    <TableCell>
                      <ConditionBadge condition={product.condition} size="sm" />
                    </TableCell>
                    <TableCell className="text-sm text-right font-medium">
                      {product.price.toLocaleString("uk-UA")} ₴
                    </TableCell>
                    <TableCell>
                      <AvailabilityBadge available={product.available} />
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-gray-400 hover:text-black rounded-lg"
                          onClick={() => toggleAvailability(product)}
                          title={product.available ? "Приховати" : "Показати"}
                        >
                          {product.available ? (
                            <Eye className="w-4 h-4" />
                          ) : (
                            <EyeOff className="w-4 h-4" />
                          )}
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-gray-400 hover:text-black rounded-lg"
                          onClick={() => duplicateProduct(product)}
                          title="Дублювати"
                        >
                          <Copy className="w-4 h-4" />
                        </Button>
                        <Link href={`/admin/dashboard/products/${product.id}`}>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-gray-500 hover:text-black rounded-lg"
                          >
                            <Pencil className="w-4 h-4" />
                          </Button>
                        </Link>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-gray-500 hover:text-red-600 rounded-lg"
                          onClick={() => setDeleteId(product.id)}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </div>

      {/* Single Delete Confirmation */}
      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Видалити товар?</AlertDialogTitle>
            <AlertDialogDescription>
              Цю дію неможливо скасувати. Товар буде назавжди видалено з
              каталогу.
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

      {/* Bulk Delete Confirmation */}
      <AlertDialog open={bulkDeleteOpen} onOpenChange={setBulkDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Видалити {selectedIds.size} товарів?</AlertDialogTitle>
            <AlertDialogDescription>
              Цю дію неможливо скасувати. Обрані товари будуть назавжди видалені з каталогу.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Скасувати</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleBulkDelete}
              className="bg-red-600 text-white hover:bg-red-700"
            >
              Видалити всі
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
