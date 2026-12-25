"use client";

import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Cpu, MemoryStick, HardDrive, Heart, Share2, ShieldCheck } from "lucide-react";
import { motion } from "framer-motion";
import { useFavorites } from "@/lib/favorites";
import { toast } from "sonner";
import ConditionBadge from "./ConditionBadge";

interface ProductCardProps {
  product: {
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
  };
  index?: number;
}

function isNewProduct(createdAt?: string): boolean {
  if (!createdAt) return false;
  const created = new Date(createdAt);
  const now = new Date();
  const diffDays = (now.getTime() - created.getTime()) / (1000 * 60 * 60 * 24);
  return diffDays <= 7;
}

export default function ProductCard({ product, index = 0 }: ProductCardProps) {
  const { isFavorite, toggleFavorite } = useFavorites();
  const favorite = isFavorite(product.id);

  function handleFavorite(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    toggleFavorite(product.id);
    toast.success(favorite ? "Видалено з обраного" : "Додано до обраного");
  }

  function handleShare(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    const url = `${window.location.origin}/product/${product.id}`;
    navigator.clipboard.writeText(url).then(() => {
      toast.success("Посилання скопійовано!");
    }).catch(() => {
      toast.error("Не вдалося скопіювати");
    });
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.05, ease: [0.25, 0.46, 0.45, 0.94] }}
      className="group bg-white dark:bg-gray-900 rounded-2xl overflow-hidden shadow-[0_1px_3px_rgba(0,0,0,0.04)] hover:shadow-[0_20px_40px_rgba(0,0,0,0.08)] dark:shadow-[0_1px_3px_rgba(0,0,0,0.2)] dark:hover:shadow-[0_20px_40px_rgba(0,0,0,0.4)] transition-all duration-500 border border-gray-100/80 hover:border-gray-200/80 dark:border-gray-800/80 dark:hover:border-gray-700/80 hover:-translate-y-0.5"
    >
      {/* Image */}
      <Link href={`/product/${product.id}`}>
        <div className="relative aspect-[4/3] bg-[#fafafa] dark:bg-gray-800 overflow-hidden">
          {product.imageUrl ? (
            <Image src={product.imageUrl} alt={product.name} fill className="object-cover group-hover:scale-[1.04] transition-transform duration-700 ease-out" sizes="(max-width: 768px) 50vw, 25vw" />
          ) : (
            <div className="flex items-center justify-center h-full bg-gradient-to-br from-gray-50 to-gray-100/50 dark:from-gray-800 dark:to-gray-700/50">
              <svg className="w-16 h-16 text-gray-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
            </div>
          )}

          {/* Badges */}
          <div className="absolute top-3 left-3 flex gap-1.5">
            <ConditionBadge condition={product.condition} size="sm" />
            {isNewProduct(product.createdAt) && (
              <span className="inline-flex items-center text-[10px] font-bold px-2 py-0.5 rounded-md bg-black text-white uppercase tracking-wider">New</span>
            )}
          </div>

          {/* Action Buttons — always visible on mobile, hover on desktop */}
          <div className="absolute top-3 right-3 flex flex-col gap-1.5 md:translate-x-2 md:opacity-0 md:group-hover:translate-x-0 md:group-hover:opacity-100 transition-all duration-300">
            <button
              className="h-8 w-8 bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm hover:bg-white dark:hover:bg-gray-700 shadow-sm rounded-lg flex items-center justify-center transition-all duration-200 hover:scale-105"
              onClick={handleFavorite}
              aria-label={favorite ? "Видалити з обраного" : "Додати до обраного"}
            >
              <Heart className={`w-4 h-4 transition-colors ${favorite ? "fill-black dark:fill-white text-black dark:text-white" : "text-gray-500 hover:text-black dark:hover:text-white"}`} />
            </button>
            <button
              className="h-8 w-8 bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm hover:bg-white dark:hover:bg-gray-700 shadow-sm rounded-lg flex items-center justify-center transition-all duration-200 hover:scale-105"
              onClick={handleShare}
              aria-label="Поділитися"
            >
              <Share2 className="w-4 h-4 text-gray-500 hover:text-black dark:hover:text-white transition-colors" />
            </button>
          </div>

          {!product.available && (
            <div className="absolute inset-0 bg-white/80 dark:bg-gray-900/80 backdrop-blur-[4px] flex items-center justify-center">
              <span className="text-black dark:text-white font-bold text-sm bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 px-5 py-2 rounded-lg shadow-sm">Продано</span>
            </div>
          )}
        </div>
      </Link>

      {/* Content */}
      <div className="p-4 pt-3.5">
        <Link href={`/product/${product.id}`}>
          <h3 className="font-semibold text-sm text-black dark:text-white mb-1 line-clamp-2 hover:text-gray-600 dark:hover:text-gray-300 transition-colors duration-200 leading-snug tracking-[-0.01em]">{product.name}</h3>
        </Link>
        <p className="text-xl font-bold text-black dark:text-white mt-2 tracking-tight">{product.price.toLocaleString("uk-UA")} <span className="text-sm font-medium text-gray-400">₴</span></p>

        {/* Specs */}
        <div className="flex flex-wrap gap-1.5 mt-3">
          {product.processor && (<span className="inline-flex items-center gap-1 text-[11px] text-gray-500 dark:text-gray-400 bg-gray-50/80 dark:bg-gray-800/80 rounded-md px-2 py-0.5 border border-gray-100/80 dark:border-gray-700/80"><Cpu className="w-3 h-3 text-gray-400" />{product.processor}</span>)}
          {product.ram && (<span className="inline-flex items-center gap-1 text-[11px] text-gray-500 dark:text-gray-400 bg-gray-50/80 dark:bg-gray-800/80 rounded-md px-2 py-0.5 border border-gray-100/80 dark:border-gray-700/80"><MemoryStick className="w-3 h-3 text-gray-400" />{product.ram}</span>)}
          {product.storage && (<span className="inline-flex items-center gap-1 text-[11px] text-gray-500 dark:text-gray-400 bg-gray-50/80 dark:bg-gray-800/80 rounded-md px-2 py-0.5 border border-gray-100/80 dark:border-gray-700/80"><HardDrive className="w-3 h-3 text-gray-400" />{product.storage}</span>)}
        </div>

        <Link href={`/product/${product.id}`} className="block mt-4">
          <Button className="w-full text-[13px] font-medium bg-black dark:bg-white dark:text-black text-white hover:bg-gray-800 dark:hover:bg-gray-200 rounded-xl transition-all duration-300 h-10 group/btn hover:shadow-md hover:shadow-black/5 dark:hover:shadow-white/5">
            Детальніше
            <svg className="w-4 h-4 ml-1.5 group-hover/btn:translate-x-0.5 transition-transform duration-200" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
          </Button>
        </Link>

        {/* Guarantee badge */}
        <div className="flex items-center gap-1.5 mt-3 pt-3 border-t border-gray-100/60 dark:border-gray-800/60">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
          <span className="text-[11px] text-gray-400 font-medium">Гарантія 14 днів</span>
        </div>
      </div>
    </motion.div>
  );
}

export function ProductCardSkeleton() {
  return (
    <div className="bg-white dark:bg-gray-900 rounded-2xl overflow-hidden border border-gray-100/80 dark:border-gray-800/80">
      <div className="aspect-[4/3] skeleton-shimmer" />
      <div className="p-4 pt-3.5 space-y-3">
        <div className="h-4 skeleton-shimmer rounded w-3/4" />
        <div className="h-6 skeleton-shimmer rounded w-1/2" />
        <div className="flex gap-1.5">
          <div className="h-5 skeleton-shimmer rounded w-16" />
          <div className="h-5 skeleton-shimmer rounded w-12" />
        </div>
        <div className="h-10 skeleton-shimmer rounded-xl" />
      </div>
    </div>
  );
}
