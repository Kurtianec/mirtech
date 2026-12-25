"use client";

import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ShoppingBag } from "lucide-react";

const names = [
  "Олексій", "Марія", "Дмитро", "Анна", "Віктор",
  "Катерина", "Андрій", "Юлія", "Максим", "Олена",
  "Тарас", "Світлана", "Роман", "Ірина", "Владислав",
];

const cities = [
  "Києві", "Львові", "Одесі", "Харкові", "Дніпрі",
  "Вінниці", "Житомирі", "Полтаві", "Чернігові", "Тернополі",
];

interface ProductHint {
  name: string;
}

export default function SocialProof() {
  const [visible, setVisible] = useState(false);
  const [message, setMessage] = useState("");
  const [products, setProducts] = useState<ProductHint[]>([]);

  // Fetch products once
  useEffect(() => {
    async function fetchProducts() {
      try {
        const res = await fetch("/api/products");
        if (res.ok) {
          const data = await res.json();
          setProducts(data.map((p: { name: string }) => ({ name: p.name })));
        }
      } catch {
        // silent
      }
    }
    fetchProducts();
  }, []);

  const showMessage = useCallback(() => {
    if (products.length === 0) return;

    const name = names[Math.floor(Math.random() * names.length)];
    const city = cities[Math.floor(Math.random() * cities.length)];
    const product = products[Math.floor(Math.random() * products.length)];

    // Shorten product name if too long
    const shortName = product.name.length > 30 ? product.name.substring(0, 30) + "..." : product.name;

    setMessage(`${name} з ${city} придбав ${shortName}`);
    setVisible(true);

    setTimeout(() => {
      setVisible(false);
    }, 4000);
  }, [products]);

  useEffect(() => {
    if (products.length === 0) return;

    // First show after 8-15 seconds
    const initialDelay = 8000 + Math.random() * 7000;
    const initialTimer = setTimeout(showMessage, initialDelay);

    // Then show every 25-45 seconds
    const interval = setInterval(() => {
      showMessage();
    }, 25000 + Math.random() * 20000);

    return () => {
      clearTimeout(initialTimer);
      clearInterval(interval);
    };
  }, [products, showMessage]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0, y: 60, x: 20 }}
          animate={{ opacity: 1, y: 0, x: 0 }}
          exit={{ opacity: 0, y: 20, x: 20 }}
          transition={{ type: "spring", stiffness: 300, damping: 25 }}
          className="fixed bottom-24 left-6 z-40 bg-white dark:bg-gray-900 rounded-xl shadow-lg border border-gray-100 dark:border-gray-800 p-3.5 max-w-[300px] flex items-start gap-3"
        >
          <div className="w-9 h-9 rounded-lg bg-black text-white flex items-center justify-center shrink-0">
            <ShoppingBag className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-medium text-black dark:text-white leading-snug">{message}</p>
            <p className="text-[10px] text-gray-400 mt-1">щойно</p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
