"use client";

import { useState, useEffect, useRef } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ProductGrid from "@/components/ProductGrid";
import VisitTracker from "@/components/VisitTracker";
import ScrollToTop from "@/components/ScrollToTop";
import ChatWidget from "@/components/ChatWidget";
import PigeonOverlay from "@/components/PigeonOverlay";
import RecentlyViewed from "@/components/RecentlyViewed";
import ScrollProgress from "@/components/ScrollProgress";
import FloatingParticles from "@/components/FloatingParticles";
import PromoBanner from "@/components/PromoBanner";
import { Shield, Truck, RefreshCw, Award, Star, Phone, ChevronRight, Send, Instagram, Mail, CheckCircle2, Zap, Headphones, ArrowRight } from "lucide-react";
import { motion, useInView } from "framer-motion";
import { toast } from "sonner";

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

const howItWorks = [
  {
    step: "1",
    icon: Zap,
    title: "Оберіть товар",
    description: "Знайдіть ідеальний MacBook або ноутбук у нашому каталозі",
  },
  {
    step: "2",
    icon: CheckCircle2,
    title: "Ми перевіримо",
    description: "Кожен пристрій проходить повну діагностику та тестування",
  },
  {
    step: "3",
    icon: Truck,
    title: "Доставимо",
    description: "Швидка доставка Новою Поштою з повним страхуванням",
  },
  {
    step: "4",
    icon: Headphones,
    title: "Підтримка 24/7",
    description: "Завжди на зв&apos;язку — допоможемо після покупки",
  },
];

interface Review {
  id: string;
  name: string;
  text: string;
  rating: number;
  approved: boolean;
  createdAt: string;
}

function AnimatedCounter({ target, suffix = "" }: { target: number; suffix?: string }) {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once: true });

  useEffect(() => {
    if (!isInView) return;
    let start = 0;
    const duration = 2000;
    const increment = target / (duration / 16);
    const timer = setInterval(() => {
      start += increment;
      if (start >= target) {
        setCount(target);
        clearInterval(timer);
      } else {
        setCount(Math.floor(start));
      }
    }, 16);
    return () => clearInterval(timer);
  }, [isInView, target]);

  return (
    <span ref={ref}>
      {count.toLocaleString("uk-UA")}{suffix}
    </span>
  );
}

function FeatureCard({ feature, index }: { feature: typeof features[0]; index: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, margin: "-50px" });

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 20 }}
      animate={isInView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.5, delay: index * 0.1, ease: [0.25, 0.46, 0.45, 0.94] }}
      className="text-center p-6 rounded-2xl bg-white shadow-[0_1px_3px_rgba(0,0,0,0.04)] hover:shadow-[0_8px_30px_rgba(0,0,0,0.06)] transition-all duration-500 group border border-gray-100/60 hover:border-gray-200/60"
    >
      <div className="w-12 h-12 rounded-2xl bg-black text-white flex items-center justify-center mx-auto mb-4 group-hover:scale-110 group-hover:rounded-xl transition-all duration-300">
        <feature.icon className="w-5 h-5" />
      </div>
      <h3 className="font-semibold text-sm text-black tracking-[-0.01em]">
        {feature.title}
      </h3>
      <p className="text-xs text-gray-400 mt-2 leading-relaxed">
        {feature.description}
      </p>
    </motion.div>
  );
}

