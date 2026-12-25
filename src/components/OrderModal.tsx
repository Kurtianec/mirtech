"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ShoppingCart, Loader2, Check, Phone, Send, Tag, X } from "lucide-react";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";

interface OrderModalProps {
  productName: string;
  productId?: string;
  productPrice?: number;
}

export default function OrderModal({ productName, productId, productPrice }: OrderModalProps) {
  const [open, setOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [contactMethod, setContactMethod] = useState<"phone" | "telegram">("phone");
  const [phoneError, setPhoneError] = useState("");
  const [promoInput, setPromoInput] = useState("");
  const [promoDiscount, setPromoDiscount] = useState(0);
  const [promoValidating, setPromoValidating] = useState(false);
  const [promoApplied, setPromoApplied] = useState(false);

  function validatePhone(phone: string): boolean {
    const cleaned = phone.replace(/\s/g, "");
    const phoneRegex = /^\+380\d{9}$/;
    return phoneRegex.test(cleaned);
  }

  async function handleApplyPromo() {
    if (!promoInput.trim()) return;
    setPromoValidating(true);
    try {
      const res = await fetch("/api/promocodes/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: promoInput.trim() }),
      });
      const data = await res.json();
      if (res.ok && data.valid) {
        setPromoDiscount(data.discountPercent);
        setPromoApplied(true);
        toast.success(`Промокод застосовано! Знижка ${data.discountPercent}%`);
      } else {
        toast.error(data.error || "Недійсний промокод");
      }
    } catch {
      toast.error("Помилка перевірки промокоду");
    } finally {
      setPromoValidating(false);
    }
  }

  function removePromo() {
    setPromoInput("");
    setPromoDiscount(0);
    setPromoApplied(false);
  }

  const discountedPrice =
    productPrice && promoDiscount > 0
      ? Math.round(productPrice * (1 - promoDiscount / 100))
      : productPrice;

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setPhoneError("");

    const formData = new FormData(e.currentTarget);
    const name = formData.get("name") as string;
    const phone = formData.get("phone") as string;
    const telegram = formData.get("telegram") as string;
    const message = formData.get("message") as string;

    if (!validatePhone(phone)) {
      setPhoneError("Введіть номер у форматі +380XXXXXXXXX");
      return;
    }

    if (contactMethod === "telegram" && !telegram?.trim()) {
      toast.error("Вкажіть Telegram username");
      return;
    }

    setSubmitting(true);

    try {
      // Use promo code if applied
      if (promoApplied && promoInput.trim()) {
        await fetch("/api/promocodes/validate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ code: promoInput.trim(), use: true }),
        });
      }

      const orderMessage = [
        message || "",
        promoApplied ? `\n🎁 Промокод: ${promoInput.trim()} (-${promoDiscount}%)` : "",
        promoApplied && productPrice ? `\n💰 Ціна зі знижкою: ${discountedPrice?.toLocaleString("uk-UA")} ₴` : "",
      ].filter(Boolean).join("\n");

      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productName,
          productId: productId || null,
          productPrice: productPrice || 0,
          customerName: name,
          phone,
          contactMethod,
          telegram: telegram || null,
          message: orderMessage.trim() || null,
        }),
      });

      if (res.ok) {
        setSubmitted(true);
        toast.success("Заявку надіслано! Ми зв'яжемося з вами найближчим часом.");
        setTimeout(() => {
          setOpen(false);
          setSubmitted(false);
          removePromo();
        }, 2500);
      } else {
        const data = await res.json();
        toast.error(data.error || "Помилка надсилання заявки");
      }
    } catch {
      toast.error("Помилка з'єднання. Спробуйте пізніше.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={(v) => { setOpen(v); if (!v) removePromo(); }}>
      <DialogTrigger asChild>
        <Button className="w-full bg-black dark:bg-white dark:text-black text-white hover:bg-gray-800 dark:hover:bg-gray-200 text-base font-semibold py-6 rounded-xl">
          <ShoppingCart className="w-5 h-5 mr-2" />
          Замовити
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Замовити товар</DialogTitle>
        </DialogHeader>

        <AnimatePresence mode="wait">
          {submitted ? (
            <motion.div
              key="success"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ type: "spring", stiffness: 200, damping: 20 }}
              className="flex flex-col items-center py-8 gap-3"
            >
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.1, type: "spring", stiffness: 300 }}
                className="w-14 h-14 rounded-full bg-black dark:bg-white flex items-center justify-center"
              >
                <Check className="w-7 h-7 text-white dark:text-black" />
              </motion.div>
              <motion.p
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="font-semibold text-lg text-black dark:text-white"
              >
                Заявку надіслано!
              </motion.p>
              <motion.p
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="text-sm text-gray-500 text-center"
              >
                Ми зв&apos;яжемося з вами найближчим часом
              </motion.p>
            </motion.div>
          ) : (
            <motion.form
              key="form"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onSubmit={handleSubmit}
              className="space-y-4"
            >
              <div>
                <Label className="text-sm text-gray-600">Товар</Label>
                <Input value={productName} disabled className="bg-gray-50 dark:bg-gray-800 mt-1 rounded-xl" />
              </div>

              {/* Price with promo */}
              {productPrice && (
                <div>
                  {promoApplied ? (
                    <div className="flex items-center gap-3 mt-1">
                      <span className="text-lg font-bold text-black dark:text-white">
                        {discountedPrice?.toLocaleString("uk-UA")} ₴
                      </span>
                      <span className="text-sm text-gray-400 line-through">
                        {productPrice.toLocaleString("uk-UA")} ₴
                      </span>
                      <span className="text-xs font-medium text-emerald-600 bg-emerald-50 dark:bg-emerald-900/30 px-2 py-0.5 rounded-md">
                        -{promoDiscount}%
                      </span>
                    </div>
                  ) : (
                    <p className="text-lg font-bold text-black dark:text-white mt-1">
                      {productPrice.toLocaleString("uk-UA")} ₴
                    </p>
                  )}
                </div>
              )}

              {/* Promo Code Input */}
              <div>
                <Label className="text-sm text-gray-600 flex items-center gap-1.5">
                  <Tag className="w-3.5 h-3.5" />
                  Промокод
                </Label>
                {promoApplied ? (
                  <motion.div
                    initial={{ opacity: 0, y: -5 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex items-center gap-2 mt-1"
                  >
                    <div className="flex-1 flex items-center gap-2 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 rounded-xl px-3 py-2">
                      <Tag className="w-4 h-4 text-emerald-600" />
                      <span className="text-sm font-mono font-medium text-emerald-700 dark:text-emerald-400">
                        {promoInput.toUpperCase()}
                      </span>
                      <span className="text-xs text-emerald-600">-{promoDiscount}%</span>
                    </div>
                    <button
                      type="button"
                      onClick={removePromo}
                      className="p-2 text-gray-400 hover:text-red-500 transition-colors"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </motion.div>
                ) : (
                  <div className="flex gap-2 mt-1">
                    <Input
                      value={promoInput}
                      onChange={(e) => setPromoInput(e.target.value.toUpperCase())}
                      placeholder="Введіть промокод"
                      className="rounded-xl font-mono"
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          handleApplyPromo();
                        }
                      }}
                    />
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={handleApplyPromo}
                      disabled={!promoInput.trim() || promoValidating}
                      className="px-4 rounded-xl border-gray-200 dark:border-gray-700"
                    >
                      {promoValidating ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        "Застосувати"
                      )}
                    </Button>
                  </div>
                )}
              </div>

              <div>
                <Label htmlFor="name" className="text-sm">
                  Ваше ім&apos;я *
                </Label>
                <Input
                  id="name"
                  name="name"
                  required
                  placeholder="Іван Петренко"
                  className="mt-1 rounded-xl"
                />
              </div>
              <div>
                <Label htmlFor="phone" className="text-sm">
                  Телефон *
                </Label>
                <Input
                  id="phone"
                  name="phone"
                  required
                  placeholder="+380 XX XXX XX XX"
                  className={`mt-1 rounded-xl ${phoneError ? "border-red-500 focus-visible:ring-red-500" : ""}`}
                />
                {phoneError && (
                  <p className="text-xs text-red-500 mt-1">{phoneError}</p>
                )}
              </div>

              {/* Contact Method */}
              <div>
                <Label className="text-sm">Спосіб зв&apos;язку</Label>
                <div className="flex gap-2 mt-1">
                  <button
                    type="button"
                    onClick={() => setContactMethod("phone")}
                    className={`flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-xl transition-all ${
                      contactMethod === "phone"
                        ? "bg-black dark:bg-white dark:text-black text-white"
                        : "bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700"
                    }`}
                  >
                    <Phone className="w-3.5 h-3.5" />
                    Телефон
                  </button>
                  <button
                    type="button"
                    onClick={() => setContactMethod("telegram")}
                    className={`flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-xl transition-all ${
                      contactMethod === "telegram"
                        ? "bg-black dark:bg-white dark:text-black text-white"
                        : "bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700"
                    }`}
                  >
                    <Send className="w-3.5 h-3.5" />
                    Telegram
                  </button>
                </div>
              </div>

              {contactMethod === "telegram" && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                >
                  <Label htmlFor="telegram" className="text-sm">
                    Telegram username *
                  </Label>
                  <Input
                    id="telegram"
                    name="telegram"
                    placeholder="@username"
                    className="mt-1 rounded-xl"
                  />
                </motion.div>
              )}

              <div>
                <Label htmlFor="message" className="text-sm">
                  Повідомлення
                </Label>
                <Textarea
                  id="message"
                  name="message"
                  placeholder="Додаткові питання або побажання..."
                  className="mt-1 rounded-xl"
                  rows={3}
                />
              </div>
              <Button
                type="submit"
                className="w-full bg-black dark:bg-white dark:text-black text-white hover:bg-gray-800 dark:hover:bg-gray-200 rounded-xl"
                disabled={submitting}
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Надсилання...
                  </>
                ) : (
                  "Надіслати заявку"
                )}
              </Button>
            </motion.form>
          )}
        </AnimatePresence>
      </DialogContent>
    </Dialog>
  );
}
