import Link from "next/link";
import { Phone, MapPin, Mail, Clock } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-black text-white mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Brand */}
          <div>
            <h3 className="text-lg font-bold mb-3">MirTech</h3>
            <p className="text-gray-400 text-sm leading-relaxed">
              Магазин вживаної техніки преміум класу. Пропонуємо якісні MacBook
              та ноутбуки за доступними цінами з гарантією.
            </p>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-lg font-bold mb-3">Контакти</h3>
            <div className="space-y-3 text-sm">
              <a
                href="tel:+380501234567"
                className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors"
              >
                <Phone className="w-4 h-4 shrink-0" />
                +380 50 123 45 67
              </a>
              <div className="flex items-center gap-2 text-gray-400">
                <MapPin className="w-4 h-4 shrink-0" />
                Україна, Київ
              </div>
              <a
                href="mailto:info@mirtech.ua"
                className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors"
              >
                <Mail className="w-4 h-4 shrink-0" />
                info@mirtech.ua
              </a>
              <div className="flex items-center gap-2 text-gray-400">
                <Clock className="w-4 h-4 shrink-0" />
                Пн-Сб: 10:00 - 19:00
              </div>
            </div>
          </div>

          {/* Links */}
          <div>
            <h3 className="text-lg font-bold mb-3">Навігація</h3>
            <div className="space-y-2 text-sm">
              <Link
                href="/"
                className="block text-gray-400 hover:text-white transition-colors"
              >
                Головна
              </Link>
              <Link
                href="/#catalog"
                className="block text-gray-400 hover:text-white transition-colors"
              >
                Каталог
              </Link>
              <Link
                href="/admin"
                className="block text-gray-400 hover:text-white transition-colors"
              >
                Адмін-панель
              </Link>
            </div>
          </div>
        </div>

        <div className="border-t border-gray-800 mt-8 pt-6 text-center text-sm text-gray-500">
          © {new Date().getFullYear()} MirTech. Всі права захищені.
        </div>
      </div>
    </footer>
  );
}