function ReviewForm({ onSuccess }: { onSuccess: () => void }) {
  const [name, setName] = useState("");
  const [text, setText] = useState("");
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [showForm, setShowForm] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !text.trim()) {
      toast.error("Заповніть всі поля");
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim(), text: text.trim(), rating }),
      });
      const data = await res.json();
      if (res.ok) {
        toast.success(data.message || "Дякуємо за відгук!");
        setName("");
        setText("");
        setRating(5);
        setShowForm(false);
        onSuccess();
      } else {
        toast.error(data.error || "Помилка відправки");
      }
    } catch {
      toast.error("Помилка з'єднання");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      {!showForm ? (
        <button
          onClick={() => setShowForm(true)}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-black text-white font-medium text-sm rounded-xl hover:bg-gray-800 transition-all duration-300 hover:shadow-md hover:shadow-black/5"
        >
          <Star className="w-4 h-4" />
          Залишити відгук
        </button>
      ) : (
        <motion.form
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          onSubmit={handleSubmit}
          className="bg-white p-5 rounded-2xl shadow-[0_4px_20px_rgba(0,0,0,0.06)] border border-gray-100/80 max-w-lg"
        >
          <h3 className="font-semibold text-sm text-black mb-4">Залишити відгук</h3>

          {/* Star rating */}
          <div className="flex items-center gap-1 mb-3">
            <span className="text-xs text-gray-500 mr-2">Оцінка:</span>
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                onClick={() => setRating(star)}
                onMouseEnter={() => setHoverRating(star)}
                onMouseLeave={() => setHoverRating(0)}
                className="focus:outline-none transition-transform duration-150 hover:scale-110"
              >
                <Star
                  className={`w-5 h-5 transition-colors duration-150 ${
                    star <= (hoverRating || rating)
                      ? "fill-black text-black"
                      : "fill-gray-200 text-gray-200"
                  }`}
                />
              </button>
            ))}
          </div>

          {/* Name */}
          <input
            type="text"
            placeholder="Ваше ім'я"
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={100}
            required
            className="w-full px-3.5 py-2.5 text-sm border border-gray-200 rounded-xl mb-3 focus:ring-2 focus:ring-black/5 focus:border-gray-300 transition-all bg-gray-50/50 focus:bg-white"
          />

          {/* Text */}
          <textarea
            placeholder="Напишіть ваш відгук..."
            value={text}
            onChange={(e) => setText(e.target.value)}
            maxLength={1000}
            required
            rows={3}
            className="w-full px-3.5 py-2.5 text-sm border border-gray-200 rounded-xl mb-3 focus:ring-2 focus:ring-black/5 focus:border-gray-300 resize-none transition-all bg-gray-50/50 focus:bg-white"
          />

          <div className="flex items-center gap-2">
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2.5 bg-black text-white text-sm font-medium rounded-xl hover:bg-gray-800 transition-all duration-300 disabled:opacity-50"
            >
              {submitting ? "Відправка..." : "Відправити"}
            </button>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="px-4 py-2.5 text-sm text-gray-400 hover:text-black transition-colors duration-200"
            >
              Скасувати
            </button>
          </div>

          <p className="text-[11px] text-gray-400 mt-2.5">
            Відгук з&apos;явиться на сайті після перевірки модератором
          </p>
        </motion.form>
      )}
    </div>
  );
}

