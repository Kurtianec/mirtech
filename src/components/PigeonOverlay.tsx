"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";

interface PigeonOverlayProps {
  settings: Record<string, string> | null;
}

type OverlayPhase =
  | "waiting"
  | "lightbulb"
  | "pulling-cord"
  | "darkening"
  | "choosing"
  | "won"
  | "lost"
  | "done";

export default function PigeonOverlay({ settings }: PigeonOverlayProps) {
  const [phase, setPhase] = useState<OverlayPhase>("waiting");
  const [promoCode, setPromoCode] = useState("");
  const [prizeDove, setPrizeDove] = useState<"white" | "black">("white");
  const [selectedDove, setSelectedDove] = useState<"white" | "black" | null>(null);
  const [textStep, setTextStep] = useState(0);
  const triggered = useRef(false);

  // Decide whether to show
  useEffect(() => {
    if (!settings || phase !== "waiting" || triggered.current) return;

    if (settings.pigeonEnabled === "false") {
      setPhase("done");
      return;
    }

    const prob = parseInt(settings.pigeonProbability ?? "25", 10) / 100;
    const roll = Math.random();
    if (roll > prob) {
      setPhase("done");
      return;
    }

    triggered.current = true;
    const delay = 4000 + Math.random() * 4000;
    const timer = setTimeout(() => {
      // Randomly assign prize to white or black dove (50/50)
      setPrizeDove(Math.random() < 0.5 ? "white" : "black");

      // Generate or get promo code
      if (settings.pigeonPromoCode) {
        setPromoCode(settings.pigeonPromoCode);
      } else {
        const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
        let code = "LOVE";
        for (let i = 0; i < 4; i++) {
          code += chars.charAt(Math.floor(Math.random() * chars.length));
        }
        setPromoCode(code);
        // Create promo code in DB (public endpoint for pigeon codes)
        fetch("/api/promocodes/pigeon-generate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ code, discountPercent: 20, maxUses: 50 }),
        }).catch(() => {});
      }
      setPhase("lightbulb");
    }, delay);

    return () => clearTimeout(timer);
  }, [settings, phase]);

  // Phase transitions
  useEffect(() => {
    if (phase === "lightbulb") {
      const timer = setTimeout(() => setPhase("pulling-cord"), 1800);
      return () => clearTimeout(timer);
    }
    if (phase === "pulling-cord") {
      const timer = setTimeout(() => setPhase("darkening"), 900);
      return () => clearTimeout(timer);
    }
    if (phase === "darkening") {
      const timer = setTimeout(() => setPhase("choosing"), 800);
      return () => clearTimeout(timer);
    }
  }, [phase]);

  // Animate text steps when choosing
  useEffect(() => {
    if (phase !== "choosing") return;
    const timers = [
      setTimeout(() => setTextStep(1), 300), // doves start appearing
      setTimeout(() => setTextStep(2), 700), // both doves fully visible
      setTimeout(() => setTextStep(3), 1200), // "powered by my love Miroslava"
      setTimeout(() => setTextStep(4), 1800), // "Тобі пощастило!"
      setTimeout(() => setTextStep(5), 2400), // "Вибери голуба"
      setTimeout(() => setTextStep(6), 2800), // doves become clickable (pulse effect)
    ];
    return () => timers.forEach(clearTimeout);
  }, [phase]);

  // Animate text steps when won
  useEffect(() => {
    if (phase !== "won") return;
    const timers = [
      setTimeout(() => setTextStep(10), 300), // show promo
      setTimeout(() => setTextStep(11), 800), // show button
    ];
    return () => timers.forEach(clearTimeout);
  }, [phase]);

  // Animate text steps when lost
  useEffect(() => {
    if (phase !== "lost") return;
    const timers = [
      setTimeout(() => setTextStep(20), 300), // show sad message
      setTimeout(() => setTextStep(21), 800), // show button
    ];
    return () => timers.forEach(clearTimeout);
  }, [phase]);

  const handleClose = useCallback(() => {
    setPhase("done");
  }, []);

  const handleCopy = useCallback(() => {
    navigator.clipboard.writeText(promoCode).then(() => {
      toast.success("Промокод скопійовано!");
    });
  }, [promoCode]);

  const handleDoveClick = useCallback(
    (dove: "white" | "black") => {
      if (phase !== "choosing" || textStep < 6) return;
      setSelectedDove(dove);
      if (dove === prizeDove) {
        setPhase("won");
      } else {
        setPhase("lost");
      }
    },
    [phase, prizeDove, textStep]
  );

  if (phase === "done" || phase === "waiting") return null;

  // Determine if a dove is the "selected" one (for visual feedback)
  const isResult = phase === "won" || phase === "lost";

  return (
    <>
      {/* ====== LIGHTBULB + PULL CORD PHASE ====== */}
      <AnimatePresence>
        {(phase === "lightbulb" || phase === "pulling-cord") && (
          <motion.div
            key="lightbulb-phase"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="fixed inset-0 z-[100] flex items-start justify-center pointer-events-none select-none"
          >
            {/* Lightbulb with cord */}
            <motion.div
              className="flex flex-col items-center"
              initial={{ y: -200 }}
              animate={{ y: 0 }}
              transition={{
                type: "spring",
                stiffness: 80,
                damping: 12,
                duration: 1,
              }}
            >
              {/* Cord string */}
              <div className="w-[2px] h-16 bg-gray-600" />

              {/* Lightbulb housing */}
              <div className="relative">
                {/* Glow effect when light is on */}
                {phase === "lightbulb" && (
                  <motion.div
                    className="absolute -inset-20 rounded-full"
                    style={{
                      background:
                        "radial-gradient(circle, rgba(255,235,150,0.4) 0%, rgba(255,235,150,0.1) 40%, transparent 70%)",
                    }}
                    initial={{ opacity: 0, scale: 0.5 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.5, delay: 0.3 }}
                  />
                )}

                <motion.svg
                  width="60"
                  height="80"
                  viewBox="0 0 60 80"
                  className="relative z-10"
                  animate={
                    phase === "pulling-cord"
                      ? {
                          y: [0, 8, 0],
                          transition: { duration: 0.3 },
                        }
                      : {
                          rotate: [0, 2, -2, 1, 0],
                          transition: {
                            duration: 2,
                            repeat: Infinity,
                            ease: "easeInOut",
                          },
                        }
                  }
                >
                  {/* Bulb glass */}
                  <motion.ellipse
                    cx="30"
                    cy="28"
                    rx="20"
                    ry="24"
                    fill={phase === "lightbulb" ? "#FFF9E6" : "#888"}
                    stroke={phase === "lightbulb" ? "#F5D76E" : "#666"}
                    strokeWidth="1.5"
                    animate={
                      phase === "pulling-cord"
                        ? {
                            fill: ["#FFF9E6", "#FFE066", "#AAA", "#888"],
                            stroke: ["#F5D76E", "#E6C200", "#777", "#666"],
                          }
                        : {}
                    }
                    transition={{ duration: 0.7 }}
                  />
                  {/* Filament */}
                  {phase === "lightbulb" && (
                    <motion.path
                      d="M24,20 Q27,30 30,20 Q33,30 36,20"
                      fill="none"
                      stroke="#FFB800"
                      strokeWidth="1.5"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: [0.6, 1, 0.6] }}
                      transition={{ duration: 0.8, repeat: Infinity }}
                    />
                  )}
                  {/* Screw base */}
                  <rect
                    x="22"
                    y="50"
                    width="16"
                    height="4"
                    rx="1"
                    fill="#999"
                    stroke="#777"
                    strokeWidth="0.5"
                  />
                  <rect
                    x="23"
                    y="54"
                    width="14"
                    height="3"
                    rx="1"
                    fill="#888"
                    stroke="#777"
                    strokeWidth="0.5"
                  />
                  <rect
                    x="24"
                    y="57"
                    width="12"
                    height="3"
                    rx="1"
                    fill="#777"
                    stroke="#666"
                    strokeWidth="0.5"
                  />
                  <rect
                    x="25"
                    y="60"
                    width="10"
                    height="4"
                    rx="2"
                    fill="#666"
                    stroke="#555"
                    strokeWidth="0.5"
                  />
                  {/* Connection point */}
                  <line
                    x1="28"
                    y1="50"
                    x2="28"
                    y2="48"
                    stroke="#999"
                    strokeWidth="1"
                  />
                  <line
                    x1="32"
                    y1="50"
                    x2="32"
                    y2="48"
                    stroke="#999"
                    strokeWidth="1"
                  />
                  {/* Light rays when on */}
                  {phase === "lightbulb" && (
                    <>
                      <motion.line
                        x1="30"
                        y1="0"
                        x2="30"
                        y2="-6"
                        stroke="#FFE066"
                        strokeWidth="2"
                        strokeLinecap="round"
                        animate={{ opacity: [0.4, 0.9, 0.4] }}
                        transition={{ duration: 1.5, repeat: Infinity }}
                      />
                      <motion.line
                        x1="8"
                        y1="12"
                        x2="2"
                        y2="8"
                        stroke="#FFE066"
                        strokeWidth="2"
                        strokeLinecap="round"
                        animate={{ opacity: [0.4, 0.9, 0.4] }}
                        transition={{
                          duration: 1.5,
                          repeat: Infinity,
                          delay: 0.2,
                        }}
                      />
                      <motion.line
                        x1="52"
                        y1="12"
                        x2="58"
                        y2="8"
                        stroke="#FFE066"
                        strokeWidth="2"
                        strokeLinecap="round"
                        animate={{ opacity: [0.4, 0.9, 0.4] }}
                        transition={{
                          duration: 1.5,
                          repeat: Infinity,
                          delay: 0.4,
                        }}
                      />
                      <motion.line
                        x1="4"
                        y1="28"
                        x2="-2"
                        y2="28"
                        stroke="#FFE066"
                        strokeWidth="2"
                        strokeLinecap="round"
                        animate={{ opacity: [0.4, 0.9, 0.4] }}
                        transition={{
                          duration: 1.5,
                          repeat: Infinity,
                          delay: 0.6,
                        }}
                      />
                      <motion.line
                        x1="56"
                        y1="28"
                        x2="62"
                        y2="28"
                        stroke="#FFE066"
                        strokeWidth="2"
                        strokeLinecap="round"
                        animate={{ opacity: [0.4, 0.9, 0.4] }}
                        transition={{
                          duration: 1.5,
                          repeat: Infinity,
                          delay: 0.8,
                        }}
                      />
                    </>
                  )}
                </motion.svg>

                {/* Pull cord (ball at bottom) */}
                <motion.div
                  className="flex flex-col items-center"
                  animate={phase === "pulling-cord" ? { y: [0, 25, 5] } : {}}
                  transition={{ duration: 0.6, ease: "easeOut" }}
                >
                  <div className="w-[2px] h-6 bg-gray-500" />
                  <div className="w-4 h-4 rounded-full bg-gray-500 border border-gray-400 shadow-md" />
                </motion.div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ====== DARKENING TRANSITION + CHOOSING/RESULT ====== */}
      <AnimatePresence>
        {(phase === "darkening" ||
          phase === "choosing" ||
          phase === "won" ||
          phase === "lost") && (
          <motion.div
            key="dark-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8 }}
            className="fixed inset-0 z-[100] flex items-center justify-center select-none"
          >
            {/* Dark backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.8 }}
              className="absolute inset-0 bg-black/90 backdrop-blur-md"
              onClick={handleClose}
            />

            {/* Content */}
            {(phase === "choosing" || phase === "won" || phase === "lost") && (
              <div className="relative z-10 flex flex-col items-center max-w-lg mx-auto px-6">
                {/* Two doves facing each other */}
                <div className="flex items-center justify-center gap-4 sm:gap-8 mb-6">
                  {/* White dove (left) - clickable in choosing phase */}
                  <motion.button
                    onClick={() => handleDoveClick("white")}
                    disabled={phase !== "choosing" || textStep < 6}
                    initial={{ x: -120, opacity: 0, rotate: -15 }}
                    animate={
                      textStep >= 1
                        ? {
                            x: 0,
                            opacity: 1,
                            rotate: 0,
                            scale:
                              phase === "choosing" && textStep >= 6
                                ? [1, 1.08, 1]
                                : selectedDove === "white" && isResult
                                ? prizeDove === "white"
                                  ? 1.15
                                  : 0.85
                                : 1,
                          }
                        : {}
                    }
                    transition={
                      phase === "choosing" && textStep >= 6
                        ? {
                            type: "spring",
                            stiffness: 120,
                            damping: 14,
                            duration: 0.8,
                            scale: {
                              duration: 1.5,
                              repeat: Infinity,
                              ease: "easeInOut",
                            },
                          }
                        : {
                            type: "spring",
                            stiffness: 120,
                            damping: 14,
                            duration: 0.8,
                          }
                    }
                    className={`
                      relative cursor-pointer transition-all duration-300 rounded-2xl p-2 -m-2
                      ${
                        phase === "choosing" && textStep >= 6
                          ? "hover:drop-shadow-[0_0_20px_rgba(255,255,255,0.4)] active:scale-95"
                          : ""
                      }
                      ${
                        phase === "won" && selectedDove === "white"
                          ? "drop-shadow-[0_0_25px_rgba(74,222,128,0.6)]"
                          : ""
                      }
                      ${
                        phase === "lost" && selectedDove === "white"
                          ? "opacity-50 saturate-0"
                          : ""
                      }
                      ${phase !== "choosing" || textStep < 6 ? "cursor-default" : ""}
                    `}
                  >
                    {/* Glow ring for clickable state */}
                    {phase === "choosing" && textStep >= 6 && (
                      <motion.div
                        className="absolute inset-0 rounded-2xl border-2 border-white/30"
                        animate={{
                          borderColor: [
                            "rgba(255,255,255,0.15)",
                            "rgba(255,255,255,0.5)",
                            "rgba(255,255,255,0.15)",
                          ],
                        }}
                        transition={{ duration: 1.5, repeat: Infinity }}
                      />
                    )}
                    {/* Winner glow */}
                    {phase === "won" && selectedDove === "white" && (
                      <motion.div
                        className="absolute inset-0 rounded-2xl border-2 border-green-400"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: [0.5, 1, 0.5] }}
                        transition={{ duration: 1, repeat: Infinity }}
                      />
                    )}
                    <DoveLeftSVG />
                    {/* Label under dove */}
                    <div className="text-center mt-1">
                      <span className="text-white/70 text-[11px] font-medium">
                        Білий
                      </span>
                    </div>
                  </motion.button>

                  {/* Heart between them */}
                  <motion.div
                    initial={{ scale: 0, opacity: 0 }}
                    animate={
                      textStep >= 2 ? { scale: 1, opacity: 1 } : {}
                    }
                    transition={{
                      type: "spring",
                      stiffness: 300,
                      damping: 15,
                      delay: 0.2,
                    }}
                    className="text-white"
                  >
                    <svg
                      width="36"
                      height="36"
                      viewBox="0 0 24 24"
                      fill="currentColor"
                      className="animate-pulse"
                      style={{ animationDuration: "2s" }}
                    >
                      <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
                    </svg>
                  </motion.div>

                  {/* Black dove (right) - clickable in choosing phase */}
                  <motion.button
                    onClick={() => handleDoveClick("black")}
                    disabled={phase !== "choosing" || textStep < 6}
                    initial={{ x: 120, opacity: 0, rotate: 15 }}
                    animate={
                      textStep >= 2
                        ? {
                            x: 0,
                            opacity: 1,
                            rotate: 0,
                            scale:
                              phase === "choosing" && textStep >= 6
                                ? [1, 1.08, 1]
                                : selectedDove === "black" && isResult
                                ? prizeDove === "black"
                                  ? 1.15
                                  : 0.85
                                : 1,
                          }
                        : {}
                    }
                    transition={
                      phase === "choosing" && textStep >= 6
                        ? {
                            type: "spring",
                            stiffness: 120,
                            damping: 14,
                            duration: 0.8,
                            scale: {
                              duration: 1.5,
                              repeat: Infinity,
                              ease: "easeInOut",
                              delay: 0.3,
                            },
                          }
                        : {
                            type: "spring",
                            stiffness: 120,
                            damping: 14,
                            duration: 0.8,
                          }
                    }
                    className={`
                      relative cursor-pointer transition-all duration-300 rounded-2xl p-2 -m-2
                      ${
                        phase === "choosing" && textStep >= 6
                          ? "hover:drop-shadow-[0_0_20px_rgba(255,255,255,0.4)] active:scale-95"
                          : ""
                      }
                      ${
                        phase === "won" && selectedDove === "black"
                          ? "drop-shadow-[0_0_25px_rgba(74,222,128,0.6)]"
                          : ""
                      }
                      ${
                        phase === "lost" && selectedDove === "black"
                          ? "opacity-50 saturate-0"
                          : ""
                      }
                      ${phase !== "choosing" || textStep < 6 ? "cursor-default" : ""}
                    `}
                  >
                    {/* Glow ring for clickable state */}
                    {phase === "choosing" && textStep >= 6 && (
                      <motion.div
                        className="absolute inset-0 rounded-2xl border-2 border-white/30"
                        animate={{
                          borderColor: [
                            "rgba(255,255,255,0.15)",
                            "rgba(255,255,255,0.5)",
                            "rgba(255,255,255,0.15)",
                          ],
                        }}
                        transition={{
                          duration: 1.5,
                          repeat: Infinity,
                          delay: 0.3,
                        }}
                      />
                    )}
                    {/* Winner glow */}
                    {phase === "won" && selectedDove === "black" && (
                      <motion.div
                        className="absolute inset-0 rounded-2xl border-2 border-green-400"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: [0.5, 1, 0.5] }}
                        transition={{ duration: 1, repeat: Infinity }}
                      />
                    )}
                    <DoveRightSVG />
                    {/* Label under dove */}
                    <div className="text-center mt-1">
                      <span className="text-white/70 text-[11px] font-medium">
                        Чорний
                      </span>
                    </div>
                  </motion.button>
                </div>

                {/* Text: powered by my love Miroslava — ALWAYS visible */}
                <motion.p
                  initial={{ opacity: 0, y: 10 }}
                  animate={textStep >= 3 ? { opacity: 1, y: 0 } : {}}
                  transition={{ duration: 0.8, ease: "easeOut" }}
                  className="text-white/70 text-xs sm:text-sm font-medium tracking-widest uppercase mb-4 text-center"
                >
                  powered by my love{" "}
                  <span className="text-white font-semibold">Miroslava</span>
                </motion.p>

                {/* ===== CHOOSING PHASE TEXT ===== */}
                {phase === "choosing" && (
                  <>
                    {/* Тобі пощастило! */}
                    <motion.h2
                      initial={{ opacity: 0, y: 15, scale: 0.95 }}
                      animate={
                        textStep >= 4
                          ? { opacity: 1, y: 0, scale: 1 }
                          : {}
                      }
                      transition={{ duration: 0.6, ease: "easeOut" }}
                      className="text-white text-xl sm:text-2xl md:text-3xl font-bold text-center leading-tight mb-2"
                    >
                      Тобі пощастило!
                    </motion.h2>

                    {/* Вибери голуба */}
                    <motion.p
                      initial={{ opacity: 0, y: 10 }}
                      animate={textStep >= 5 ? { opacity: 1, y: 0 } : {}}
                      transition={{
                        duration: 0.6,
                        ease: "easeOut",
                        delay: 0.15,
                      }}
                      className="text-white/80 text-sm sm:text-base text-center mb-4"
                    >
                      Вибери голуба і отримай знижку
                    </motion.p>

                    {/* Hint pulse when clickable */}
                    {textStep >= 6 && (
                      <motion.p
                        initial={{ opacity: 0 }}
                        animate={{ opacity: [0.4, 0.9, 0.4] }}
                        transition={{ duration: 2, repeat: Infinity }}
                        className="text-white/40 text-[11px] text-center"
                      >
                        Натисни на одного з голубів
                      </motion.p>
                    )}
                  </>
                )}

                {/* ===== WON PHASE — show promo code ===== */}
                {phase === "won" && (
                  <>
                    <motion.div
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={
                        textStep >= 10
                          ? { opacity: 1, scale: 1 }
                          : {}
                      }
                      transition={{
                        type: "spring",
                        stiffness: 200,
                        damping: 18,
                      }}
                      className="text-center mb-4"
                    >
                      <span className="text-5xl mb-3 block">
                        &#127881;
                      </span>
                      <h2 className="text-white text-xl sm:text-2xl font-bold text-center leading-tight mb-1">
                        Тобі пощастило!
                      </h2>
                      <p className="text-green-400 text-sm sm:text-base text-center">
                        Промокод на <span className="font-bold">20%</span> знижку
                      </p>
                    </motion.div>

                    {/* Promo code */}
                    <motion.div
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={
                        textStep >= 10
                          ? { opacity: 1, scale: 1 }
                          : {}
                      }
                      transition={{
                        type: "spring",
                        stiffness: 200,
                        damping: 18,
                        delay: 0.2,
                      }}
                      className="w-full max-w-xs"
                    >
                      <button
                        onClick={handleCopy}
                        className="w-full bg-white/10 border border-white/20 backdrop-blur-sm text-white font-mono text-xl sm:text-2xl tracking-[0.25em] py-4 px-6 rounded-2xl hover:bg-white/20 transition-all duration-300 cursor-pointer select-all text-center"
                      >
                        {promoCode}
                      </button>
                      <p className="text-white/30 text-[11px] text-center mt-2">
                        Натисніть щоб скопіювати
                      </p>
                    </motion.div>

                    {/* Дякую button */}
                    <motion.div
                      initial={{ opacity: 0, y: 15 }}
                      animate={
                        textStep >= 11
                          ? { opacity: 1, y: 0 }
                          : {}
                      }
                      transition={{ duration: 0.5, ease: "easeOut" }}
                      className="mt-5"
                    >
                      <button
                        onClick={handleClose}
                        className="px-10 py-3 bg-white/90 text-black font-semibold text-sm rounded-2xl hover:bg-white dark:bg-gray-800/90 dark:text-white dark:hover:bg-gray-700 transition-all duration-300 hover:shadow-lg active:scale-95"
                      >
                        Дякую
                      </button>
                    </motion.div>
                  </>
                )}

                {/* ===== LOST PHASE — sad message ===== */}
                {phase === "lost" && (
                  <>
                    <motion.div
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={
                        textStep >= 20
                          ? { opacity: 1, scale: 1 }
                          : {}
                      }
                      transition={{
                        type: "spring",
                        stiffness: 200,
                        damping: 18,
                      }}
                      className="text-center mb-4"
                    >
                      <span className="text-5xl mb-3 block">
                        &#128532;
                      </span>
                      <h2 className="text-white text-xl sm:text-2xl font-bold text-center leading-tight mb-1">
                        На жаль пусто
                      </h2>
                      <p className="text-white/50 text-sm text-center">
                        Цього разу не пощастило, але наступного обов&apos;язково!
                      </p>
                    </motion.div>

                    {/* Дякую button */}
                    <motion.div
                      initial={{ opacity: 0, y: 15 }}
                      animate={
                        textStep >= 21
                          ? { opacity: 1, y: 0 }
                          : {}
                      }
                      transition={{ duration: 0.5, ease: "easeOut" }}
                      className="mt-5"
                    >
                      <button
                        onClick={handleClose}
                        className="px-10 py-3 bg-white/90 text-black font-semibold text-sm rounded-2xl hover:bg-white dark:bg-gray-800/90 dark:text-white dark:hover:bg-gray-700 transition-all duration-300 hover:shadow-lg active:scale-95"
                      >
                        Дякую
                      </button>
                    </motion.div>
                  </>
                )}

                {/* Sparkle particles around */}
                <div className="absolute inset-0 pointer-events-none overflow-hidden">
                  {[...Array(12)].map((_, i) => (
                    <motion.div
                      key={i}
                      className="absolute w-1 h-1 bg-white/40 rounded-full"
                      initial={{
                        x: (Math.random() - 0.5) * 400,
                        y: (Math.random() - 0.5) * 400,
                        opacity: 0,
                        scale: 0,
                      }}
                      animate={
                        textStep >= 2
                          ? {
                              opacity: [0, 1, 0],
                              scale: [0, 1, 0],
                              y: [
                                (Math.random() - 0.5) * 400,
                                (Math.random() - 0.5) * 500,
                              ],
                            }
                          : {}
                      }
                      transition={{
                        duration: 2 + Math.random() * 2,
                        delay: Math.random() * 2,
                        repeat: Infinity,
                        repeatDelay: Math.random() * 3,
                      }}
                    />
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

/* ===== White Dove SVG — Left (mirrored via SVG transform to face right toward center) ===== */
function DoveLeftSVG() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="90"
      height="85"
      viewBox="0 0 64 64"
      enableBackground="new 0 0 64 64"
      style={{ transform: "scaleX(-1)" }}
    >
      <g fill="#699635">
        <path d="m10 17.1c0 0-2.1 1.9-.9 4.4 1.2 2.5.6 4 .6 4s2.4-3.2 1.5-5.2c-.8-1.9-.9-2.1-1.2-3.2" />
        <path d="m4.5 29.8c0 0 2.5 1.2 3.6-1.4 1.1-2.5 2.5-2.8 2.5-2.8s-3.5-.6-4.4 1.3c-1 1.9-1.1 2.1-1.7 2.9" />
        <path d="m14.2 20c0 0-2.5 1-2 3.9.5 2.8-.4 4.1-.4 4.1s3.1-2.2 2.7-4.4c-.3-2.2-.3-2.5-.3-3.6" />
        <path d="m7.5 34c0 0 2.6.2 3.1-2.7.4-2.9 1.6-3.6 1.6-3.6s-3.5.6-3.9 2.8c-.3 2.2-.4 2.4-.8 3.5" />
      </g>
      <path
        d="m5.6 21.2c2.8 2 5.3 5 7.2 8.2 2 3.3 3.3 7.2 3.1 11.4 0 0-.1 0-.1 0-.7-3.9-1.7-7.7-3.5-11-.8-1.5-1.7-2.9-2.7-4.2-.7-.9-1.4-1.8-2.2-2.6-.3-.4-1.8-1.5-1.8-1.8"
        fill="#83bf4f"
      />
      <path
        d="m2 19.3c0 0 .4 3.2 2.8 3.1 2.4-.1 3.2 1.2 3.2 1.2s-1.2-4-3.1-4c-1.8-.1-2 0-2.9-.3"
        fill="#699635"
      />
      <path fill="#ffce31" d="m16.2 30.5l-4.6 3.5 5.8-.7z" />
      <path
        d="m27.8 32.1c.3-8 11.6-14.5 17.6-24.8 2.6-4.4 4.8-2.1 3.2 5.9 10.3 1.9-8 24.5-11.7 26.1l-9.1-7.2"
        fill="#8d9ba3"
      />
      <g fill="#d0d0d0">
        <path d="m27.1 32.8c.3-8 15.1-12 21.6-20.6 13.6-18 16.9-8 9.2-2.1 10.3 1.9-2.4 8.6-2.4 8.6 11.4.6-.9 6.7-.9 6.7 9.5 1.8-3 5.2-3 5.2 6.3 2.3-2.6 4.8-2.6 4.8 4.5 3.5-4.4 3.9-8.1 5.5l-13.8-8.1" />
        <path d="m15.5 32.1c0-1.9 2.3-4.4 5.7-4.4 9.1 0 18.2 9.7 24.8 18.4 3.9 5.1 10.4 2.8 12.4 5.6 1.4 2-1.6 2.9-1.6 2.9s2.5 4.3-2.3 2.7c0 0 1.6 5.1-4.2 2.9 0 0-1.3 3.3-4.1 1.2-3.7-2.8-.7-11.2-11.5-13.7-18.2-4.4-14.7-11-15.9-12.6-.6-.9-3.3-2-3.3-3" />
      </g>
      <circle cx="20" cy="30.8" r="1.1" fill="#464d51" />
    </svg>
  );
}

/* ===== Black Dove SVG — Right (original orientation, faces left toward center) ===== */
function DoveRightSVG() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="90"
      height="85"
      viewBox="0 0 64 64"
      enableBackground="new 0 0 64 64"
    >
      {/* Olive branch - dark muted tones */}
      <g fill="#3a5422">
        <path d="m10 17.1c0 0-2.1 1.9-.9 4.4 1.2 2.5.6 4 .6 4s2.4-3.2 1.5-5.2c-.8-1.9-.9-2.1-1.2-3.2" />
        <path d="m4.5 29.8c0 0 2.5 1.2 3.6-1.4 1.1-2.5 2.5-2.8 2.5-2.8s-3.5-.6-4.4 1.3c-1 1.9-1.1 2.1-1.7 2.9" />
        <path d="m14.2 20c0 0-2.5 1-2 3.9.5 2.8-.4 4.1-.4 4.1s3.1-2.2 2.7-4.4c-.3-2.2-.3-2.5-.3-3.6" />
        <path d="m7.5 34c0 0 2.6.2 3.1-2.7.4-2.9 1.6-3.6 1.6-3.6s-3.5.6-3.9 2.8c-.3 2.2-.4 2.4-.8 3.5" />
      </g>
      <path
        d="m5.6 21.2c2.8 2 5.3 5 7.2 8.2 2 3.3 3.3 7.2 3.1 11.4 0 0-.1 0-.1 0-.7-3.9-1.7-7.7-3.5-11-.8-1.5-1.7-2.9-2.7-4.2-.7-.9-1.4-1.8-2.2-2.6-.3-.4-1.8-1.5-1.8-1.8"
        fill="#4a6e2e"
      />
      <path
        d="m2 19.3c0 0 .4 3.2 2.8 3.1 2.4-.1 3.2 1.2 3.2 1.2s-1.2-4-3.1-4c-1.8-.1-2 0-2.9-.3"
        fill="#3a5422"
      />
      <path fill="#b8960f" d="m16.2 30.5l-4.6 3.5 5.8-.7z" />
      {/* Wing - dark fill */}
      <path
        d="m27.8 32.1c.3-8 11.6-14.5 17.6-24.8 2.6-4.4 4.8-2.1 3.2 5.9 10.3 1.9-8 24.5-11.7 26.1l-9.1-7.2"
        fill="#454545"
        stroke="#252525"
        strokeWidth="0.8"
      />
      {/* Body - dark fill */}
      <g fill="#505050" stroke="#252525" strokeWidth="0.8">
        <path d="m27.1 32.8c.3-8 15.1-12 21.6-20.6 13.6-18 16.9-8 9.2-2.1 10.3 1.9-2.4 8.6-2.4 8.6 11.4.6-.9 6.7-.9 6.7 9.5 1.8-3 5.2-3 5.2 6.3 2.3-2.6 4.8-2.6 4.8 4.5 3.5-4.4 3.9-8.1 5.5l-13.8-8.1" />
        <path d="m15.5 32.1c0-1.9 2.3-4.4 5.7-4.4 9.1 0 18.2 9.7 24.8 18.4 3.9 5.1 10.4 2.8 12.4 5.6 1.4 2-1.6 2.9-1.6 2.9s2.5 4.3-2.3 2.7c0 0 1.6 5.1-4.2 2.9 0 0-1.3 3.3-4.1 1.2-3.7-2.8-.7-11.2-11.5-13.7-18.2-4.4-14.7-11-15.9-12.6-.6-.9-3.3-2-3.3-3" />
      </g>
      {/* Eye */}
      <circle cx="20" cy="30.8" r="1.1" fill="#888" />
    </svg>
  );
}
