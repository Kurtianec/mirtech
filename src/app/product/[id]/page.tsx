"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import OrderModal from "@/components/OrderModal";
import VisitTracker from "@/components/VisitTracker";
import ProductCard from "@/components/ProductCard";
import { Badge } from "@/components/ui/badge";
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
} from "lucide-react";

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

function getConditionStyle(condition: string) {
  switch (condition) {
    case "Отличное":
      return "bg-emerald-50 text-emerald-700 border-emerald-200";
    case "Хорошее":
      return "bg-amber-50 text-amber-700 border-amber-200";
    case "Среднее":
      return "bg-red-50 text-red-700 border-red-200";
    default:
      return "bg-gray-50 text-gray-700 border-gray-200";
  }
}

export default function ProductDetailPage() {
  const params = useParams();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);

  useEffect(() => {
    async function fetchProduct() {
      try {
        const res = await fetch(`/api/products/${params.id}`);
        if (res.ok) {
          const data = await res.json();
          setProduct(data);

          // Fetch related products
          const relatedRes = await fetch(
            `/api/products?category=${encodeURIComponent(data.category)}`
          );
          if (relatedRes.ok) {
            const related = await relatedRes.json();
            setRelatedProducts(
              related.filter((p: Product) => p.id !== data.id).slice(0, 3)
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
              <Button className="mt-4 bg-black text-white hover:bg-gray-800">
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
            <div className="aspect-square bg-gray-50 rounded-lg overflow-hidden border border-gray-200">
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
              <Badge
                variant="outline"
                className={`text-xs font-medium mb-3 ${getConditionStyle(product.condition)}`}
              >
                {product.condition}
              </Badge>

              {!product.available && (
                <Badge variant="outline" className="text-xs font-medium mb-3 ml-2 bg-red-50 text-red-700 border-red-200">
                  Продано
                </Badge>
              )}

              <h1 className="text-2xl md:text-3xl font-bold text-black leading-tight">
                {product.name}
              </h1>

              <p className="text-3xl font-bold text-black mt-4">
                {product.price.toLocaleString("uk-UA")} ₴
              </p>

              {/* Specs */}
              <div className="mt-6 space-y-3">
                {specs.map((spec) => (
                  <div
                    key={spec.label}
                    className="flex items-center gap-3 text-sm"
                  >
                    <spec.icon className="w-4 h-4 text-gray-400 shrink-0" />
                    <span className="text-gray-500 w-40 shrink-0">
                      {spec.label}
                    </span>
                    <span className="font-medium text-black">{spec.value}</span>
                  </div>
                ))}
              </div>

              {/* Divider */}
              <div className="border-t border-gray-200 my-6" />

              {/* Description */}
              <div>
                <h3 className="text-sm font-semibold text-black mb-2">
                  Опис
                </h3>
                <p className="text-sm text-gray-600 leading-relaxed whitespace-pre-line">
                  {product.description}
                </p>
              </div>

              {/* Order Button */}
              <div className="mt-8">
                {product.available ? (
                  <OrderModal productName={product.name} />
                ) : (
                  <Button
                    className="w-full bg-gray-200 text-gray-500 cursor-not-allowed py-6"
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
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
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
