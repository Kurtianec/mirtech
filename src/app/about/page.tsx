"use client";

import Header from "@/components/Header";
import Footer from "@/components/Footer";
import VisitTracker from "@/components/VisitTracker";
import ScrollToTop from "@/components/ScrollToTop";
import { Shield, Truck, RefreshCw, Award, Check, Phone, Mail, MapPin, Clock } from "lucide-react";
import { motion } from "framer-motion";

const qualitySteps = [
  {
    step: "01",
    title: "Прийом товару",
    description: "Ретельний огляд зовнішнього стану та комплектації",
  },
  {
    step: "02",
    title: "Діагностика",
    description: "Повна перевірка всіх компонентів та функцій пристрою",
  },
  {
    step: "03",
    title: "Тестування",
    description: "Стрес-тест процесора, пам'яті, батареї та периферії",
  },
  {
    step: "04",
    title: "Очищення",
    description: "Професійне чищення та заміна термопасти за потреби",
  },
  {
    step: "05",
    title: "Готовність",
    description: "Пристрій готовий до продажу з гарантією якості",
  },
];

const reasons = [
  {
    icon: Shield,
    title: "Економія до 50%",
    description: "Вживана техніка значно дешевша за нову, при цьому працює так само надійно",
  },
  {
    icon: Award,
    title: "Перевірена якість",
    description: "Кожен пристрій проходить повну діагностику та тестування перед продажем",
  },
  {
    icon: RefreshCw,
    title: "Гарантія повернення",
    description: "14 днів на повернення, якщо пристрій вам не підійшов",
  },
  {
    icon: Truck,
    title: "Екологічність",
    description: "Покупка вживаної техніки — це відповідальне ставлення до довкілля",
  },
];

