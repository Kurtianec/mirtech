"use client";

import { useState, useEffect, useMemo } from "react";
import ProductCard, { ProductCardSkeleton } from "./ProductCard";
import CategoryFilter from "./CategoryFilter";
import { getConditionFilterConfig } from "./ConditionBadge";
import { Loader2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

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

interface ProductGridProps {
  searchQuery?: string;
}

const ITEMS_PER_PAGE = 6;

const sortOptions = [
  { value: "newest", label: "Спочатку нові" },
  { value: "cheapest", label: "Дешевші" },
  { value: "expensive", label: "Дорожчі" },
  { value: "name", label: "За назвою" },
];

const conditionPills = [
  { value: "", label: "Всі стани" },
  { value: "Отличное", label: "Отличное" },
  { value: "Хорошее", label: "Хорошее" },
  { value: "Среднее", label: "Среднее" },
];

export default function ProductGrid({ searchQuery = "" }: ProductGridProps) {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState("Всі");
  const [sortBy, setSortBy] = useState("newest");
  const [conditionFilter, setConditionFilter] = useState("");
  const [visibleCount, setVisibleCount] = useState(ITEMS_PER_PAGE);

  useEffect(() => {
    setVisibleCount(ITEMS_PER_PAGE);
  }, [selectedCategory, sortBy, conditionFilter, searchQuery]);

  useEffect(() => {
    async function fetchProducts() {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (selectedCategory && selectedCategory !== "Всі") {
          params.set("category", selectedCategory);
        }
        if (searchQuery) {
          params.set("search", searchQuery);
        }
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

    fetchProducts();
  }, [selectedCategory, searchQuery]);

  const filteredAndSorted = useMemo(() => {
    let result = [...products];

    // Filter by condition
    if (conditionFilter) {
      result = result.filter((p) => p.condition === conditionFilter);
    }

    // Sort
    switch (sortBy) {
      case "cheapest":
        result.sort((a, b) => a.price - b.price);
        break;
      case "expensive":
        result.sort((a, b) => b.price - a.price);
        break;
      case "name":
        result.sort((a, b) => a.name.localeCompare(b.name, "uk"));
        break;
      case "newest":
      default:
        result.sort(
          (a, b) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
        break;
    }

    return result;
  }, [products, sortBy, conditionFilter]);

  const visibleProducts = filteredAndSorted.slice(0, visibleCount);
  const hasMore = visibleCount < filteredAndSorted.length;

  return (
    <div>
      <CategoryFilter
        selected={selectedCategory}
        onSelect={setSelectedCategory}
        products={products}
      />

      {/* Controls */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
        <p className="text-sm text-gray-400">
          Знайдено{" "}
          <span className="font-semibold text-black">
            {filteredAndSorted.length}
          </span>{" "}
          {filteredAndSorted.length === 1
            ? "товар"
            : filteredAndSorted.length < 5
            ? "товари"
            : "товарів"}
        </p>
        <div className="flex items-center gap-3">
          {/* Condition Filter — modern soft pills */}
          <div className="flex items-center gap-1.5">
            {conditionPills.map((pill) => {
              const isActive = conditionFilter === pill.value;
              const config = pill.value ? getConditionFilterConfig(pill.value) : null;
              return (
                <button
                  key={pill.value}
                  onClick={() => setConditionFilter(pill.value)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg transition-all duration-200 border ${
                    isActive && config
                      ? "text-white shadow-sm border-transparent"
                      : isActive
                      ? "bg-black text-white shadow-sm border-black"
                      : config
                      ? "hover:shadow-sm border-transparent"
                      : "bg-gray-50 text-gray-500 hover:bg-gray-100 border-gray-200/60"
                  }`}
                  style={
                    isActive && config
                      ? { backgroundColor: config.activeBg }
                      : !isActive && config
                      ? { backgroundColor: config.bgColor, color: config.textColor }
                      : undefined
                  }
                >
                  {config && (
                    <span
                      className="w-1.5 h-1.5 rounded-full shrink-0"
                      style={{ backgroundColor: isActive ? "#fff" : config.dotColor }}
                    />
                  )}
                  {pill.label}
                </button>
              );
            })}
          </div>

          {/* Sort */}
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="px-3 py-1.5 text-xs font-medium rounded-xl bg-gray-100 text-gray-600 hover:bg-gray-200 focus:outline-none focus:ring-1 focus:ring-black transition-colors"
          >
            {sortOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <ProductCardSkeleton key={i} />
          ))}
        </div>
      ) : filteredAndSorted.length === 0 ? (
        <div className="text-center py-20">
          <p className="text-gray-500 text-lg">Товарів не знайдено</p>
          <p className="text-gray-400 text-sm mt-1">
            Спробуйте змінити фільтри або пошуковий запит
          </p>
        </div>
      ) : (
        <>
          <AnimatePresence mode="popLayout">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {visibleProducts.map((product, i) => (
                <ProductCard key={product.id} product={product} index={i} />
              ))}
            </div>
          </AnimatePresence>

          {hasMore && (
            <div className="mt-8 text-center">
              <button
                onClick={() => setVisibleCount((prev) => prev + ITEMS_PER_PAGE)}
                className="px-6 py-2.5 text-sm font-medium rounded-xl bg-black text-white hover:bg-gray-800 transition-colors"
              >
                Завантажити ще
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
