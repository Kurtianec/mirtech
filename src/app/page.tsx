"use client";

import { useState } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ProductGrid from "@/components/ProductGrid";
import VisitTracker from "@/components/VisitTracker";
import { Shield, Truck, RefreshCw, Award } from "lucide-react";

const features = [
  {
    icon: Shield,
    title: "Гарантія якості",
    description: "Кожен пристрій проходить ретельну перевірку перед продажем",
  },
  {
    icon: Truck,
    title: "Доставка по Україні",
    description: "Швидка доставка Новою Поштою та Укрпоштою",
  },
  {
    icon: RefreshCw,
    title: "Повернення 14 днів",
    description: "Можливість повернення протягом 14 днів після покупки",
  },
  {
    icon: Award,
    title: "Найкращі ціни",
    description: "Конкурентні ціни на вживану техніку преміум класу",
  },
];

export default function HomePage() {
  const [searchQuery, setSearchQuery] = useState("");

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <VisitTracker />
      <Header onSearch={setSearchQuery} searchQuery={searchQuery} />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative bg-black text-white overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-black via-gray-900 to-black" />
          <div className="absolute inset-0 opacity-5">
            <div
              className="w-full h-full"
              style={{
                backgroundImage:
                  "radial-gradient(circle at 25% 50%, rgba(255,255,255,0.1) 0%, transparent 50%), radial-gradient(circle at 75% 50%, rgba(255,255,255,0.05) 0%, transparent 50%)",
              }}
            />
          </div>
          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-32">
            <div className="max-w-2xl">
              <h1 className="text-4xl md:text-6xl font-bold tracking-tight leading-tight">
                Вживана техніка
                <br />
                <span className="text-gray-400">преміум класу</span>
              </h1>
              <p className="mt-6 text-lg text-gray-400 max-w-lg leading-relaxed">
                Якісні MacBook та ноутбуки за найкращими цінами. Кожен пристрій
                перевірений та готовий до роботи.
              </p>
              <div className="mt-8 flex flex-col sm:flex-row gap-4">
                <a
                  href="#catalog"
                  className="inline-flex items-center justify-center px-8 py-3.5 bg-white text-black font-semibold text-sm rounded-lg hover:bg-gray-100 transition-colors"
                >
                  Переглянути каталог
                </a>
                <a
                  href="tel:+380501234567"
                  className="inline-flex items-center justify-center px-8 py-3.5 border border-gray-600 text-white font-semibold text-sm rounded-lg hover:border-white transition-colors"
                >
                  +380 50 123 45 67
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* Features */}
        <section className="py-16 bg-gray-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {features.map((feature) => (
                <div
                  key={feature.title}
                  className="text-center p-4"
                >
                  <div className="w-12 h-12 rounded-full bg-black text-white flex items-center justify-center mx-auto mb-3">
                    <feature.icon className="w-5 h-5" />
                  </div>
                  <h3 className="font-semibold text-sm text-black">
                    {feature.title}
                  </h3>
                  <p className="text-xs text-gray-500 mt-1 leading-relaxed">
                    {feature.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Catalog */}
        <section id="catalog" className="py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="mb-8">
              <h2 className="text-3xl font-bold text-black">Каталог</h2>
              <p className="text-gray-500 mt-2">
                Оберіть свій ідеальний MacBook або ноутбук
              </p>
            </div>
            <ProductGrid searchQuery={searchQuery} />
          </div>
        </section>

        {/* CTA */}
        <section className="py-20 bg-gray-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h2 className="text-3xl font-bold text-black">
              Не знайшли що шукали?
            </h2>
            <p className="text-gray-500 mt-3 max-w-lg mx-auto">
              Зв&apos;яжіться з нами і ми допоможемо підібрати ідеальний
              пристрій під ваші потреби та бюджет
            </p>
            <a
              href="tel:+380501234567"
              className="inline-flex items-center justify-center mt-8 px-8 py-3.5 bg-black text-white font-semibold text-sm rounded-lg hover:bg-gray-800 transition-colors"
            >
              Зателефонувати
            </a>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
