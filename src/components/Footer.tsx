"use client";

import Link from "next/link";
import Image from "next/image";
import { Phone, MapPin, Mail, Clock, Instagram, Send, CreditCard, Heart } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-[#0a0a0a] text-white mt-auto">
      <div className="px-4 sm:px-6 lg:px-10 pt-14 pb-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
          {/* Brand */}
          <div>
            <Link href="/" className="flex items-center gap-2.5 mb-5 group">
              <Image src="/logo.png" alt="MirTech — Вживана техніка преміум класу" width={32} height={32} className="rounded transition-transform duration-200 group-hover:scale-105" />
              <span className="text-lg font-bold tracking-tight">MirTech</span>
            </Link>
            <p className="text-gray-500 text-sm leading-relaxed">
              Магазин вживаної техніки преміум класу. Пропонуємо якісні MacBook
              та ноутбуки за доступними цінами з гарантією.
            </p>
            {/* Social Media */}
            <div className="flex items-center gap-2 mt-5">
              <a
                href="https://instagram.com/mirtechh"
                target="_blank"
                rel="noopener noreferrer"
                className="w-9 h-9 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-gray-500 hover:bg-gradient-to-br hover:from-purple-500 hover:to-pink-500 hover:text-white hover:border-transparent transition-all duration-300"
                aria-label="Instagram"
              >
                <Instagram className="w-4 h-4" />
              </a>
              <a
                href="https://t.me/mirtechh"
                target="_blank"
                rel="noopener noreferrer"
                className="w-9 h-9 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-gray-500 hover:bg-sky-500 hover:text-white hover:border-transparent transition-all duration-300"
                aria-label="Telegram"
              >
                <Send className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Navigation */}
          <div>
            <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-5">Навігація</h3>
            <div className="space-y-3 text-sm">
              <Link
                href="/"
                className="block text-gray-500 hover:text-white hover:pl-1 transition-all duration-200"
              >
                Головна
              </Link>
              <Link
                href="/#catalog"
                className="block text-gray-500 hover:text-white hover:pl-1 transition-all duration-200"
              >
                Каталог
              </Link>
              <Link
                href="/about"
                className="block text-gray-500 hover:text-white hover:pl-1 transition-all duration-200"
              >
                Про нас
              </Link>
              <Link
                href="/guarantee"
                className="block text-gray-500 hover:text-white hover:pl-1 transition-all duration-200"
              >
                Гарантія
              </Link>
              <Link
                href="/#reviews"
                className="block text-gray-500 hover:text-white hover:pl-1 transition-all duration-200"
              >
                Відгуки
              </Link>
            </div>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-5">Контакти</h3>
            <div className="space-y-3 text-sm">
              <a
                href="tel:+380777007715"
                className="flex items-center gap-2.5 text-gray-500 hover:text-white transition-colors duration-200"
              >
                <Phone className="w-3.5 h-3.5 shrink-0 text-gray-600" />
                +380 77 700 77 15
              </a>
              <div className="flex items-center gap-2.5 text-gray-500">
                <MapPin className="w-3.5 h-3.5 shrink-0 text-gray-600" />
                Україна, Київ
              </div>
              <a
                href="mailto:support.mirtech@gmail.com"
                className="flex items-center gap-2.5 text-gray-500 hover:text-white transition-colors duration-200"
              >
                <Mail className="w-3.5 h-3.5 shrink-0 text-gray-600" />
                support.mirtech@gmail.com
              </a>
              <div className="flex items-center gap-2.5 text-gray-500">
                <Clock className="w-3.5 h-3.5 shrink-0 text-gray-600" />
                Пн-Сб: 10:00 - 19:00
              </div>
            </div>
          </div>

          {/* Payment */}
          <div>
            <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-5">Оплата і доставка</h3>
            <div className="space-y-3 text-sm">
              <div className="flex items-center gap-2.5 text-gray-500">
                <CreditCard className="w-3.5 h-3.5 shrink-0 text-gray-600" />
                Готівка при отриманні
              </div>
              <div className="flex items-center gap-2.5 text-gray-500">
                <CreditCard className="w-3.5 h-3.5 shrink-0 text-gray-600" />
                Банківська картка
              </div>
              <div className="flex items-center gap-2.5 text-gray-500">
                <CreditCard className="w-3.5 h-3.5 shrink-0 text-gray-600" />
                Переказ на картку
              </div>
            </div>
            <div className="mt-5 pt-4 border-t border-white/5">
              <p className="text-xs text-gray-600">
                Нова Пошта, Укрпошта
              </p>
            </div>
          </div>
        </div>

        {/* Bottom bar with centered credit */}
        <div className="relative mt-10 pt-6">
          {/* Border line with centered text */}
          <div className="absolute top-0 left-0 right-0 flex items-center">
            <div className="flex-1 h-px bg-white/10" />
            <div className="flex items-center gap-1.5 px-4">
              <p className="text-[11px] text-gray-500 whitespace-nowrap">powered by Miroslava</p>
              <Heart className="w-3 h-3 text-white fill-white" />
            </div>
            <div className="flex-1 h-px bg-white/10" />
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4">
            <p className="text-xs text-gray-600">&copy; {new Date().getFullYear()} MirTech. Всі права захищені.</p>
            <div className="flex items-center gap-6 text-xs text-gray-600">
              <Link href="/about" className="hover:text-white transition-colors duration-200">
                Про нас
              </Link>
              <Link href="/guarantee" className="hover:text-white transition-colors duration-200">
                Гарантія
              </Link>
              <Link href="/about#delivery" className="hover:text-white transition-colors duration-200">
                Доставка
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
