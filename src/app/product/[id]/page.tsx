"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import OrderModal from "@/components/OrderModal";
import VisitTracker from "@/components/VisitTracker";
import ConditionBadge from "@/components/ConditionBadge";
import ProductCard from "@/components/ProductCard";
import ScrollToTop from "@/components/ScrollToTop";
import { Button } from "@/components/ui/button";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import {
  Cpu,
  MemoryStick,
  HardDrive,
  Calendar,
  ArrowLeft,
  Loader2,
  Heart,
  Share2,
  CheckCircle2,
} from "lucide-react";
import { useFavorites } from "@/lib/favorites";
import { toast } from "sonner";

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
  available?: boolean;
  createdAt: string;
}

export default function ProductDetailPage() {
  const params = useParams();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);
  const { isFavorite, toggleFavorite } = useFavorites();

  useEffect(() => {
    async function fetchProduct() {
      try {
        const res = await fetch(`/api/products/${params.id}`);
        if (res.ok) {
          const data = await res.json();
          setProduct(data);

          // Track recently viewed
          try {
            const viewed = JSON.parse(localStorage.getItem("mirtech_recently_viewed") || "[]");
            const filtered = viewed.filter((id: string) => id !== data.id);
            filtered.unshift(data.id);
            localStorage.setItem("mirtech_recently_viewed", JSON.stringify(filtered.slice(0, 10)));
          } catch {}

          // Fetch related products
          const relatedRes = await fetch(
            `/api/products?category=${encodeURIComponent(data.category)}`
          );
          if (relatedRes.ok) {
            const related = await relatedRes.json();
            setRelatedProducts(
              related.filter((p: Product) => p.id !== data.id).slice(0, 4)
            );
          }
        }
      } catch (error) {
        console.error("Error fetching product:", error);
      } finally {
        setLoading(false);
      }
    }

    if (params.id) {
      fetchProduct();
    }
  }, [params.id]);

  function handleFavorite() {
    if (!product) return;
    toggleFavorite(product.id);
    toast.success(isFavorite(product.id) ? "Видалено з обраного" : "Додано до обраного");
  }

  function handleShare() {
    if (!product) return;
    const url = `${window.location.origin}/product/${product.id}`;
    navigator.clipboard.writeText(url).then(() => {
      toast.success("Посилання скопійовано!");
    }).catch(() => {
      toast.error("Не вдалося скопіювати");
    });
  }

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col bg-white">
        <Header />
        <main className="flex-1 flex items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-gray-400" />
        </main>
        <Footer />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen flex flex-col bg-white">
        <VisitTracker />
        <Header />
        <main className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-black">Товар не знайдено</h2>
            <p className="text-gray-500 mt-2">
              Цей товар більше не доступний
            </p>
            <Link href="/">
              <Button className="mt-4 bg-black text-white hover:bg-gray-800 rounded-lg">
                <ArrowLeft className="w-4 h-4 mr-2" />
                На головну
              </Button>
            </Link>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const specs = [
    { icon: Cpu, label: "Процесор", value: product.processor },
    { icon: MemoryStick, label: "Оперативна пам'ять", value: product.ram },
    { icon: HardDrive, label: "Накопичувач", value: product.storage },
    { icon: Calendar, label: "Рік випуску", value: product.year },
  ].filter((s) => s.value);

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <VisitTracker />
      <Header />
      <ScrollToTop />

      <main className="flex-1">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          {/* Breadcrumb */}
          <Breadcrumb className="mb-6">
            <BreadcrumbList>
              <BreadcrumbItem>
                <BreadcrumbLink href="/">Головна</BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbLink href="/#catalog">Каталог</BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <span className="text-gray-500 text-sm">{product.name}</span>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>

          {/* Product */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
            {/* Image */}
            <div className="aspect-square bg-gray-50 rounded-2xl overflow-hidden border border-gray-100">
              {product.imageUrl ? (
                <Image
                  src={product.imageUrl}
                  alt={product.name}
                  width={800}
                  height={800}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="flex items-center justify-center h-full">
                  <svg
                    className="w-24 h-24 text-gray-300"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={1}
                      d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                    />
                  </svg>
                </div>
              )}
            </div>

            {/* Details */}
            <div>
              <div className="flex items-center gap-2 mb-4">
                <ConditionBadge condition={product.condition} size="lg" />

                {!product.available && (
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-md bg-red-500 text-white uppercase tracking-wide">
                    Продано
                  </span>
                )}
              </div>

              <h1 className="text-2xl md:text-3xl font-bold text-black leading-tight">
                {product.name}
              </h1>

              <p className="text-3xl font-bold text-black mt-4">
                {product.price.toLocaleString("uk-UA")} ₴
              </p>

              {/* Action buttons row */}
              <div className="flex items-center gap-2 mt-4">
                <Button
                  variant="outline"
                  size="sm"
                  className="rounded-lg"
                  onClick={handleFavorite}
                >
                  <Heart className={`w-4 h-4 mr-1.5 ${isFavorite(product.id) ? "fill-black text-black" : ""}`} />
                  {isFavorite(product.id) ? "В обраному" : "В обране"}
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="rounded-lg"
                  onClick={handleShare}
                >
                  <Share2 className="w-4 h-4 mr-1.5" />
                  Поділитися
                </Button>
              </div>

              {/* Specs — flat grid cards */}
              <div className="mt-6 grid grid-cols-2 gap-3">
                {specs.map((spec) => (
                  <div
                    key={spec.label}
                    className="bg-gray-50 rounded-lg p-4 flex flex-col items-center text-center border border-gray-100"
                  >
                    <spec.icon className="w-5 h-5 text-gray-400 mb-2" />
                    <span className="text-[11px] text-gray-500 mb-0.5">
                      {spec.label}
                    </span>
                    <span className="font-semibold text-sm text-black">{spec.value}</span>
                  </div>
                ))}
              </div>

              {/* Description */}
              <div className="mt-6">
                <h3 className="text-sm font-semibold text-black mb-2">
                  Опис
                </h3>
                <p className="text-sm text-gray-600 leading-relaxed whitespace-pre-line">
                  {product.description}
                </p>
              </div>

              {/* Benefits */}
              <div className="mt-6 space-y-2">
                {[
                  "Перевірений та готовий до роботи",
                  "Гарантія повернення 14 днів",
                  "Доставка Новою Поштою та Укрпоштою",
                ].map((text) => (
                  <div key={text} className="flex items-center gap-2 text-sm text-gray-500">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                    {text}
                  </div>
                ))}
              </div>

              {/* Order Button */}
              <div className="mt-8">
                {product.available ? (
                  <OrderModal productName={product.name} productId={product.id} productPrice={product.price} />
                ) : (
                  <Button
                    className="w-full bg-gray-200 text-gray-500 cursor-not-allowed py-6 rounded-lg"
                    disabled
                  >
                    Товар продано
                  </Button>
                )}
              </div>
            </div>
          </div>

          {/* Related Products */}
          {relatedProducts.length > 0 && (
            <section className="mt-16">
              <h2 className="text-2xl font-bold text-black mb-6">
                Схожі товари
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {relatedProducts.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>
            </section>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
