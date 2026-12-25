"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import AdminSidebar from "@/components/AdminSidebar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import {
  Settings,
  Globe,
  Phone,
  Bird,
  Shield,
  Loader2,
  Save,
  Instagram,
  Send,
  MapPin,
  Clock,
  Key,
  Percent,
  Cake,
} from "lucide-react";
import { toast } from "sonner";

interface SiteSettings {
  siteName: string;
  siteDescription: string;
  contactPhone: string;
  contactEmail: string;
  telegramUrl: string;
  instagramUrl: string;
  address: string;
  workingHours: string;
  pigeonEnabled: string;
  pigeonProbability: string;
  pigeonPromoCode: string;
  birthdayDate: string;
}

const defaultSettings: SiteSettings = {
  siteName: "",
  siteDescription: "",
  contactPhone: "",
  contactEmail: "",
  telegramUrl: "",
  instagramUrl: "",
  address: "",
  workingHours: "",
  pigeonEnabled: "true",
  pigeonProbability: "25",
  pigeonPromoCode: "",
  birthdayDate: "",
};

export default function AdminSettingsPage() {
  const router = useRouter();
  const [settings, setSettings] = useState<SiteSettings>(defaultSettings);
  const [adminPassword, setAdminPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Auth check
  useEffect(() => {
    async function checkAuth() {
      try {
        const res = await fetch("/api/admin/verify");
        const data = await res.json();
        if (!data.authenticated) {
          router.push("/admin");
        }
      } catch {
        router.push("/admin");
      }
    }
    checkAuth();
  }, [router]);

  // Fetch settings
  useEffect(() => {
    async function fetchSettings() {
      try {
        const res = await fetch("/api/settings");
        if (res.ok) {
          const data = await res.json();
          setSettings({
            siteName: data.siteName || "",
            siteDescription: data.siteDescription || "",
            contactPhone: data.contactPhone || "",
            contactEmail: data.contactEmail || "",
            telegramUrl: data.telegramUrl || "",
            instagramUrl: data.instagramUrl || "",
            address: data.address || "",
            workingHours: data.workingHours || "",
            pigeonEnabled: data.pigeonEnabled ?? "true",
            pigeonProbability: data.pigeonProbability ?? "25",
            pigeonPromoCode: data.pigeonPromoCode || "",
            birthdayDate: data.birthdayDate || "",
          });
        }
      } catch {
        toast.error("Не вдалося завантажити налаштування");
      } finally {
        setLoading(false);
      }
    }
    fetchSettings();
  }, []);

  function updateField<K extends keyof SiteSettings>(key: K, value: SiteSettings[K]) {
    setSettings((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSave() {
    // Validate passwords if either is filled
    if (adminPassword || confirmPassword) {
      if (adminPassword !== confirmPassword) {
        toast.error("Паролі не збігаються");
        return;
      }
      if (adminPassword.length < 4) {
        toast.error("Пароль має містити мінімум 4 символи");
        return;
      }
    }

    setSaving(true);
    try {
      const body: Record<string, string> = {
        siteName: settings.siteName,
        siteDescription: settings.siteDescription,
        contactPhone: settings.contactPhone,
        contactEmail: settings.contactEmail,
        telegramUrl: settings.telegramUrl,
        instagramUrl: settings.instagramUrl,
        address: settings.address,
        workingHours: settings.workingHours,
        pigeonEnabled: settings.pigeonEnabled,
        pigeonProbability: settings.pigeonProbability,
        pigeonPromoCode: settings.pigeonPromoCode,
        birthdayDate: settings.birthdayDate,
      };

      if (adminPassword) {
        body.adminPassword = adminPassword;
      }

      const res = await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      if (res.ok) {
        toast.success("Налаштування збережено");
        setAdminPassword("");
        setConfirmPassword("");
        // Refresh settings from server
        const data = await res.json();
        setSettings({
          siteName: data.siteName || "",
          siteDescription: data.siteDescription || "",
          contactPhone: data.contactPhone || "",
          contactEmail: data.contactEmail || "",
          telegramUrl: data.telegramUrl || "",
          instagramUrl: data.instagramUrl || "",
          address: data.address || "",
          workingHours: data.workingHours || "",
          pigeonEnabled: data.pigeonEnabled ?? "true",
          pigeonProbability: data.pigeonProbability ?? "25",
          pigeonPromoCode: data.pigeonPromoCode || "",
          birthdayDate: data.birthdayDate || "",
        });
      } else if (res.status === 401) {
        toast.error("Сесія закінчилась. Увійдіть знову.");
        router.push("/admin");
      } else {
        let errorMsg = "Помилка збереження налаштувань";
        try {
          const data = await res.json();
          errorMsg = data.error || errorMsg;
        } catch {}
        toast.error(errorMsg);
      }
    } catch {
      toast.error("Помилка з'єднання з сервером. Перевірте інтернет.");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <Loader2 className="w-8 h-8 animate-spin text-gray-400" />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex bg-gray-50">
      <AdminSidebar />

      <div className="flex-1 p-6 lg:p-8 md:pt-6 pt-20">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-black">Налаштування</h1>
            <p className="text-sm text-gray-500 mt-1">
              Керування загальними налаштуваннями сайту
            </p>
          </div>
          <Button
            onClick={handleSave}
            disabled={saving}
            className="bg-black text-white hover:bg-gray-800 rounded-lg text-sm"
          >
            {saving ? (
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            ) : (
              <Save className="w-4 h-4 mr-2" />
            )}
            Зберегти налаштування
          </Button>
        </div>

        <div className="space-y-6 max-w-3xl">
          {/* Section: Основне */}
          <Card className="border-gray-100 shadow-sm">
            <CardHeader className="pb-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-gray-100 flex items-center justify-center">
                  <Globe className="w-4 h-4 text-gray-600" />
                </div>
                <div>
                  <CardTitle className="text-base font-semibold text-black">
                    Основне
                  </CardTitle>
                  <CardDescription className="text-xs text-gray-400">
                    Загальна інформація про сайт
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="siteName" className="text-sm font-medium text-gray-700">
                  Назва сайту
                </Label>
                <Input
                  id="siteName"
                  value={settings.siteName}
                  onChange={(e) => updateField("siteName", e.target.value)}
                  placeholder="MirTech"
                  className="rounded-lg border-gray-200"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="siteDescription" className="text-sm font-medium text-gray-700">
                  Опис сайту
                </Label>
                <Textarea
                  id="siteDescription"
                  value={settings.siteDescription}
                  onChange={(e) => updateField("siteDescription", e.target.value)}
                  placeholder="Магазин вживаної техніки преміум класу"
                  rows={3}
                  className="rounded-lg border-gray-200 resize-none"
                />
              </div>
            </CardContent>
          </Card>

          {/* Section: Контакти */}
          <Card className="border-gray-100 shadow-sm">
            <CardHeader className="pb-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-gray-100 flex items-center justify-center">
                  <Phone className="w-4 h-4 text-gray-600" />
                </div>
                <div>
                  <CardTitle className="text-base font-semibold text-black">
                    Контакти
                  </CardTitle>
                  <CardDescription className="text-xs text-gray-400">
                    Контактна інформація для клієнтів
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="contactPhone" className="text-sm font-medium text-gray-700">
                    <span className="flex items-center gap-1.5">
                      <Phone className="w-3.5 h-3.5 text-gray-400" />
                      Телефон
                    </span>
                  </Label>
                  <Input
                    id="contactPhone"
                    value={settings.contactPhone}
                    onChange={(e) => updateField("contactPhone", e.target.value)}
                    placeholder="+380XXXXXXXXX"
                    className="rounded-lg border-gray-200"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="contactEmail" className="text-sm font-medium text-gray-700">
                    <span className="flex items-center gap-1.5">
                      <Send className="w-3.5 h-3.5 text-gray-400" />
                      Email
                    </span>
                  </Label>
                  <Input
                    id="contactEmail"
                    type="email"
                    value={settings.contactEmail}
                    onChange={(e) => updateField("contactEmail", e.target.value)}
                    placeholder="email@example.com"
                    className="rounded-lg border-gray-200"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="telegramUrl" className="text-sm font-medium text-gray-700">
                    <span className="flex items-center gap-1.5">
                      <Send className="w-3.5 h-3.5 text-gray-400" />
                      Telegram
                    </span>
                  </Label>
                  <Input
                    id="telegramUrl"
                    value={settings.telegramUrl}
                    onChange={(e) => updateField("telegramUrl", e.target.value)}
                    placeholder="https://t.me/..."
                    className="rounded-lg border-gray-200"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="instagramUrl" className="text-sm font-medium text-gray-700">
                    <span className="flex items-center gap-1.5">
                      <Instagram className="w-3.5 h-3.5 text-gray-400" />
                      Instagram
                    </span>
                  </Label>
                  <Input
                    id="instagramUrl"
                    value={settings.instagramUrl}
                    onChange={(e) => updateField("instagramUrl", e.target.value)}
                    placeholder="https://instagram.com/..."
                    className="rounded-lg border-gray-200"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="address" className="text-sm font-medium text-gray-700">
                    <span className="flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-gray-400" />
                      Адреса
                    </span>
                  </Label>
                  <Input
                    id="address"
                    value={settings.address}
                    onChange={(e) => updateField("address", e.target.value)}
                    placeholder="Україна, Київ"
                    className="rounded-lg border-gray-200"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="workingHours" className="text-sm font-medium text-gray-700">
                    <span className="flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-gray-400" />
                      Години роботи
                    </span>
                  </Label>
                  <Input
                    id="workingHours"
                    value={settings.workingHours}
                    onChange={(e) => updateField("workingHours", e.target.value)}
                    placeholder="Пн-Сб: 10:00 - 19:00"
                    className="rounded-lg border-gray-200"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Section: Голуб-промокод */}
          <Card className="border-gray-100 shadow-sm">
            <CardHeader className="pb-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-gray-100 flex items-center justify-center">
                  <Bird className="w-4 h-4 text-gray-600" />
                </div>
                <div>
                  <CardTitle className="text-base font-semibold text-black">
                    Голуб-промокод
                  </CardTitle>
                  <CardDescription className="text-xs text-gray-400">
                    Налаштування промокоду з голубом
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between py-1">
                <div>
                  <Label htmlFor="pigeonEnabled" className="text-sm font-medium text-gray-700">
                    Увімкнути голуба
                  </Label>
                  <p className="text-xs text-gray-400 mt-0.5">
                    Показувати анімацію голуба на сайті
                  </p>
                </div>
                <Switch
                  id="pigeonEnabled"
                  checked={settings.pigeonEnabled === "true"}
                  onCheckedChange={(checked) =>
                    updateField("pigeonEnabled", checked ? "true" : "false")
                  }
                  className="data-[state=checked]:bg-black"
                />
              </div>
              <div className="space-y-3">
                <Label className="text-sm font-medium text-gray-700">
                  <span className="flex items-center gap-1.5">
                    <Percent className="w-3.5 h-3.5 text-gray-400" />
                    Імовірність появи голуба
                  </span>
                </Label>
                <div className="flex items-center gap-4">
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={settings.pigeonProbability}
                    onChange={(e) => updateField("pigeonProbability", e.target.value)}
                    className="flex-1 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-black"
                  />
                  <div className="w-14 text-center">
                    <span className="text-sm font-semibold text-black">
                      {settings.pigeonProbability}%
                    </span>
                  </div>
                </div>
                <p className="text-xs text-gray-400">
                  Ймовірність того, що голуб з&apos;явиться для відвідувача (0% — ніколи, 100% — завжди)
                </p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="pigeonPromoCode" className="text-sm font-medium text-gray-700">
                  Промокод для голуба
                </Label>
                <Input
                  id="pigeonPromoCode"
                  value={settings.pigeonPromoCode}
                  onChange={(e) => updateField("pigeonPromoCode", e.target.value)}
                  placeholder="MIRTECH10"
                  className="rounded-lg border-gray-200"
                />
                <p className="text-xs text-gray-400">
                  Залиште порожнім для автоматичної генерації
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Section: День народження */}
          <Card className="border-gray-100 shadow-sm">
            <CardHeader className="pb-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-gray-100 flex items-center justify-center">
                  <Cake className="w-4 h-4 text-gray-600" />
                </div>
                <div>
                  <CardTitle className="text-base font-semibold text-black">
                    День народження
                  </CardTitle>
                  <CardDescription className="text-xs text-gray-400">
                    Встановіть дату для показу святкового оверлею
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="birthdayDate" className="text-sm font-medium text-gray-700">
                  <span className="flex items-center gap-1.5">
                    <Cake className="w-3.5 h-3.5 text-gray-400" />
                    Дата дня народження
                  </span>
                </Label>
                <Input
                  id="birthdayDate"
                  value={settings.birthdayDate}
                  onChange={(e) => updateField("birthdayDate", e.target.value)}
                  placeholder="05-11"
                  className="rounded-lg border-gray-200"
                  maxLength={5}
                />
                <p className="text-xs text-gray-400">
                  Формат: ММ-ДД (наприклад, 05-11 для 11 травня). У цей день відвідувачі побачать святковий оверлей з конфетті та промокодом.
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Section: Безпека */}
          <Card className="border-gray-100 shadow-sm">
            <CardHeader className="pb-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-gray-100 flex items-center justify-center">
                  <Shield className="w-4 h-4 text-gray-600" />
                </div>
                <div>
                  <CardTitle className="text-base font-semibold text-black">
                    Безпека
                  </CardTitle>
                  <CardDescription className="text-xs text-gray-400">
                    Зміна паролю адміністратора
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="adminPassword" className="text-sm font-medium text-gray-700">
                    <span className="flex items-center gap-1.5">
                      <Key className="w-3.5 h-3.5 text-gray-400" />
                      Новий пароль адміна
                    </span>
                  </Label>
                  <Input
                    id="adminPassword"
                    type="password"
                    value={adminPassword}
                    onChange={(e) => setAdminPassword(e.target.value)}
                    placeholder="Введіть новий пароль"
                    className="rounded-lg border-gray-200"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="confirmPassword" className="text-sm font-medium text-gray-700">
                    <span className="flex items-center gap-1.5">
                      <Key className="w-3.5 h-3.5 text-gray-400" />
                      Підтвердження паролю
                    </span>
                  </Label>
                  <Input
                    id="confirmPassword"
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Підтвердіть пароль"
                    className="rounded-lg border-gray-200"
                  />
                </div>
              </div>
              {adminPassword && confirmPassword && adminPassword !== confirmPassword && (
                <p className="text-xs text-red-500">
                  Паролі не збігаються
                </p>
              )}
              <p className="text-xs text-gray-400">
                Залиште порожнім, щоб не змінювати пароль
              </p>
            </CardContent>
          </Card>

          {/* Bottom Save Button */}
          <div className="flex justify-end pb-8">
            <Button
              onClick={handleSave}
              disabled={saving}
              className="bg-black text-white hover:bg-gray-800 rounded-lg text-sm min-w-[180px]"
            >
              {saving ? (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                <Save className="w-4 h-4 mr-2" />
              )}
              Зберегти налаштування
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