export default function AboutPage() {
  // JSON-LD for about page
  const aboutJsonLd = {
    "@context": "https://schema.org",
    "@type": "AboutPage",
    name: "Про MirTech",
    description: "MirTech — магазин вживаної техніки преміум класу в Україні",
    mainEntity: {
      "@type": "Organization",
      name: "MirTech",
    },
  };
  return (
    <div className="min-h-screen flex flex-col bg-white">
      <VisitTracker />
      <Header />
      <ScrollToTop />

      <main className="flex-1">
        {/* JSON-LD */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(aboutJsonLd),
          }}
        />

        {/* Hero */}
        <section className="bg-black text-white py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="max-w-2xl"
            >
              <h1 className="text-4xl md:text-5xl font-bold tracking-tight">
                Про MirTech
              </h1>
              <p className="mt-6 text-lg text-gray-400 leading-relaxed">
                MirTech — магазин вживаної техніки преміум класу в Україні. Ми спеціалізуємося
                на продажі якісних MacBook та ноутбуків за доступними цінами з гарантією.
              </p>
            </motion.div>
          </div>
        </section>

        {/* Why Buy Used */}
        <section className="py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-center mb-12"
            >
              <h2 className="text-2xl md:text-3xl font-bold text-black">
                Чому варто купувати вживану техніку?
              </h2>
              <p className="text-gray-500 mt-2">
                Розумний вибір за розумні гроші
              </p>
            </motion.div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {reasons.map((reason, i) => (
                <motion.div
                  key={reason.title}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                  className="text-center p-6 rounded-xl bg-gray-50"
                >
                  <div className="w-12 h-12 rounded-full bg-black text-white flex items-center justify-center mx-auto mb-4">
                    <reason.icon className="w-5 h-5" />
                  </div>
                  <h3 className="font-semibold text-sm text-black mb-2">{reason.title}</h3>
                  <p className="text-xs text-gray-500 leading-relaxed">{reason.description}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Quality Check Process */}
        <section className="py-16 bg-gray-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-center mb-12"
            >
              <h2 className="text-2xl md:text-3xl font-bold text-black">
                Наш процес перевірки
              </h2>
              <p className="text-gray-500 mt-2">
                5 етапів ретельної перевірки кожного пристрою
              </p>
            </motion.div>
            <div className="space-y-4 max-w-2xl mx-auto">
              {qualitySteps.map((step, i) => (
                <motion.div
                  key={step.step}
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                  className="flex items-start gap-4 p-5 bg-white rounded-xl shadow-sm"
                >
                  <div className="shrink-0 w-10 h-10 rounded-full bg-black text-white flex items-center justify-center text-sm font-bold">
                    {step.step}
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold text-sm text-black">{step.title}</h3>
                    <p className="text-xs text-gray-500 mt-1">{step.description}</p>
                  </div>
                  <Check className="w-5 h-5 text-black shrink-0 mt-0.5" />
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Delivery Info */}
        <section className="py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-center mb-12"
            >
              <h2 className="text-2xl md:text-3xl font-bold text-black">
                Доставка
              </h2>
              <p className="text-gray-500 mt-2">
                Швидка та надійна доставка по всій Україні
              </p>
            </motion.div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-3xl mx-auto">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="p-6 bg-gray-50 rounded-xl"
              >
                <h3 className="font-semibold text-black mb-3">Нова Пошта</h3>
                <ul className="space-y-2 text-sm text-gray-600">
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-black shrink-0" />
                    Доставка 1-2 дні
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-black shrink-0" />
                    Відділення та поштомати
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-black shrink-0" />
                    Кур&apos;єрська доставка
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-black shrink-0" />
                    Оплата при отриманні
                  </li>
                </ul>
              </motion.div>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.1 }}
                className="p-6 bg-gray-50 rounded-xl"
              >
                <h3 className="font-semibold text-black mb-3">Укрпошта</h3>
                <ul className="space-y-2 text-sm text-gray-600">
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-black shrink-0" />
                    Доставка 3-5 днів
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-black shrink-0" />
                    Відділення по всій Україні
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-black shrink-0" />
                    Доступна вартість
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-black shrink-0" />
                    Повне страхування
                  </li>
                </ul>
              </motion.div>
            </div>
          </div>
        </section>

        {/* Contact */}
        <section className="py-16 bg-gray-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-center mb-12"
            >
              <h2 className="text-2xl md:text-3xl font-bold text-black">
                Контакти
              </h2>
              <p className="text-gray-500 mt-2">
                Зв&apos;яжіться з нами зручним для вас способом
              </p>
            </motion.div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 max-w-4xl mx-auto">
              <motion.a
                href="tel:+380777007715"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="flex flex-col items-center p-6 bg-white rounded-xl shadow-sm hover:shadow-md transition-shadow"
              >
                <Phone className="w-6 h-6 text-black mb-3" />
                <span className="text-sm font-semibold text-black">Телефон</span>
                <span className="text-xs text-gray-500 mt-1">+380 77 700 77 15</span>
              </motion.a>
              <motion.a
                href="mailto:support.mirtech@gmail.com"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.1 }}
                className="flex flex-col items-center p-6 bg-white rounded-xl shadow-sm hover:shadow-md transition-shadow"
              >
                <Mail className="w-6 h-6 text-black mb-3" />
                <span className="text-sm font-semibold text-black">Email</span>
                <span className="text-xs text-gray-500 mt-1">support.mirtech@gmail.com</span>
              </motion.a>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.2 }}
                className="flex flex-col items-center p-6 bg-white rounded-xl shadow-sm"
              >
                <MapPin className="w-6 h-6 text-black mb-3" />
                <span className="text-sm font-semibold text-black">Адреса</span>
                <span className="text-xs text-gray-500 mt-1">Україна, Київ</span>
              </motion.div>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.3 }}
                className="flex flex-col items-center p-6 bg-white rounded-xl shadow-sm"
              >
                <Clock className="w-6 h-6 text-black mb-3" />
                <span className="text-sm font-semibold text-black">Графік</span>
                <span className="text-xs text-gray-500 mt-1">Пн-Сб: 10:00 - 19:00</span>
              </motion.div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
