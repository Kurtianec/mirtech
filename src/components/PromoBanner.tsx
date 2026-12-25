"use client";

import { useState, useEffect } from "react";
import { X, Sparkles } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function PromoBanner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    // Show banner after a short delay
    const timer = setTimeout(() => {
      // Check if user previously dismissed it
      const dismissed = sessionStorage.getItem("promoBannerDismissed");
      if (!dismissed) {
        setVisible(true);
      }
    }, 2000);
    return () => clearTimeout(timer);
  }, []);

  function handleDismiss() {
    setVisible(false);
    sessionStorage.setItem("promoBannerDismissed", "true");
  }

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: "auto", opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          transition={{ duration: 0.3, ease: "easeInOut" }}
          className="overflow-hidden"
        >
          <div className="bg-black text-white relative">
            <div className="px-4 sm:px-6 lg:px-10 py-2.5 flex items-center justify-center gap-2.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              <p className="text-xs font-medium tracking-wide">
                Безкоштовна доставка першого замовлення! Промокод:{" "}
                <span className="font-bold text-amber-400 tracking-widest">MIRTECH</span>
              </p>
              <Sparkles className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              <button
                onClick={handleDismiss}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-white/40 hover:text-white transition-colors"
                aria-label="Закрити"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
