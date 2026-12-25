"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { Home, ArrowLeft, Search } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-white flex items-center justify-center px-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="text-center max-w-md"
      >
        {/* 404 Number */}
        <motion.div
          initial={{ scale: 0.8 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.1, type: "spring", stiffness: 200 }}
          className="mb-6"
        >
          <span className="text-[120px] sm:text-[160px] font-black text-gray-100 leading-none select-none">
            404
          </span>
        </motion.div>

        {/* Title */}
        <h1 className="text-2xl font-bold text-black mb-3">
          Сторінку не знайдено
        </h1>

        {/* Description */}
        <p className="text-gray-500 mb-8 leading-relaxed">
          Схоже, ця сторінка перемістилася або більше не існує.
          Перевірте адресу або поверніться на головну.
        </p>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link href="/">
            <Button className="bg-black text-white hover:bg-gray-800 px-6 h-11">
              <Home className="w-4 h-4 mr-2" />
              На головну
            </Button>
          </Link>
          <Link href="/#catalog">
            <Button variant="outline" className="px-6 h-11 border-gray-200">
              <Search className="w-4 h-4 mr-2" />
              Переглянути каталог
            </Button>
          </Link>
          <Button
            variant="ghost"
            className="text-gray-400 px-6 h-11"
            onClick={() => window.history.back()}
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Назад
          </Button>
        </div>
      </motion.div>
    </div>
  );
}
