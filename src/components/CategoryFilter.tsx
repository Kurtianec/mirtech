"use client";

import { useMemo, useState, useEffect } from "react";
import { motion } from "framer-motion";

interface Category {
  id: string;
  name: string;
  sortOrder: number;
}

interface CategoryFilterProps {
  selected: string;
  onSelect: (category: string) => void;
  products?: { category: string }[];
}

export default function CategoryFilter({ selected, onSelect, products = [] }: CategoryFilterProps) {
  const [categories, setCategories] = useState<Category[]>([]);

  useEffect(() => {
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
    fetchCategories();
  }, []);

  const allCategories = useMemo(() => {
    return ["Всі", ...categories.map((c) => c.name)];
  }, [categories]);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { "Всі": products.length };
    for (const p of products) {
      counts[p.category] = (counts[p.category] || 0) + 1;
    }
    return counts;
  }, [products]);

  return (
    <div className="flex flex-wrap gap-2 mb-8">
      {allCategories.map((cat) => {
        const isActive = selected === cat;
        const count = categoryCounts[cat] || 0;

        return (
          <button
            key={cat}
            onClick={() => onSelect(cat)}
            className={`relative px-4 py-2 text-sm font-medium rounded-xl transition-all duration-200 flex items-center gap-2 ${
              isActive
                ? "bg-black text-white"
                : "bg-gray-100 text-gray-500 hover:bg-gray-200"
            }`}
          >
            {isActive && (
              <motion.div
                layoutId="activeCategory"
                className="absolute inset-0 bg-black rounded-xl"
                transition={{ type: "spring", bounce: 0.2, duration: 0.4 }}
              />
            )}
            <span className="relative z-10">{cat}</span>
            {count > 0 && (
              <span
                className={`relative z-10 text-xs px-1.5 py-0.5 rounded-lg ${
                  isActive
                    ? "bg-white/20 text-white"
                    : "bg-gray-200 text-gray-500"
                }`}
              >
                {count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
