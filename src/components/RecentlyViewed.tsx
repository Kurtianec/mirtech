"use client";

import { useState, useEffect } from "react";
import ProductCard from "@/components/ProductCard";
import { Eye } from "lucide-react";
import { motion } from "framer-motion";

interface RecentlyViewedProduct {
  id: string;
  name: string;
  price: number;
  condition: string;
  category: string;
  processor?: string | null;
  ram?: string | null;
  storage?: string | null;
  imageUrl?: string | null;
  available?: boolean;
  createdAt?: string;
}

export default function RecentlyViewed() {
  const [products, setProducts] = useState<RecentlyViewedProduct[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchRecentlyViewed() {
      try {
        // Get viewed product IDs from localStorage
        const viewed = localStorage.getItem("mirtech_recently_viewed");
        if (!viewed) {
          setLoading(false);
          return;
        }

        const ids: string[] = JSON.parse(viewed);
        if (ids.length === 0) {
          setLoading(false);
          return;
        }

        // Fetch products by IDs
        const res = await fetch(`/api/products?ids=${ids.join(",")}`);
        if (res.ok) {
          const data = await res.json();
          // Sort by the order they were viewed
          const sorted = ids
            .map((id) => data.find((p: RecentlyViewedProduct) => p.id === id))
            .filter(Boolean) as RecentlyViewedProduct[];
          setProducts(sorted.slice(0, 4));
        }
      } catch {
        // silent
      } finally {
        setLoading(false);
      }
    }
    fetchRecentlyViewed();
  }, []);

  if (loading || products.length === 0) return null;

  return (
    <section className="py-10 bg-white dark:bg-black">
      <div className="px-4 sm:px-6 lg:px-10">
        <motion.div
          className="flex items-center gap-2 mb-6"
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
        >
          <Eye className="w-4 h-4 text-gray-400" />
          <h2 className="text-lg font-bold text-black dark:text-white tracking-[-0.01em]">
            Ви нещодавно дивились
          </h2>
        </motion.div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {products.map((product, i) => (
            <ProductCard key={product.id} product={product} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
}
