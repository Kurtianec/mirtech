"use client";

import Image from "next/image";
import Link from "next/link";
import { Phone, Menu, X, Search, Heart, Trash2, ShoppingBag } from "lucide-react";
import { ThemeToggle } from "@/components/ThemeToggle";
import { useState, useEffect, useRef, useMemo, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useFavorites } from "@/lib/favorites";
import { motion, AnimatePresence } from "framer-motion";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";

interface HeaderProps {
  onSearch?: (query: string) => void;
  searchQuery?: string;
}

interface FavoriteProduct {
  id: string;
  name: string;
  price: number;
  imageUrl: string | null;
  category: string;
}

export default function Header({ onSearch, searchQuery = "" }: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchValue, setSearchValue] = useState(searchQuery);
  const [fetchedSuggestions, setFetchedSuggestions] = useState<{ id: string; name: string }[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [favoritesOpen, setFavoritesOpen] = useState(false);
  const [favoriteProducts, setFavoriteProducts] = useState<FavoriteProduct[]>([]);
  const [favoritesLoading, setFavoritesLoading] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);
  const { getCount, getFavorites, toggleFavorite, isFavorite } = useFavorites();
  const favoritesCount = getCount();

  const suggestions = useMemo(() => {
    if (searchValue.length < 2) return [];
    return fetchedSuggestions;
  }, [searchValue, fetchedSuggestions]);

  useEffect(() => {
    function handleScroll() {
      setScrolled(window.scrollY > 10);
    }
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    if (searchValue.length >= 2) {
      const timer = setTimeout(async () => {
        try {
          const res = await fetch(`/api/products?search=${encodeURIComponent(searchValue)}`);
          if (res.ok) {
            const data = await res.json();
            setFetchedSuggestions(data.slice(0, 5).map((p: { id: string; name: string }) => ({ id: p.id, name: p.name })));
            setShowSuggestions(true);
          }
        } catch {
          // silent
        }
      }, 300);
      return () => clearTimeout(timer);
    }
    return undefined;
  }, [searchValue]);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setShowSuggestions(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const fetchFavoriteProducts = useCallback(async () => {
    const ids = getFavorites();
    if (ids.length === 0) {
      setFavoriteProducts([]);
      return;
    }
    setFavoritesLoading(true);
    try {
      const res = await fetch(`/api/products?ids=${ids.join(",")}`);
      if (res.ok) {
        const data = await res.json();
        setFavoriteProducts(data);
      }
    } catch {
      // silent
    } finally {
      setFavoritesLoading(false);
    }
  }, [getFavorites]);

  useEffect(() => {
    if (favoritesOpen) {
      fetchFavoriteProducts();
    }
  }, [favoritesOpen, fetchFavoriteProducts]);

  function handleRemoveFavorite(id: string) {
    toggleFavorite(id);
    setFavoriteProducts((prev) => prev.filter((p) => p.id !== id));
  }

  const navLinks = [
    { href: "/#catalog", label: "Каталог" },
    { href: "/#process", label: "Процес" },
    { href: "/#advantages", label: "Переваги" },
    { href: "/#contacts", label: "Контакти" },
    { href: "/about", label: "Про нас" },
  ];

  return (
    <>
      <header
        className={`sticky top-0 z-50 transition-all duration-300 ${
          scrolled
            ? "bg-white/80 dark:bg-gray-950/80 backdrop-blur-xl border-b border-gray-200/50 dark:border-gray-800/50 shadow-sm"
            : "bg-white dark:bg-gray-950 border-b border-gray-100 dark:border-gray-800"
        }`}
      >
        <div className="px-4 sm:px-6 lg:px-10">
          <div className="flex items-center justify-between h-14">
            {/* Logo */}
            <Link href="/" className="flex items-center gap-2.5 shrink-0 group">
              <Image
                src="/logo.png"
                alt="MirTech"
                width={28}
                height={28}
                className="rounded-md transition-transform duration-200 group-hover:scale-105"
                priority
              />
              <span className="text-lg font-bold tracking-tight text-black dark:text-white">
                MirTech
              </span>
            </Link>

            {/* Desktop Nav */}
            <nav className="hidden md:flex items-center gap-8">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="relative text-[13px] font-medium text-gray-500 dark:text-gray-400 hover:text-black dark:hover:text-white transition-colors duration-200 group tracking-wide uppercase"
                >
                  {link.label}
                  <span className="absolute -bottom-1 left-0 w-0 h-[1.5px] bg-black dark:bg-white transition-all duration-300 group-hover:w-full" />
                </Link>
              ))}
              <a
                href="tel:+380777007715"
                className="flex items-center gap-1.5 text-[13px] font-medium text-gray-500 dark:text-gray-400 hover:text-black dark:hover:text-white transition-colors duration-200 tracking-wide"
              >
                <Phone className="w-3.5 h-3.5" />
                +380 77 700 77 15
              </a>
            </nav>

            {/* Search + Favorites + Mobile Menu */}
            <div className="flex items-center gap-1">
              {/* Desktop Search */}
              <div className="hidden md:flex items-center relative" ref={searchRef}>
                {searchOpen ? (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      onSearch?.(searchValue);
                      setShowSuggestions(false);
                      setSearchOpen(false);
                    }}
                    className="flex items-center gap-2"
                  >
                    <div className="relative">
                      <Input
                        name="search"
                        placeholder="Пошук MacBook..."
                        value={searchValue}
                        onChange={(e) => {
                          setSearchValue(e.target.value);
                        }}
                        onFocus={() => suggestions.length > 0 && setShowSuggestions(true)}
                        className="w-52 h-8 text-sm bg-gray-50 dark:bg-gray-800 border-gray-200 dark:border-gray-700 focus:bg-white dark:focus:bg-gray-700 focus:border-gray-300 transition-all"
                        autoFocus
                      />
                      <AnimatePresence>
                        {showSuggestions && suggestions.length > 0 && (
                          <motion.div
                            initial={{ opacity: 0, y: -5 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -5 }}
                            className="absolute top-full mt-1.5 w-full bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-xl shadow-xl overflow-hidden z-50"
                          >
                            {suggestions.map((s) => (
                              <Link
                                key={s.id}
                                href={`/product/${s.id}`}
                                className="block px-3.5 py-2.5 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                                onClick={() => {
                                  setShowSuggestions(false);
                                  setSearchOpen(false);
                                }}
                              >
                                {s.name}
                              </Link>
                            ))}
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                    <Button type="submit" size="sm" variant="ghost" className="h-8 w-8 p-0">
                      <Search className="w-4 h-4" />
                    </Button>
                  </form>
                ) : (
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => {
                      setSearchOpen(true);
                      setSearchValue("");
                    }}
                    className="text-gray-400 dark:text-gray-500 hover:text-black dark:hover:text-white h-9 w-9 transition-colors duration-200"
                  >
                    <Search className="w-4 h-4" />
                  </Button>
                )}
              </div>

              {/* Theme Toggle */}
              <ThemeToggle />

              {/* Favorites Button */}
              <Button
                variant="ghost"
                size="icon"
                className="relative text-gray-400 dark:text-gray-500 hover:text-black dark:hover:text-white h-9 w-9 transition-colors duration-200"
                onClick={() => setFavoritesOpen(true)}
              >
                <Heart className="w-4 h-4" />
                {favoritesCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 flex items-center justify-center text-[10px] font-bold bg-black text-white rounded-full min-w-[16px] h-[16px]">
                    {favoritesCount}
                  </span>
                )}
              </Button>

              {/* Mobile Menu Button */}
              <Button
                variant="ghost"
                size="icon"
                className="md:hidden text-gray-400 dark:text-gray-500 hover:text-black dark:hover:text-white h-9 w-9 transition-colors duration-200"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              >
                {mobileMenuOpen ? (
                  <X className="w-4 h-4" />
                ) : (
                  <Menu className="w-4 h-4" />
                )}
              </Button>
            </div>
          </div>

          {/* Mobile Menu */}
          <AnimatePresence>
            {mobileMenuOpen && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="md:hidden border-t border-gray-100 py-3 space-y-2 overflow-hidden"
              >
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    onSearch?.(searchValue);
                    setMobileMenuOpen(false);
                  }}
                >
                  <div className="flex items-center gap-2">
                    <Input
                      name="search"
                      placeholder="Пошук товарів..."
                      value={searchValue}
                      onChange={(e) => setSearchValue(e.target.value)}
                      className="h-9 text-sm bg-gray-50"
                    />
                    <Button type="submit" size="sm" className="bg-black hover:bg-gray-800">
                      <Search className="w-4 h-4" />
                    </Button>
                  </div>
                </form>
                {navLinks.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    className="block text-sm font-medium text-gray-500 dark:text-gray-400 hover:text-black dark:hover:text-white py-1.5 transition-colors"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    {link.label}
                  </Link>
                ))}
                <a
                  href="tel:+380777007715"
                  className="flex items-center gap-1.5 text-sm font-medium text-gray-500 dark:text-gray-400 hover:text-black dark:hover:text-white py-1.5 transition-colors"
                >
                  <Phone className="w-3.5 h-3.5" />
                  +380 77 700 77 15
                </a>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </header>

      {/* Favorites Drawer */}
      <Sheet open={favoritesOpen} onOpenChange={setFavoritesOpen}>
        <SheetContent side="right" className="w-full sm:max-w-md p-0 flex flex-col">
          <SheetHeader className="p-4 border-b border-gray-100">
            <SheetTitle className="flex items-center gap-2 text-black">
              <Heart className="w-5 h-5" />
              Закладки
              {favoritesCount > 0 && (
                <span className="text-xs font-normal text-gray-400">({favoritesCount})</span>
              )}
            </SheetTitle>
            <SheetDescription className="text-sm text-gray-500">
              Ваші обрані товари
            </SheetDescription>
          </SheetHeader>

          <div className="flex-1 overflow-y-auto">
            {favoritesLoading ? (
              <div className="flex items-center justify-center py-20">
                <div className="w-6 h-6 border-2 border-black border-t-transparent rounded-full animate-spin" />
              </div>
            ) : favoriteProducts.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 px-6 text-center">
                <ShoppingBag className="w-12 h-12 text-gray-200 mb-4" />
                <p className="text-gray-500 font-medium">Поки нічого не додано</p>
                <p className="text-gray-400 text-sm mt-1">
                  Натисніть <Heart className="w-3 h-3 inline" /> на товарі, щоб додати його в закладки
                </p>
              </div>
            ) : (
              <div className="divide-y divide-gray-100">
                {favoriteProducts.map((product) => (
                  <Link
                    key={product.id}
                    href={`/product/${product.id}`}
                    onClick={() => setFavoritesOpen(false)}
                    className="flex items-center gap-3 p-4 hover:bg-gray-50 transition-colors group"
                  >
                    {/* Thumbnail */}
                    <div className="w-16 h-16 rounded-xl overflow-hidden bg-gray-100 shrink-0 border border-gray-100">
                      {product.imageUrl ? (
                        <Image
                          src={product.imageUrl}
                          alt={product.name}
                          width={64}
                          height={64}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <ShoppingBag className="w-5 h-5 text-gray-300" />
                        </div>
                      )}
                    </div>

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-black truncate group-hover:underline">
                        {product.name}
                      </p>
                      <p className="text-xs text-gray-400 mt-0.5">{product.category}</p>
                      <p className="text-sm font-bold text-black mt-1">
                        {product.price.toLocaleString("uk-UA")} ₴
                      </p>
                    </div>

                    {/* Remove button */}
                    <button
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        handleRemoveFavorite(product.id);
                      }}
                      className="shrink-0 p-1.5 text-gray-300 hover:text-red-500 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </Link>
                ))}
              </div>
            )}
          </div>

          {favoriteProducts.length > 0 && (
            <div className="p-4 border-t border-gray-100 bg-white">
              <Link
                href="/"
                onClick={() => setFavoritesOpen(false)}
                className="block w-full text-center px-4 py-2.5 bg-black text-white text-sm font-medium rounded-xl hover:bg-gray-800 transition-colors"
              >
                Переглянути каталог
              </Link>
            </div>
          )}
        </SheetContent>
      </Sheet>
    </>
  );
}