export default function HomePage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [totalProducts, setTotalProducts] = useState(0);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [siteSettings, setSiteSettings] = useState<Record<string, string> | null>(null);
  const catalogHeadingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    async function fetchCount() {
      try {
        const res = await fetch("/api/products");
        if (res.ok) {
          const data = await res.json();
          setTotalProducts(data.length);
        }
      } catch {
        // silent
      }
    }
    fetchCount();
  }, []);

  useEffect(() => {
    fetchReviews();
    fetchSettings();
  }, []);

  async function fetchSettings() {
    try {
      const res = await fetch("/api/settings");
      if (res.ok) {
        const data = await res.json();
        setSiteSettings(data);
      }
    } catch {
      // silent
    }
  }

  async function fetchReviews() {
    try {
      const res = await fetch("/api/reviews");
      if (res.ok) {
        const data = await res.json();
        setReviews(data);
      }
    } catch {
      // silent
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-black">
      <VisitTracker />
      <ScrollProgress />
      <PromoBanner />
      <Header onSearch={setSearchQuery} searchQuery={searchQuery} />
      <ScrollToTop />

      <main className="flex-1">
        {/* ===== CATALOG FIRST ===== */}
        <section id="catalog" className="pt-6 pb-14 relative">
          {/* Subtle gradient mesh background for catalog */}
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <div className="absolute -top-32 -right-32 w-96 h-96 bg-blue-50/50 dark:bg-blue-900/5 rounded-full blur-3xl" />
            <div className="absolute -bottom-32 -left-32 w-80 h-80 bg-violet-50/30 dark:bg-violet-900/5 rounded-full blur-3xl" />
          </div>
          <div className="px-4 sm:px-6 lg:px-10 relative z-10">
            <div className="flex items-end justify-between mb-6">
              <div>
                <motion.h1
                  ref={catalogHeadingRef}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5 }}
                  className="text-2xl md:text-3xl font-bold text-black dark:text-white tracking-[-0.02em]"
                >
                  Каталог MacBook
                </motion.h1>
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.5, delay: 0.1 }}
                  className="text-gray-400 mt-1 text-sm"
                >
                  Вживана техніка преміум класу з гарантією
                </motion.p>
              </div>
              <a
                href="tel:+380777007715"
                className="hidden sm:inline-flex items-center gap-2 px-5 py-2.5 bg-black text-white font-medium text-sm rounded-xl hover:bg-gray-800 transition-all duration-300 shrink-0 hover:shadow-md hover:shadow-black/5"
              >
                <Phone className="w-4 h-4" />
                Зателефонувати
              </a>
            </div>
            <ProductGrid searchQuery={searchQuery} />
          </div>
        </section>

        {/* ===== TRUST BAR (static, clean) ===== */}
        <section className="border-y border-gray-100 dark:border-gray-800 bg-[#fafafa] dark:bg-gray-950">
          <div className="px-4 sm:px-6 lg:px-10 py-4">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {[
                { icon: Shield, text: "Гарантія 14 днів" },
                { icon: CheckCircle2, text: "Перевірена техніка" },
                { icon: Truck, text: "Доставка по Україні" },
                { icon: Headphones, text: "Онлайн підтримка" },
              ].map((item) => (
                <div key={item.text} className="flex items-center gap-2.5 justify-center py-1.5">
                  <div className="w-8 h-8 rounded-lg bg-emerald-50 dark:bg-emerald-900/20 flex items-center justify-center shrink-0">
                    <item.icon className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  </div>
                  <span className="text-xs font-medium text-gray-600 dark:text-gray-400">{item.text}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ===== INFO BANNER ===== */}
        <section className="bg-black text-white grain-overlay relative overflow-hidden">
          {/* Animated gradient mesh background */}
          <div className="absolute inset-0 z-0">
            <div className="absolute -top-20 -left-20 w-72 h-72 bg-emerald-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDuration: '8s' }} />
            <div className="absolute -bottom-20 -right-20 w-96 h-96 bg-violet-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDuration: '12s' }} />
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-sky-500/5 rounded-full blur-3xl animate-pulse" style={{ animationDuration: '10s' }} />
          </div>
          {/* Floating particles */}
          <FloatingParticles />
          <div className="px-4 sm:px-6 lg:px-10 py-12 md:py-16">
            <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-8">
              <div className="max-w-xl">
                <h2 className="text-2xl md:text-3xl font-bold tracking-[-0.02em] leading-tight">
                  Якісні MacBook та ноутбуки за найкращими цінами
                </h2>
                <p className="text-gray-400 mt-3 leading-relaxed text-sm">
                  Кожен пристрій перевірений та готовий до роботи. Доставка по всій Україні Новою Поштою та Укрпоштою. Гарантія повернення 14 днів.
                </p>
                <div className="mt-6 flex flex-wrap gap-3">
                  <a
                    href="#catalog"
                    className="inline-flex items-center justify-center px-6 py-2.5 bg-white text-black font-semibold text-sm rounded-xl hover:bg-gray-100 transition-all duration-300 hover:shadow-lg hover:shadow-white/10 group"
                  >
                    Переглянути каталог
                    <ArrowRight className="w-4 h-4 ml-1 group-hover:translate-x-0.5 transition-transform duration-200" />
                  </a>
                  <a
                    href="tel:+380777007715"
                    className="sm:hidden inline-flex items-center justify-center px-6 py-2.5 bg-white/10 text-white font-semibold text-sm rounded-xl hover:bg-white/20 transition-all duration-300"
                  >
                    <Phone className="w-4 h-4 mr-1.5" />
                    Зателефонувати
                  </a>
                </div>
              </div>
              <div className="flex gap-12 md:gap-16 shrink-0">
                <div className="text-center">
                  <p className="text-3xl md:text-4xl font-bold tracking-tight">
                    <AnimatedCounter target={totalProducts || 6} suffix="+" />
                  </p>
                  <p className="text-xs text-gray-500 mt-1.5 tracking-wide uppercase">Товарів</p>
                </div>
                <div className="text-center">
                  <p className="text-3xl md:text-4xl font-bold tracking-tight">
                    <AnimatedCounter target={150} suffix="+" />
                  </p>
                  <p className="text-xs text-gray-500 mt-1.5 tracking-wide uppercase">Клієнтів</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ===== HOW IT WORKS ===== */}
        <section id="process" className="py-14 bg-white scroll-mt-16">
          <div className="px-4 sm:px-6 lg:px-10">
            <motion.div
              className="text-center mb-10"
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
            >
              <p className="text-xs font-medium text-gray-400 uppercase tracking-widest mb-2">Процес</p>
              <h2 className="text-xl md:text-2xl font-bold text-black tracking-[-0.02em]">Як це працює</h2>
              <p className="text-gray-400 mt-2 text-sm">4 прості кроки до вашого MacBook</p>
            </motion.div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-3xl mx-auto">
              {howItWorks.map((step, i) => (
                <motion.div
                  key={step.step}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: i * 0.1 }}
                  className="text-center relative"
                >
                  {/* Connector line (not on last item) */}
                  {i < howItWorks.length - 1 && (
                    <div className="hidden md:block absolute top-6 left-[60%] w-[80%] h-px bg-gradient-to-r from-gray-200 to-gray-100" />
                  )}
                  <div className="relative z-10 w-12 h-12 rounded-2xl bg-black text-white flex items-center justify-center mx-auto mb-3 text-sm font-bold">
                    {step.step}
                  </div>
                  <h3 className="font-semibold text-sm text-black mb-1 tracking-[-0.01em]">{step.title}</h3>
                  <p className="text-xs text-gray-400 leading-relaxed">{step.description}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* ===== ADVANTAGES ===== */}
        <section id="advantages" className="py-14 bg-[#fafafa] dark:bg-gray-950 scroll-mt-16">
          <div className="px-4 sm:px-6 lg:px-10">
            <motion.div
              className="text-center mb-10"
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
            >
              <p className="text-xs font-medium text-gray-400 uppercase tracking-widest mb-2">Переваги</p>
              <h2 className="text-xl md:text-2xl font-bold text-black tracking-[-0.02em]">Чому обирають MirTech</h2>
            </motion.div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {features.map((feature, i) => (
                <FeatureCard key={feature.title} feature={feature} index={i} />
              ))}
            </div>
          </div>
        </section>

        {/* ===== CTA + CONTACTS ===== */}
        <section id="contacts" className="py-14 bg-white dark:bg-black scroll-mt-16">
          <div className="px-4 sm:px-6 lg:px-10">
            <motion.div
              className="text-center mb-10"
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
            >
              <p className="text-xs font-medium text-gray-400 uppercase tracking-widest mb-2">Контакти</p>
              <h2 className="text-xl md:text-2xl font-bold text-black tracking-[-0.02em]">Не знайшли що шукали?</h2>
              <p className="text-gray-400 mt-2 max-w-md mx-auto text-sm">
                Зв&apos;яжіться з нами і ми допоможемо підібрати ідеальний пристрій під ваші потреби та бюджет
              </p>
            </motion.div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 max-w-3xl mx-auto">
              <motion.a
                href="tel:+380777007715"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="flex items-center gap-3 p-4 bg-[#fafafa] rounded-2xl hover:bg-gray-100 transition-all duration-300 group border border-gray-100/60 hover:border-gray-200/60 hover:shadow-sm"
              >
                <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0 group-hover:bg-emerald-500 group-hover:text-white transition-colors duration-300">
                  <Phone className="w-5 h-5" />
                </div>
                <div>
                  <p className="font-semibold text-sm text-black">Телефон</p>
                  <p className="text-xs text-gray-400">+380 77 700 77 15</p>
                </div>
              </motion.a>
              <motion.a
                href="https://t.me/mirtechh"
                target="_blank"
                rel="noopener noreferrer"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.1 }}
                className="flex items-center gap-3 p-4 bg-[#fafafa] rounded-2xl hover:bg-gray-100 transition-all duration-300 group border border-gray-100/60 hover:border-gray-200/60 hover:shadow-sm"
              >
                <div className="w-10 h-10 rounded-xl bg-sky-50 text-sky-500 flex items-center justify-center shrink-0 group-hover:bg-sky-500 group-hover:text-white transition-colors duration-300">
                  <Send className="w-5 h-5" />
                </div>
                <div>
                  <p className="font-semibold text-sm text-black">Telegram</p>
                  <p className="text-xs text-gray-400">@mirtechh</p>
                </div>
              </motion.a>
              <motion.a
                href="https://instagram.com/mirtechh"
                target="_blank"
                rel="noopener noreferrer"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.2 }}
                className="flex items-center gap-3 p-4 bg-[#fafafa] rounded-2xl hover:bg-gray-100 transition-all duration-300 group border border-gray-100/60 hover:border-gray-200/60 hover:shadow-sm"
              >
                <div className="w-10 h-10 rounded-xl bg-pink-50 text-pink-500 flex items-center justify-center shrink-0 group-hover:bg-pink-500 group-hover:text-white transition-colors duration-300">
                  <Instagram className="w-5 h-5" />
                </div>
                <div>
                  <p className="font-semibold text-sm text-black">Instagram</p>
                  <p className="text-xs text-gray-400">@mirtechh</p>
                </div>
              </motion.a>
              <motion.a
                href="mailto:support.mirtech@gmail.com"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.3 }}
                className="flex items-center gap-3 p-4 bg-[#fafafa] rounded-2xl hover:bg-gray-100 transition-all duration-300 group border border-gray-100/60 hover:border-gray-200/60 hover:shadow-sm"
              >
                <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0 group-hover:bg-amber-500 group-hover:text-white transition-colors duration-300">
                  <Mail className="w-5 h-5" />
                </div>
                <div>
                  <p className="font-semibold text-sm text-black">Пошта</p>
                  <p className="text-xs text-gray-400 break-all">support.mirtech@gmail.com</p>
                </div>
              </motion.a>
            </div>
          </div>
        </section>

        {/* ===== REVIEWS ===== */}
        <section id="reviews" className="py-14 bg-[#fafafa] dark:bg-gray-950">
          <div className="px-4 sm:px-6 lg:px-10">
            <motion.div
              className="text-center mb-10"
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
            >
              <p className="text-xs font-medium text-gray-400 uppercase tracking-widest mb-2">Відгуки</p>
              <h2 className="text-xl md:text-2xl font-bold text-black tracking-[-0.02em]">Що кажуть наші клієнти</h2>
            </motion.div>

            {reviews.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-10">
                {reviews.slice(0, 6).map((r, i) => (
                  <motion.div
                    key={r.id}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.5, delay: i * 0.1 }}
                    className="bg-white dark:bg-gray-900 p-5 rounded-2xl shadow-[0_1px_3px_rgba(0,0,0,0.04)] hover:shadow-[0_8px_30px_rgba(0,0,0,0.06)] transition-all duration-500 border border-gray-100/60 dark:border-gray-800/60"
                  >
                    <div className="flex gap-0.5 mb-3">
                      {Array.from({ length: r.rating }).map((_, j) => (
                        <Star key={j} className="w-3.5 h-3.5 fill-black dark:fill-white text-black dark:text-white" />
                      ))}
                      {Array.from({ length: 5 - r.rating }).map((_, j) => (
                        <Star key={`e${j}`} className="w-3.5 h-3.5 fill-gray-200 text-gray-200" />
                      ))}
                    </div>
                    <p className="text-sm text-gray-600 leading-relaxed mb-4">
                      &ldquo;{r.text}&rdquo;
                    </p>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-full bg-black text-white flex items-center justify-center text-xs font-bold">
                          {r.name.charAt(0).toUpperCase()}
                        </div>
                        <p className="text-sm font-semibold text-black">{r.name}</p>
                      </div>
                      <p className="text-[11px] text-gray-300">
                        {new Date(r.createdAt).toLocaleDateString("uk-UA", {
                          day: "2-digit",
                          month: "2-digit",
                          year: "numeric",
                        })}
                      </p>
                    </div>
                  </motion.div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12 mb-10">
                <Star className="w-12 h-12 text-gray-200 mx-auto mb-3" />
                <p className="text-gray-400 text-sm">Відгуків ще немає — станьте першим!</p>
              </div>
            )}

            {/* Review form */}
            <div className="flex justify-center">
              <ReviewForm onSuccess={fetchReviews} />
            </div>
          </div>
        </section>

        {/* ===== RECENTLY VIEWED ===== */}
        <RecentlyViewed />
      </main>

      <Footer />
      <ChatWidget />
      <PigeonOverlay settings={siteSettings} />
    </div>
  );
}
