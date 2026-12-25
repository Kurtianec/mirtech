"use client";

import Link from "next/link";
import Image from "next/image";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Cpu, MemoryStick, HardDrive } from "lucide-react";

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
  };
}

function getConditionStyle(condition: string) {
  switch (condition) {
    case "Отличное":
      return "bg-emerald-50 text-emerald-700 border-emerald-200";
    case "Хорошее":
      return "bg-amber-50 text-amber-700 border-amber-200";
    case "Среднее":
      return "bg-red-50 text-red-700 border-red-200";
    default:
      return "bg-gray-50 text-gray-700 border-gray-200";
  }
}

export default function ProductCard({ product }: ProductCardProps) {
  return (
    <div className="group bg-white border border-gray-200 rounded-lg overflow-hidden hover:shadow-lg hover:border-gray-300 transition-all duration-300">
      {/* Image */}
      <Link href={`/product/${product.id}`}>
        <div className="relative aspect-[4/3] bg-gray-50 overflow-hidden">
          {product.imageUrl ? (
            <Image
              src={product.imageUrl}
              alt={product.name}
              fill
              className="object-cover group-hover:scale-105 transition-transform duration-500"
            />
          ) : (
            <div className="flex items-center justify-center h-full">
              <svg
                className="w-16 h-16 text-gray-300"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1}
                  d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                />
              </svg>
            </div>
          )}
          {/* Condition Badge */}
          <div className="absolute top-3 left-3">
            <Badge
              variant="outline"
              className={`text-xs font-medium ${getConditionStyle(product.condition)}`}
            >
              {product.condition}
            </Badge>
          </div>
          {!product.available && (
            <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
              <span className="text-white font-semibold text-sm bg-black/70 px-4 py-2 rounded">
                Продано
              </span>
            </div>
          )}
        </div>
      </Link>

      {/* Content */}
      <div className="p-4">
        <Link href={`/product/${product.id}`}>
          <h3 className="font-semibold text-sm text-black mb-1 line-clamp-2 hover:underline">
            {product.name}
          </h3>
        </Link>

        <p className="text-xl font-bold text-black mt-2">
          {product.price.toLocaleString("uk-UA")} ₴
        </p>

        {/* Specs */}
        <div className="flex flex-wrap gap-2 mt-3">
          {product.processor && (
            <div className="flex items-center gap-1 text-xs text-gray-500">
              <Cpu className="w-3 h-3" />
              {product.processor}
            </div>
          )}
          {product.ram && (
            <div className="flex items-center gap-1 text-xs text-gray-500">
              <MemoryStick className="w-3 h-3" />
              {product.ram}
            </div>
          )}
          {product.storage && (
            <div className="flex items-center gap-1 text-xs text-gray-500">
              <HardDrive className="w-3 h-3" />
              {product.storage}
            </div>
          )}
        </div>

        <Link href={`/product/${product.id}`}>
          <Button
            variant="outline"
            className="w-full mt-4 text-sm font-medium border-black text-black hover:bg-black hover:text-white transition-colors"
          >
            Детальніше
          </Button>
        </Link>
      </div>
    </div>
  );
}
