"use client";

import Header from "@/components/Header";
import Footer from "@/components/Footer";
import VisitTracker from "@/components/VisitTracker";
import ScrollToTop from "@/components/ScrollToTop";
import { Shield, RefreshCw, Clock, CheckCircle2, AlertTriangle, Package, Truck, CreditCard, ArrowRight } from "lucide-react";
import { motion } from "framer-motion";
import Link from "next/link";
import { Button } from "@/components/ui/button";

const guaranteePoints = [
  {
    icon: Shield,
    title: "Гарантія якості",
    description: "Кожен пристрій перед продажем проходить повну діагностику: перевірка батареї, екрану, клавіатури, портів, камери, динаміків та всіх основних функцій. Ми гарантуємо, що кожен MacBook або ноутбук повністю працездатний і відповідає опису на сайті. Наші техніки використовують професійне обладнання для тестування, що дозволяє виявити навіть приховані дефекти.",
  },
  {
    icon: RefreshCw,
    title: "Повернення 14 днів",
    description: "Ми надаємо 14 днів на повернення товару з моменту отримання замовлення. Якщо пристрій вам не підійшов або ви виявили будь-які недоліки, не зазначені в описі, ви можете повернути його і отримати повне відшкодування. Товар має бути в оригінальній комплектації та без механічних пошкоджень, які не були наявні при отриманні.",
  },
  {
    icon: Clock,
    title: "Швидка обробка",
    description: "Заявки на повернення розглядаються протягом 24 годин з моменту звернення. Повернення коштів здійснюється протягом 3-5 робочих днів на картку, з якої було здійснено оплату. Ми розуміємо, наскільки важливий ваш час, тому намагаємося зробити процес повернення максимально швидким та безперебійним.",
  },
];

const returnSteps = [
  {
    step: "1",
    title: "Зв'яжіться з нами",
    description: "Напишіть нам в Telegram, зателефонуйте або залиште заявку на сайті з вказівкою причини повернення",
  },
  {
    step: "2",
    title: "Підготуйте товар",
    description: "Упакуйте пристрій в оригінальну упаковку або еквівалентний захисний пакет з усіма комплектуючими",
  },
  {
    step: "3",
    title: "Відправте товар",
    description: "Відправте товар Новою Поштою або Укрпоштою за нашою адресою, витрати на доставку компенсуємо",
  },
  {
    step: "4",
    title: "Отримайте кошти",
    description: "Після перевірки товару (1-2 дні) повертаємо кошти на вашу картку протягом 3-5 робочих днів",
  },
];

