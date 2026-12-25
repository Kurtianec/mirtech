"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import AdminSidebar from "@/components/AdminSidebar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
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
  DialogFooter,
} from "@/components/ui/dialog";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, Upload, Save, ArrowLeft, Plus } from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";
import Image from "next/image";

interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  condition: string;
  category: string;
  processor?: string | null;
  ram?: string | null;
  storage?: string | null;
  year?: string | null;
  imageUrl?: string | null;
  available: boolean;
}

interface Category {
  id: string;
  name: string;
  sortOrder: number;
}

export default function AdminEditProductPage() {
  const router = useRouter();
  const params = useParams();
  const [loading, setLoading] = useState(false);
  const [pageLoading, setPageLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [imageUrl, setImageUrl] = useState("");
  const [categories, setCategories] = useState<Category[]>([]);
  const [addCategoryOpen, setAddCategoryOpen] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState("");
  const [addingCategory, setAddingCategory] = useState(false);
  const [form, setForm] = useState({
    name: "",
    description: "",
    price: "",
    condition: "Отличное",
    category: "",
    processor: "",
    ram: "",
    storage: "",
    year: "",
    available: true,
  });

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
    fetchCategories();
  }, []);

  async function fetchCategories() {
    try {
      const res = await fetch("/api/categories");
      if (res.ok) {
        const data = await res.json();
        setCategories(data);
      }
    } catch {
      // silent
    }
  }

  useEffect(() => {
    async function fetchProduct() {
      try {
        const res = await fetch(`/api/products/${params.id}`);
        if (res.ok) {
          const product: Product = await res.json();
          setForm({
            name: product.name,
            description: product.description,
            price: String(product.price),
            condition: product.condition,
            category: product.category,
            processor: product.processor || "",
            ram: product.ram || "",
            storage: product.storage || "",
            year: product.year || "",
            available: product.available,
          });
          setImageUrl(product.imageUrl || "");
        }
      } catch (error) {
        console.error("Error fetching product:", error);
      } finally {
        setPageLoading(false);
      }
    }

    if (params.id) {
      fetchProduct();
    }
  }, [params.id]);

  async function handleAddCategory() {
    if (!newCategoryName.trim()) return;
    setAddingCategory(true);
    try {
      const res = await fetch("/api/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: newCategoryName.trim() }),
      });
      if (res.ok) {
        const cat = await res.json();
        setCategories((prev) => [...prev, cat]);
        setForm((prev) => ({ ...prev, category: cat.name }));
        setNewCategoryName("");
        setAddCategoryOpen(false);
        toast.success("Категорію додано");
      } else {
        const data = await res.json();
        toast.error(data.error || "Помилка додавання категорії");
      }
    } catch {
      toast.error("Помилка з'єднання");
    } finally {
      setAddingCategory(false);
    }
  }

  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      if (res.ok) {
        const data = await res.json();
        setImageUrl(data.imageUrl);
        toast.success("Зображення завантажено");
      } else {
        toast.error("Помилка завантаження");
      }
    } catch {
      toast.error("Помилка з'єднання");
    } finally {
      setUploading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await fetch(`/api/products/${params.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          price: Number(form.price),
          imageUrl: imageUrl || null,
          processor: form.processor || null,
          ram: form.ram || null,
          storage: form.storage || null,
          year: form.year || null,
        }),
      });

      if (res.ok) {
        toast.success("Товар оновлено");
        router.push("/admin/dashboard/products");
      } else {
        const data = await res.json();
        toast.error(data.error || "Помилка оновлення");
      }
    } catch {
      toast.error("Помилка з'єднання");
    } finally {
      setLoading(false);
    }
  }

  if (pageLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <Loader2 className="w-8 h-8 animate-spin text-gray-400" />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex bg-gray-50">
      <AdminSidebar />

      <div className="flex-1 p-6 lg:p-8">
        <div className="flex items-center gap-4 mb-6">
          <Link href="/admin/dashboard/products">
            <Button variant="ghost" size="icon" className="text-gray-500">
              <ArrowLeft className="w-5 h-5" />
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-black">Редагувати товар</h1>
            <p className="text-sm text-gray-500 mt-1">
              Змініть інформацію про товар
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Main Info */}
            <div className="lg:col-span-2 space-y-6">
              <Card className="border-gray-200">
                <CardHeader>
                  <CardTitle className="text-sm font-semibold">
                    Основна інформація
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label htmlFor="name" className="text-sm">
                      Назва *
                    </Label>
                    <Input
                      id="name"
                      value={form.name}
                      onChange={(e) =>
                        setForm({ ...form, name: e.target.value })
                      }
                      placeholder='MacBook Pro 14" M3 Pro'
                      className="mt-1"
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="description" className="text-sm">
                      Опис *
                    </Label>
                    <Textarea
                      id="description"
                      value={form.description}
                      onChange={(e) =>
                        setForm({ ...form, description: e.target.value })
                      }
                      placeholder="Детальний опис товару..."
                      className="mt-1"
                      rows={4}
                      required
                    />
                  </div>
                </CardContent>
              </Card>

              <Card className="border-gray-200">
                <CardHeader>
                  <CardTitle className="text-sm font-semibold">
                    Характеристики
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="processor" className="text-sm">
                        Процесор
                      </Label>
                      <Input
                        id="processor"
                        value={form.processor}
                        onChange={(e) =>
                          setForm({ ...form, processor: e.target.value })
                        }
                        placeholder="M3 Pro"
                        className="mt-1"
                      />
                    </div>
                    <div>
                      <Label htmlFor="ram" className="text-sm">
                        Оперативна пам&apos;ять
                      </Label>
                      <Input
                        id="ram"
                        value={form.ram}
                        onChange={(e) =>
                          setForm({ ...form, ram: e.target.value })
                        }
                        placeholder="18GB"
                        className="mt-1"
                      />
                    </div>
                    <div>
                      <Label htmlFor="storage" className="text-sm">
                        Накопичувач
                      </Label>
                      <Input
                        id="storage"
                        value={form.storage}
                        onChange={(e) =>
                          setForm({ ...form, storage: e.target.value })
                        }
                        placeholder="512GB SSD"
                        className="mt-1"
                      />
                    </div>
                    <div>
                      <Label htmlFor="year" className="text-sm">
                        Рік випуску
                      </Label>
                      <Input
                        id="year"
                        value={form.year}
                        onChange={(e) =>
                          setForm({ ...form, year: e.target.value })
                        }
                        placeholder="2023"
                        className="mt-1"
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              <Card className="border-gray-200">
                <CardHeader>
                  <CardTitle className="text-sm font-semibold">
                    Ціна та категорія
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label htmlFor="price" className="text-sm">
                      Ціна (₴) *
                    </Label>
                    <Input
                      id="price"
                      type="number"
                      value={form.price}
                      onChange={(e) =>
                        setForm({ ...form, price: e.target.value })
                      }
                      placeholder="58000"
                      className="mt-1"
                      required
                    />
                  </div>
                  <div>
                    <div className="flex items-center justify-between">
                      <Label className="text-sm">Категорія *</Label>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="h-6 px-2 text-xs text-gray-400 hover:text-black"
                        onClick={() => setAddCategoryOpen(true)}
                      >
                        <Plus className="w-3 h-3 mr-1" />
                        Додати
                      </Button>
                    </div>
                    <Select
                      value={form.category}
                      onValueChange={(v) => setForm({ ...form, category: v })}
                    >
                      <SelectTrigger className="mt-1">
                        <SelectValue placeholder="Оберіть категорію" />
                      </SelectTrigger>
                      <SelectContent>
                        {categories.map((cat) => (
                          <SelectItem key={cat.id} value={cat.name}>
                            {cat.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label className="text-sm">Стан *</Label>
                    <Select
                      value={form.condition}
                      onValueChange={(v) => setForm({ ...form, condition: v })}
                    >
                      <SelectTrigger className="mt-1">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Отличное">Отличное</SelectItem>
                        <SelectItem value="Хорошее">Хорошее</SelectItem>
                        <SelectItem value="Среднее">Среднее</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="flex items-center justify-between">
                    <Label className="text-sm">Доступний</Label>
                    <Switch
                      checked={form.available}
                      onCheckedChange={(v) =>
                        setForm({ ...form, available: v })
                      }
                    />
                  </div>
                </CardContent>
              </Card>

              <Card className="border-gray-200">
                <CardHeader>
                  <CardTitle className="text-sm font-semibold">
                    Зображення
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {imageUrl ? (
                    <div className="relative aspect-square rounded-lg overflow-hidden bg-gray-50 mb-3">
                      <Image
                        src={imageUrl}
                        alt="Preview"
                        fill
                        className="object-cover"
                      />
                    </div>
                  ) : null}
                  <label className="flex items-center justify-center gap-2 px-4 py-3 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:border-gray-400 transition-colors">
                    <Upload className="w-4 h-4 text-gray-400" />
                    <span className="text-sm text-gray-500">
                      {uploading ? "Завантаження..." : "Завантажити фото"}
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="hidden"
                      disabled={uploading}
                    />
                  </label>
                </CardContent>
              </Card>

              <Button
                type="submit"
                className="w-full bg-black text-white hover:bg-gray-800 py-6"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Збереження...
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4 mr-2" />
                    Зберегти зміни
                  </>
                )}
              </Button>
            </div>
          </div>
        </form>
      </div>

      {/* Add Category Dialog */}
      <Dialog open={addCategoryOpen} onOpenChange={setAddCategoryOpen}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Нова категорія</DialogTitle>
          </DialogHeader>
          <div className="py-4">
            <Label htmlFor="categoryName" className="text-sm">
              Назва категорії
            </Label>
            <Input
              id="categoryName"
              value={newCategoryName}
              onChange={(e) => setNewCategoryName(e.target.value)}
              placeholder="Наприклад: MacBook Air"
              className="mt-1"
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  handleAddCategory();
                }
              }}
            />
          </div>
          <DialogFooter>
            <Button
              variant="ghost"
              onClick={() => setAddCategoryOpen(false)}
            >
              Скасувати
            </Button>
            <Button
              onClick={handleAddCategory}
              disabled={!newCategoryName.trim() || addingCategory}
              className="bg-black text-white hover:bg-gray-800"
            >
              {addingCategory ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <>
                  <Plus className="w-4 h-4 mr-1" />
                  Додати
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
