"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { motion } from "framer-motion";
import { toast } from "sonner";

interface PigeonProps {
  settings: Record<string, string> | null;
  catalogRef?: React.RefObject<HTMLElement | null>;
}

type PigeonPhase = "waiting" | "flying-in" | "landing" | "sitting" | "showing-code" | "flying-away" | "done";

export default function Pigeon({ settings, catalogRef }: PigeonProps) {
  const [phase, setPhase] = useState<PigeonPhase>("waiting");
  const [promoCode, setPromoCode] = useState("");
  const [positions, setPositions] = useState<{ start: { x: number; y: number }; target: { x: number; y: number } } | null>(null);
  const [wingFlap, setWingFlap] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const wingRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const triggered = useRef(false);

  const startWings = useCallback(() => {
    if (wingRef.current) clearInterval(wingRef.current);
    wingRef.current = setInterval(() => setWingFlap((p) => !p), 120);
  }, []);

  const stopWings = useCallback(() => {
    if (wingRef.current) {
      clearInterval(wingRef.current);
      wingRef.current = null;
    }
    setWingFlap(false);
  }, []);

  // Main trigger: wait for settings, then decide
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
    const delay = 3000 + Math.random() * 5000;

    timerRef.current = setTimeout(() => {
      let tx = 300, ty = 120;
      if (catalogRef?.current) {
        const rect = catalogRef.current.getBoundingClientRect();
        tx = rect.left + rect.width * 0.5;
        ty = rect.top - 50;
      } else {
        if (typeof window !== "undefined") {
          tx = window.innerWidth / 2;
        }
      }

      setPositions({
        start: { x: tx - 400, y: -120 },
        target: { x: tx, y: ty },
      });
      setPhase("flying-in");
      startWings();
    }, delay);

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [settings, phase, catalogRef, startWings]);

  // Phase transitions
  useEffect(() => {
    if (phase === "flying-in") {
      const t = setTimeout(() => {
        stopWings();
        setPhase("landing");
      }, 2300);
      return () => clearTimeout(t);
    }
    if (phase === "landing") {
      const t = setTimeout(() => setPhase("sitting"), 800);
      return () => clearTimeout(t);
    }
    if (phase === "flying-away") {
      startWings();
      const t = setTimeout(() => {
        stopWings();
        setPhase("done");
      }, 1200);
      return () => clearTimeout(t);
    }
  }, [phase, startWings, stopWings]);

  const handleClick = useCallback(async () => {
    if (phase !== "sitting") return;

    if (settings?.pigeonPromoCode) {
      setPromoCode(settings.pigeonPromoCode);
      setPhase("showing-code");
      return;
    }

    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
    let code = "PIGEON";
    for (let i = 0; i < 4; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }

    try {
      await fetch("/api/promocodes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code, discountPercent: 10, maxUses: 1 }),
      });
    } catch {}
    setPromoCode(code);
    setPhase("showing-code");
  }, [phase, settings]);

  const handleCopy = useCallback(() => {
    navigator.clipboard.writeText(promoCode).then(() => {
      toast.success("Промокод скопійовано!");
    });
    setTimeout(() => setPhase("flying-away"), 1500);
  }, [promoCode]);

  const handleDismiss = useCallback(() => {
    setPhase("flying-away");
  }, []);

  if (phase === "done" || phase === "waiting") return null;
  if (!positions) return null;

  const { start, target } = positions;

  return (
    <div className="fixed z-[70] select-none" style={{ left: 0, top: 0, pointerEvents: phase === "sitting" || phase === "showing-code" ? "auto" : "none" }}>

      {/* ====== FLYING IN ====== */}
      {phase === "flying-in" && (
        <motion.div
          key="fly-in"
          initial={{ x: start.x, y: start.y, opacity: 0, scale: 0.6 }}
          animate={{
            x: [start.x, target.x - 80, target.x],
            y: [start.y, target.y - 80, target.y],
            opacity: [0, 0.9, 1],
            scale: [0.6, 0.85, 1],
            rotate: [0, -5, 5, -2, 0],
          }}
          transition={{ duration: 2.2, ease: "easeOut", times: [0, 0.35, 1] }}
          style={{ cursor: "pointer", pointerEvents: "auto" }}
        >
          <PigeonSVG wingFlap={wingFlap} isFlying />
        </motion.div>
      )}

      {/* ====== LANDING ====== */}
      {phase === "landing" && (
        <motion.div
          key="landing"
          initial={{ x: target.x, y: target.y, scale: 1 }}
          animate={{
            x: target.x,
            y: [target.y, target.y + 8, target.y - 3, target.y],
            scale: [1, 1.08, 0.94, 1],
          }}
          transition={{ duration: 0.8, ease: [0.68, -0.55, 0.265, 1.55], times: [0, 0.35, 0.7, 1] }}
          className="relative"
        >
          <PigeonSVG wingFlap={false} isFlying={false} />
          <motion.div
            className="absolute -top-9 left-1/2 -translate-x-1/2 bg-white dark:bg-gray-800 text-black dark:text-white text-[11px] font-medium px-3 py-1 rounded-full shadow-lg border border-gray-200 dark:border-gray-700 whitespace-nowrap"
            initial={{ opacity: 0, y: 8, scale: 0.8 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ delay: 0.3, type: "spring", stiffness: 400 }}
          >
            Гур-гур!
          </motion.div>
        </motion.div>
      )}

      {/* ====== SITTING ====== */}
      {phase === "sitting" && (
        <motion.div
          key="sitting"
          initial={{ x: target.x, y: target.y }}
          animate={{
            y: [target.y, target.y - 2, target.y],
          }}
          transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
          className="cursor-pointer"
          onClick={handleClick}
        >
          <div className="relative">
            <PigeonSVG wingFlap={false} isFlying={false} />

            {/* Speech bubble */}
            <motion.div
              className="absolute -top-10 left-1/2 -translate-x-1/2 bg-white dark:bg-gray-800 text-black dark:text-white text-[11px] font-medium px-3 py-1.5 rounded-full shadow-lg border border-gray-200 dark:border-gray-700 whitespace-nowrap"
              initial={{ opacity: 0, y: 8, scale: 0.8 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ type: "spring", stiffness: 400 }}
            >
              Гур-гур! Натисни
              <div className="absolute left-1/2 -translate-x-1/2 -bottom-1 w-2 h-2 bg-white dark:bg-gray-800 border-r border-b border-gray-200 dark:border-gray-700 transform rotate-45" />
            </motion.div>

            {/* Shadow */}
            <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-14 h-2 bg-black/10 dark:bg-white/5 rounded-full blur-sm" />
          </div>
        </motion.div>
      )}

      {/* ====== SHOWING CODE ====== */}
      {phase === "showing-code" && (
        <motion.div
          key="show-code"
          initial={{ x: target.x, y: target.y }}
          animate={{ x: target.x, y: target.y }}
          style={{ pointerEvents: "auto" }}
        >
          <motion.div
            initial={{ scale: 0.5, opacity: 0, y: 10 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            transition={{ type: "spring", stiffness: 300, damping: 25 }}
            className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-700 p-5 min-w-[280px]"
          >
            <div className="text-center">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", stiffness: 400, delay: 0.1 }}
                className="text-3xl mb-2"
              >
                🎁
              </motion.div>
              <h3 className="font-bold text-black dark:text-white text-sm mb-1">Твій промокод!</h3>
              <p className="text-xs text-gray-500 dark:text-gray-400 mb-3">Знижка 10% на будь-який товар</p>
              <div className="bg-black dark:bg-gray-800 text-white font-mono text-lg tracking-widest py-3 px-4 rounded-xl mb-3 select-all">
                {promoCode}
              </div>
              <div className="flex gap-2">
                <button
                  onClick={handleCopy}
                  className="flex-1 bg-black dark:bg-white dark:text-black text-white text-xs font-medium py-2 px-3 rounded-lg hover:bg-gray-800 dark:hover:bg-gray-200 transition-colors"
                >
                  Скопіювати
                </button>
                <button
                  onClick={handleDismiss}
                  className="text-xs text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 py-2 px-3 transition-colors"
                >
                  Закрити
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}

      {/* ====== FLYING AWAY ====== */}
      {phase === "flying-away" && (
        <motion.div
          key="fly-away"
          initial={{ x: target.x, y: target.y, opacity: 1, scale: 1 }}
          animate={{
            x: [target.x, target.x + 200, target.x + 600],
            y: [target.y, target.y - 150, target.y - 500],
            opacity: [1, 0.7, 0],
            scale: [1, 0.8, 0.3],
            rotate: [0, -10, 20],
          }}
          transition={{ duration: 1.0, ease: "easeIn", times: [0, 0.3, 1] }}
        >
          <PigeonSVG wingFlap={wingFlap} isFlying />
        </motion.div>
      )}
    </div>
  );
}

/*
 * Realistic city pigeon (rock dove) — side view facing right
 * Grey-blue plumage with iridescent neck, true pigeon proportions:
 *  • Plump rounded breast, compact body
 *  • Small rounded head with sloping forehead
 *  • Iridescent green-magenta neck patch
 *  • Short dark beak with prominent white cere
 *  • Two dark wing bars on grey wing coverts
 *  • Fan-shaped tail with dark terminal band
 *  • Red-pink legs & feet
 */
function PigeonSVG({ wingFlap, isFlying }: { wingFlap: boolean; isFlying: boolean }) {
  return (
    <svg
      width="110"
      height="100"
      viewBox="0 0 240 200"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* ===== TAIL (fan, behind body) ===== */}
      <g>
        <path d="M18,92 Q8,80 6,62 Q14,76 22,72 Q10,58 16,40 Q22,56 28,70" fill="#7a8a98" stroke="#3a3a3a" strokeWidth="1.4" strokeLinejoin="round" />
        <path d="M14,98 Q2,94 0,78 Q10,90 18,88 Q4,76 8,56 Q14,72 22,86" fill="#7a8a98" stroke="#3a3a3a" strokeWidth="1.4" strokeLinejoin="round" />
        <path d="M14,104 Q0,102 -2,88 Q8,98 16,96 Q2,88 4,68 Q12,84 18,96" fill="#7a8a98" stroke="#3a3a3a" strokeWidth="1.4" strokeLinejoin="round" />
        <path d="M14,110 Q2,114 0,128 Q10,118 18,116 Q6,126 10,140 Q16,126 24,114" fill="#7a8a98" stroke="#3a3a3a" strokeWidth="1.4" strokeLinejoin="round" />
        <path d="M18,116 Q8,124 6,138 Q14,128 20,122 Q12,134 14,148 Q18,134 26,118" fill="#7a8a98" stroke="#3a3a3a" strokeWidth="1.4" strokeLinejoin="round" />
        {/* Dark terminal tail band */}
        <path d="M6,62 Q10,66 22,72" stroke="#2a2a2a" strokeWidth="2" fill="none" opacity="0.4" strokeLinecap="round" />
        <path d="M0,78 Q6,82 18,88" stroke="#2a2a2a" strokeWidth="2" fill="none" opacity="0.4" strokeLinecap="round" />
        <path d="M-2,88 Q4,92 16,96" stroke="#2a2a2a" strokeWidth="2" fill="none" opacity="0.4" strokeLinecap="round" />
        <path d="M0,128 Q6,124 18,116" stroke="#2a2a2a" strokeWidth="2" fill="none" opacity="0.4" strokeLinecap="round" />
        <path d="M6,138 Q10,132 20,122" stroke="#2a2a2a" strokeWidth="2" fill="none" opacity="0.4" strokeLinecap="round" />
      </g>

      {/* ===== BODY (plump, compact) ===== */}
      <path d="M24,100 Q20,82 34,70 Q50,58 80,56 Q110,56 126,66 Q138,76 136,94 Q132,112 102,118 Q70,122 46,116 Q30,110 24,100 Z" fill="#8899aa" stroke="#3a3a3a" strokeWidth="1.8" strokeLinejoin="round" />
      {/* Belly highlight */}
      <path d="M60,90 Q80,82 110,84 Q130,88 128,100 Q124,112 100,114 Q74,116 56,108 Q48,102 60,90 Z" fill="#96a8b6" stroke="none" opacity="0.5" />

      {/* ===== WING (folded, with bars) ===== */}
      <g
        style={{
          transformOrigin: "70px 72px",
          transform: wingFlap && isFlying ? "rotate(-45deg) scaleY(0.6)" : "rotate(0deg)",
          transition: "transform 0.1s ease-in-out",
        }}
      >
        {/* Wing base */}
        <path d="M30,88 Q36,68 64,62 Q94,56 126,68 Q120,78 96,84 Q70,90 46,92 Z" fill="#7a8a98" stroke="#3a3a3a" strokeWidth="1.4" strokeLinejoin="round" />
        {/* Primary flight feathers */}
        <path d="M126,68 Q140,58 150,64 Q142,72 126,74 Z" fill="#6a7a88" stroke="#3a3a3a" strokeWidth="1.1" strokeLinejoin="round" />
        <path d="M124,74 Q138,66 148,72 Q138,80 124,80 Z" fill="#6a7a88" stroke="#3a3a3a" strokeWidth="1.1" strokeLinejoin="round" />
        <path d="M122,80 Q136,74 144,80 Q136,86 122,84 Z" fill="#6a7a88" stroke="#3a3a3a" strokeWidth="1" strokeLinejoin="round" />
        {/* Covert feather lines */}
        <path d="M40,80 Q60,66 100,66" stroke="#3a3a3a" strokeWidth="0.6" fill="none" opacity="0.2" />
        <path d="M38,84 Q58,70 106,72" stroke="#3a3a3a" strokeWidth="0.6" fill="none" opacity="0.15" />
        <path d="M36,88 Q56,74 110,78" stroke="#3a3a3a" strokeWidth="0.6" fill="none" opacity="0.1" />
        {/* Two dark wing bars (pigeon hallmark) */}
        <path d="M88,64 Q102,66 124,70" stroke="#2a2a2a" strokeWidth="3" fill="none" opacity="0.45" strokeLinecap="round" />
        <path d="M84,70 Q100,72 122,76" stroke="#2a2a2a" strokeWidth="2.5" fill="none" opacity="0.3" strokeLinecap="round" />
      </g>

      {/* ===== BREAST (prominent, rounded) ===== */}
      <path d="M104,62 Q118,50 130,58 Q140,68 136,82 Q132,96 120,92 Z" fill="#8899aa" stroke="#3a3a3a" strokeWidth="1.4" strokeLinejoin="round" />
      {/* Breast iridescence */}
      <path d="M108,68 Q116,60 126,66 Q132,72 128,80 Q122,86 114,82 Q106,78 108,68 Z" fill="#96a8b6" stroke="none" opacity="0.3" />

      {/* ===== NECK (S-curve) ===== */}
      <path d="M122,60 Q132,46 136,34" fill="none" stroke="#3a3a3a" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M128,62 Q134,48 138,36" fill="none" stroke="#3a3a3a" strokeWidth="1.4" strokeLinecap="round" />
      {/* Neck fill */}
      <path d="M122,60 Q132,46 136,34 Q138,36 138,40 Q136,50 128,62 Z" fill="#7a8a98" stroke="none" />

      {/* ===== IRIDESCENT NECK PATCH (green-magenta) ===== */}
      <ellipse cx="126" cy="62" rx="9" ry="12" fill="#2e8b57" stroke="none" opacity="0.55" />
      <ellipse cx="129" cy="58" rx="6" ry="8" fill="#8b2e8b" stroke="none" opacity="0.45" />
      <ellipse cx="124" cy="60" rx="5" ry="6" fill="#3aaa6e" stroke="none" opacity="0.35" />
      <ellipse cx="130" cy="55" rx="3" ry="4" fill="#c44ec4" stroke="none" opacity="0.25" />

      {/* ===== HEAD (small, rounded, sloping forehead) ===== */}
      <ellipse cx="148" cy="30" rx="16" ry="15" fill="#8899aa" stroke="#3a3a3a" strokeWidth="1.8" />
      {/* Forehead highlight */}
      <ellipse cx="144" cy="24" rx="8" ry="6" fill="#96a8b6" stroke="none" opacity="0.3" />

      {/* ===== EYE (orange-red iris) ===== */}
      <circle cx="154" cy="26" r="5" fill="#D35400" />
      <circle cx="154" cy="26" r="3" fill="#1a1a1a" />
      <circle cx="155.5" cy="24.5" r="1.3" fill="white" opacity="0.9" />

      {/* ===== BEAK (short, dark, with cere) ===== */}
      {/* Upper mandible */}
      <path d="M162,28 L180,23 L162,34 Z" fill="#3a3a3a" stroke="#222" strokeWidth="1" strokeLinejoin="round" />
      {/* Lower mandible */}
      <path d="M162,34 L176,28 L162,40 Z" fill="#4a4a4a" stroke="#222" strokeWidth="0.8" strokeLinejoin="round" />
      {/* Mouth line */}
      <line x1="162" y1="33" x2="178" y2="26" stroke="#222" strokeWidth="0.5" />
      {/* Cere (white waxy bump — pigeon signature) */}
      <path d="M159,24 Q163,16 168,24 Q166,32 159,29 Z" fill="#f0e8d8" stroke="#bbb" strokeWidth="0.6" />

      {/* ===== LEGS (red-pink) ===== */}
      {!isFlying && (
        <>
          {/* Left leg */}
          <g>
            <line x1="68" y1="118" x2="64" y2="142" stroke="#C0392B" strokeWidth="2.5" strokeLinecap="round" />
            <line x1="64" y1="142" x2="60" y2="162" stroke="#C0392B" strokeWidth="2" strokeLinecap="round" />
            <line x1="60" y1="162" x2="52" y2="172" stroke="#C0392B" strokeWidth="1.6" strokeLinecap="round" />
            <line x1="60" y1="162" x2="60" y2="176" stroke="#C0392B" strokeWidth="1.6" strokeLinecap="round" />
            <line x1="60" y1="162" x2="68" y2="170" stroke="#C0392B" strokeWidth="1.6" strokeLinecap="round" />
            {/* Scale marks */}
            <line x1="66" y1="130" x2="68" y2="130" stroke="#C0392B" strokeWidth="0.8" />
            <line x1="65" y1="136" x2="67" y2="136" stroke="#C0392B" strokeWidth="0.8" />
            <line x1="64" y1="148" x2="66" y2="148" stroke="#C0392B" strokeWidth="0.8" />
            <line x1="63" y1="155" x2="65" y2="155" stroke="#C0392B" strokeWidth="0.8" />
          </g>
          {/* Right leg */}
          <g>
            <line x1="90" y1="118" x2="94" y2="142" stroke="#C0392B" strokeWidth="2.5" strokeLinecap="round" />
            <line x1="94" y1="142" x2="98" y2="162" stroke="#C0392B" strokeWidth="2" strokeLinecap="round" />
            <line x1="98" y1="162" x2="90" y2="172" stroke="#C0392B" strokeWidth="1.6" strokeLinecap="round" />
            <line x1="98" y1="162" x2="98" y2="176" stroke="#C0392B" strokeWidth="1.6" strokeLinecap="round" />
            <line x1="98" y1="162" x2="106" y2="170" stroke="#C0392B" strokeWidth="1.6" strokeLinecap="round" />
            <line x1="92" y1="130" x2="90" y2="130" stroke="#C0392B" strokeWidth="0.8" />
            <line x1="93" y1="136" x2="91" y2="136" stroke="#C0392B" strokeWidth="0.8" />
            <line x1="94" y1="148" x2="92" y2="148" stroke="#C0392B" strokeWidth="0.8" />
            <line x1="95" y1="155" x2="93" y2="155" stroke="#C0392B" strokeWidth="0.8" />
          </g>
        </>
      )}
    </svg>
  );
}
