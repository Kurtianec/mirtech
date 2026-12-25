"use client";

import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, PartyPopper, Gift, Cake } from "lucide-react";

interface ConfettiPiece {
  id: number;
  x: number;
  y: number;
  rotation: number;
  color: string;
  size: number;
  delay: number;
  duration: number;
  shape: "circle" | "square" | "triangle";
}

const CONFETTI_COLORS = [
  "#FF6B6B", "#4ECDC4", "#45B7D1", "#96CEB4",
  "#FFEAA7", "#DDA0DD", "#98D8C8", "#F7DC6F",
  "#BB8FCE", "#85C1E9", "#F8C471", "#82E0AA",
  "#F1948A", "#AED6F1", "#A3E4D7", "#FAD7A0",
];

export function BirthdayOverlay() {
  const [show, setShow] = useState(false);
  const [confetti, setConfetti] = useState<ConfettiPiece[]>([]);
  const [dismissed, setDismissed] = useState(false);

  // Check if today is birthday
  useEffect(() => {
    if (dismissed) return;

    async function checkBirthday() {
      try {
        // Check localStorage for dismissed state
        const dismissedDate = localStorage.getItem("birthdayDismissed");
        const today = new Date().toISOString().split("T")[0];
        if (dismissedDate === today) return;

        // Fetch birthday date from site settings
        const res = await fetch("/api/settings");
        if (res.ok) {
          const settings = await res.json();
          const birthdayDate = settings.birthdayDate; // format: "MM-DD"

          if (birthdayDate) {
            const now = new Date();
            const month = String(now.getMonth() + 1).padStart(2, "0");
            const day = String(now.getDate()).padStart(2, "0");
            const todayStr = `${month}-${day}`;

            if (todayStr === birthdayDate) {
              setShow(true);
              spawnConfetti();
            }
          }
        }
      } catch {
        // silent
      }
    }

    // Small delay so the page loads first
    const timer = setTimeout(checkBirthday, 1500);
    return () => clearTimeout(timer);
  }, [dismissed]);

  const spawnConfetti = useCallback(() => {
    const pieces: ConfettiPiece[] = [];
    for (let i = 0; i < 80; i++) {
      pieces.push({
        id: i,
        x: Math.random() * 100,
        y: -10 - Math.random() * 20,
        rotation: Math.random() * 360,
        color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
        size: 6 + Math.random() * 8,
        delay: Math.random() * 2,
        duration: 3 + Math.random() * 3,
        shape: (["circle", "square", "triangle"] as const)[Math.floor(Math.random() * 3)],
      });
    }
    setConfetti(pieces);
  }, []);

  const handleDismiss = useCallback(() => {
    setShow(false);
    setDismissed(true);
    const today = new Date().toISOString().split("T")[0];
    localStorage.setItem("birthdayDismissed", today);
  }, []);

  return (
    <AnimatePresence>
      {show && (
        <>
          {/* Confetti rain */}
          <div className="fixed inset-0 z-[9999] pointer-events-none overflow-hidden">
            {confetti.map((piece) => (
              <motion.div
                key={piece.id}
                initial={{
                  x: `${piece.x}vw`,
                  y: `${piece.y}vh`,
                  rotate: piece.rotation,
                  opacity: 1,
                }}
                animate={{
                  y: "110vh",
                  rotate: piece.rotation + 720 + Math.random() * 360,
                  x: `${piece.x + (Math.random() - 0.5) * 20}vw`,
                  opacity: [1, 1, 0.8, 0],
                }}
                transition={{
                  duration: piece.duration,
                  delay: piece.delay,
                  ease: "easeIn",
                }}
                style={{
                  position: "absolute",
                  width: piece.size,
                  height: piece.size,
                  backgroundColor:
                    piece.shape === "triangle" ? "transparent" : piece.color,
                  borderRadius: piece.shape === "circle" ? "50%" : "2px",
                  ...(piece.shape === "triangle" && {
                    width: 0,
                    height: 0,
                    borderLeft: `${piece.size / 2}px solid transparent`,
                    borderRight: `${piece.size / 2}px solid transparent`,
                    borderBottom: `${piece.size}px solid ${piece.color}`,
                    backgroundColor: "transparent",
                  }),
                }}
              />
            ))}
          </div>

          {/* Overlay backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="fixed inset-0 z-[9998] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={handleDismiss}
          >
            {/* Card */}
            <motion.div
              initial={{ scale: 0.5, opacity: 0, y: 40 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.8, opacity: 0, y: 20 }}
              transition={{
                type: "spring",
                stiffness: 300,
                damping: 25,
                delay: 0.1,
              }}
              onClick={(e) => e.stopPropagation()}
              className="relative bg-white dark:bg-gray-900 rounded-3xl p-8 sm:p-10 max-w-md w-full shadow-2xl border border-gray-100 dark:border-gray-800 text-center overflow-hidden"
            >
              {/* Decorative gradient orbs */}
              <div className="absolute -top-20 -right-20 w-40 h-40 bg-pink-400/20 rounded-full blur-3xl" />
              <div className="absolute -bottom-20 -left-20 w-40 h-40 bg-violet-400/20 rounded-full blur-3xl" />
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-60 h-60 bg-amber-400/10 rounded-full blur-3xl" />

              {/* Close button */}
              <button
                onClick={handleDismiss}
                className="absolute top-4 right-4 w-8 h-8 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors z-10"
              >
                <X className="w-4 h-4" />
              </button>

              {/* Content */}
              <div className="relative z-10">
                {/* Icons row */}
                <motion.div
                  initial={{ y: -20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.4, duration: 0.5 }}
                  className="flex items-center justify-center gap-3 mb-5"
                >
                  <Gift className="w-8 h-8 text-pink-500" />
                  <Cake className="w-10 h-10 text-amber-500" />
                  <PartyPopper className="w-8 h-8 text-violet-500" />
                </motion.div>

                {/* Title */}
                <motion.h2
                  initial={{ y: 10, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.5, duration: 0.5 }}
                  className="text-3xl sm:text-4xl font-bold text-black dark:text-white mb-2 tracking-tight"
                >
                  З Днем Народження! 🎂
                </motion.h2>

                {/* Subtitle */}
                <motion.p
                  initial={{ y: 10, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.6, duration: 0.5 }}
                  className="text-gray-500 dark:text-gray-400 text-sm sm:text-base leading-relaxed mb-6"
                >
                  Сьогодні особливий день! На честь свята даруємо вам{" "}
                  <span className="font-bold text-black dark:text-white">
                    знижку 10%
                  </span>{" "}
                  на будь-який товар у нашому магазині.
                </motion.p>

                {/* Promo code */}
                <motion.div
                  initial={{ scale: 0.9, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: 0.7, duration: 0.4, type: "spring" }}
                  className="bg-gradient-to-r from-violet-50 to-pink-50 dark:from-violet-900/30 dark:to-pink-900/30 border-2 border-dashed border-violet-300 dark:border-violet-600 rounded-2xl p-4 mb-6"
                >
                  <p className="text-xs text-gray-400 dark:text-gray-500 uppercase tracking-widest mb-1.5">
                    Промокод
                  </p>
                  <p className="text-2xl sm:text-3xl font-bold text-violet-600 dark:text-violet-400 tracking-wider">
                    BIRTHDAY10
                  </p>
                </motion.div>

                {/* CTA Button */}
                <motion.button
                  initial={{ y: 10, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.8, duration: 0.4 }}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleDismiss}
                  className="w-full py-3.5 bg-black dark:bg-white text-white dark:text-black font-semibold text-sm rounded-xl hover:bg-gray-800 dark:hover:bg-gray-100 transition-colors"
                >
                  Перейти до покупок
                </motion.button>

                <p className="text-[11px] text-gray-300 dark:text-gray-600 mt-4">
                  Знижка діє протягом 24 годин
                </p>
              </div>
            </motion.div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
