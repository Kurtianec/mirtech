"use client";

import Image from "next/image";
import Link from "next/link";
import { Phone, Menu, X, Search } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface HeaderProps {
  onSearch?: (query: string) => void;
  searchQuery?: string;
}

export default function Header({ onSearch, searchQuery = "" }: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 bg-white border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-3 shrink-0">
            <Image
              src="/logo.png"
              alt="MirTech"
              width={36}
              height={36}
              className="rounded"
            />
            <span className="text-xl font-bold tracking-tight text-black">
              MirTech
            </span>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-8">
            <Link
              href="/"
              className="text-sm font-medium text-gray-700 hover:text-black transition-colors"
            >
              Головна
            </Link>
            <Link
              href="/#catalog"
              className="text-sm font-medium text-gray-700 hover:text-black transition-colors"
            >
              Каталог
            </Link>
            <a
              href="tel:+380501234567"
              className="flex items-center gap-2 text-sm font-medium text-gray-700 hover:text-black transition-colors"
            >
              <Phone className="w-4 h-4" />
              +380 50 123 45 67
            </a>
          </nav>

          {/* Search + Mobile Menu */}
          <div className="flex items-center gap-2">
            {/* Desktop Search */}
            <div className="hidden md:flex items-center">
              {searchOpen ? (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const formData = new FormData(e.currentTarget);
                    onSearch?.(formData.get("search") as string || "");
                    setSearchOpen(false);
                  }}
                  className="flex items-center gap-2"
                >
                  <Input
                    name="search"
                    placeholder="Пошук..."
                    defaultValue={searchQuery}
                    className="w-48 h-9 text-sm"
                    autoFocus
                  />
                  <Button type="submit" size="sm" variant="ghost">
                    <Search className="w-4 h-4" />
                  </Button>
                </form>
              ) : (
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setSearchOpen(true)}
                  className="text-gray-600 hover:text-black"
                >
                  <Search className="w-5 h-5" />
                </Button>
              )}
            </div>

            {/* Mobile Menu Button */}
            <Button
              variant="ghost"
              size="icon"
              className="md:hidden text-gray-600"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? (
                <X className="w-5 h-5" />
              ) : (
                <Menu className="w-5 h-5" />
              )}
            </Button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-gray-100 py-4 space-y-3">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const formData = new FormData(e.currentTarget);
                onSearch?.(formData.get("search") as string || "");
                setMobileMenuOpen(false);
              }}
            >
              <div className="flex items-center gap-2">
                <Input
                  name="search"
                  placeholder="Пошук товарів..."
                  defaultValue={searchQuery}
                  className="h-10 text-sm"
                />
                <Button type="submit" size="sm">
                  <Search className="w-4 h-4" />
                </Button>
              </div>
            </form>
            <Link
              href="/"
              className="block text-sm font-medium text-gray-700 hover:text-black py-2"
              onClick={() => setMobileMenuOpen(false)}
            >
              Головна
            </Link>
            <Link
              href="/#catalog"
              className="block text-sm font-medium text-gray-700 hover:text-black py-2"
              onClick={() => setMobileMenuOpen(false)}
            >
              Каталог
            </Link>
            <a
              href="tel:+380501234567"
              className="flex items-center gap-2 text-sm font-medium text-gray-700 hover:text-black py-2"
            >
              <Phone className="w-4 h-4" />
              +380 50 123 45 67
            </a>
          </div>
        )}
      </div>
    </header>
  );
}