export default function GuaranteePage() {
  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-black">
      <VisitTracker />
      <Header />
      <ScrollToTop />

      <main className="flex-1">
        {/* Hero */}
        <section className="bg-black dark:bg-gray-950 text-white grain-overlay">
          <div className="px-4 sm:px-6 lg:px-10 py-16 md:py-24">
            <div className="relative z-10 max-w-3xl mx-auto text-center">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
              >
                <div className="w-14 h-14 rounded-2xl bg-white/10 flex items-center justify-center mx-auto mb-6">
                  <Shield className="w-7 h-7" />
                </div>
                <h1 className="text-3xl md:text-4xl font-bold tracking-[-0.02em] leading-tight">
                  Гарантія та повернення
                </h1>
                <p className="text-gray-400 mt-4 text-base leading-relaxed max-w-xl mx-auto">
                  Ми впевнені в якості нашої техніки і надаємо прозорі умови гарантії та повернення для вашого спокою
                </p>
              </motion.div>
            </div>
          </div>
        </section>

        {/* Guarantee Points */}
        <section className="py-16 bg-white dark:bg-black">
          <div className="px-4 sm:px-6 lg:px-10">
            <div className="max-w-4xl mx-auto space-y-8">
              {guaranteePoints.map((point, i) => (
                <motion.div
                  key={point.title}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: i * 0.1 }}
                  className="flex gap-5 p-6 rounded-2xl bg-[#fafafa] dark:bg-gray-900 border border-gray-100 dark:border-gray-800"
                >
                  <div className="w-12 h-12 rounded-2xl bg-black dark:bg-white text-white dark:text-black flex items-center justify-center shrink-0">
                    <point.icon className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-black dark:text-white mb-2">{point.title}</h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400 leading-relaxed">{point.description}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Return Steps */}
        <section className="py-16 bg-[#fafafa] dark:bg-gray-950">
          <div className="px-4 sm:px-6 lg:px-10">
            <div className="max-w-4xl mx-auto">
              <motion.div
                className="text-center mb-12"
                initial={{ opacity: 0, y: 15 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5 }}
              >
                <p className="text-xs font-medium text-gray-400 uppercase tracking-widest mb-2">Повернення</p>
                <h2 className="text-2xl font-bold text-black dark:text-white tracking-[-0.02em]">
                  Як повернути товар
                </h2>
                <p className="text-gray-400 dark:text-gray-500 mt-2 text-sm">
                  Простий та зрозумілий процес повернення за 4 кроки
                </p>
              </motion.div>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                {returnSteps.map((step, i) => (
                  <motion.div
                    key={step.step}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.5, delay: i * 0.1 }}
                    className="text-center"
                  >
                    <div className="w-12 h-12 rounded-2xl bg-black dark:bg-white text-white dark:text-black flex items-center justify-center mx-auto mb-3 text-sm font-bold">
                      {step.step}
                    </div>
                    <h3 className="font-semibold text-sm text-black dark:text-white mb-1">{step.title}</h3>
                    <p className="text-xs text-gray-400 dark:text-gray-500 leading-relaxed">{step.description}</p>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Important Notes */}
        <section className="py-16 bg-white dark:bg-black">
          <div className="px-4 sm:px-6 lg:px-10">
            <div className="max-w-4xl mx-auto">
              <motion.div
                initial={{ opacity: 0, y: 15 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5 }}
                className="p-6 rounded-2xl border border-amber-200 dark:border-amber-900/50 bg-amber-50/50 dark:bg-amber-950/20"
              >
                <div className="flex items-start gap-3">
                  <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                  <div>
                    <h3 className="font-semibold text-black dark:text-white text-sm mb-3">Важливі умови</h3>
                    <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
                      <li className="flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                        Товар підлягає поверненню протягом 14 днів з моменту отримання замовлення
                      </li>
                      <li className="flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                        Пристрій не повинен мати механічних пошкоджень, яких не було при отриманні
                      </li>
                      <li className="flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                        Повернення здійснюється в оригінальній упаковці з усіма комплектуючими
                      </li>
                      <li className="flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                        Витрати на зворотну доставку ми беремо на себе
                      </li>
                      <li className="flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                        Повернення коштів здійснюється на картку протягом 3-5 робочих днів
                      </li>
                    </ul>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </section>

        {/* Delivery Info */}
        <section className="py-16 bg-[#fafafa] dark:bg-gray-950">
          <div className="px-4 sm:px-6 lg:px-10">
            <div className="max-w-4xl mx-auto">
              <motion.div
                className="text-center mb-12"
                initial={{ opacity: 0, y: 15 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5 }}
              >
                <p className="text-xs font-medium text-gray-400 uppercase tracking-widest mb-2">Доставка</p>
                <h2 className="text-2xl font-bold text-black dark:text-white tracking-[-0.02em]">
                  Способи доставки та оплати
                </h2>
              </motion.div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5 }}
                  className="p-6 rounded-2xl bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800"
                >
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 rounded-xl bg-sky-50 dark:bg-sky-900/30 text-sky-600 dark:text-sky-400 flex items-center justify-center">
                      <Truck className="w-5 h-5" />
                    </div>
                    <h3 className="font-semibold text-black dark:text-white">Доставка</h3>
                  </div>
                  <ul className="space-y-3 text-sm text-gray-500 dark:text-gray-400">
                    <li className="flex items-center gap-2">
                      <Package className="w-4 h-4 text-gray-400" />
                      Нова Пошта — 1-2 дні по Україні
                    </li>
                    <li className="flex items-center gap-2">
                      <Package className="w-4 h-4 text-gray-400" />
                      Укрпошта — 2-5 днів по Україні
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                      Повне страхування вантажу
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                      Обережна упаковка в захисний пакет
                    </li>
                  </ul>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: 0.1 }}
                  className="p-6 rounded-2xl bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800"
                >
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                      <CreditCard className="w-5 h-5" />
                    </div>
                    <h3 className="font-semibold text-black dark:text-white">Оплата</h3>
                  </div>
                  <ul className="space-y-3 text-sm text-gray-500 dark:text-gray-400">
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                      Готівка при отриманні (Нова Пошта)
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                      Банківська картка при отриманні
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                      Переказ на картку (передплата)
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                      Безпечна угода через сервіс
                    </li>
                  </ul>
                </motion.div>
              </div>
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="py-16 bg-white dark:bg-black">
          <div className="px-4 sm:px-6 lg:px-10">
            <motion.div
              className="text-center"
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
            >
              <h2 className="text-2xl font-bold text-black dark:text-white tracking-[-0.02em] mb-3">
                Залишились питання?
              </h2>
              <p className="text-gray-400 dark:text-gray-500 text-sm mb-6 max-w-md mx-auto">
                Зв&apos;яжіться з нами і ми з радістю відповімо на всі ваші запитання про гарантію та повернення
              </p>
              <div className="flex items-center justify-center gap-3">
                <Link href="/">
                  <Button className="bg-black dark:bg-white dark:text-black text-white hover:bg-gray-800 dark:hover:bg-gray-200 px-6 h-11">
                    Переглянути каталог
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </Link>
                <a href="https://t.me/mirtechh" target="_blank" rel="noopener noreferrer">
                  <Button variant="outline" className="px-6 h-11 border-gray-200 dark:border-gray-700">
                    Написати в Telegram
                  </Button>
                </a>
              </div>
            </motion.div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
