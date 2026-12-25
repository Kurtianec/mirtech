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
import { ShoppingCart, Loader2, Check } from "lucide-react";
import { toast } from "sonner";

interface OrderModalProps {
  productName: string;
}

export default function OrderModal({ productName }: OrderModalProps) {
  const [open, setOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitting(true);

    // Simulate form submission
    await new Promise((resolve) => setTimeout(resolve, 1000));

    setSubmitting(false);
    setSubmitted(true);
    toast.success("Заявку надіслано! Ми зв'яжемося з вами найближчим часом.");

    setTimeout(() => {
      setOpen(false);
      setSubmitted(false);
    }, 2000);
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="w-full bg-black text-white hover:bg-gray-800 text-base font-semibold py-6">
          <ShoppingCart className="w-5 h-5 mr-2" />
          Замовити
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Замовити товар</DialogTitle>
        </DialogHeader>

        {submitted ? (
          <div className="flex flex-col items-center py-8 gap-3">
            <div className="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center">
              <Check className="w-6 h-6 text-green-600" />
            </div>
            <p className="font-medium text-black">Заявку надіслано!</p>
            <p className="text-sm text-gray-500">
              Ми зв&apos;яжемося з вами найближчим часом
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label className="text-sm text-gray-600">Товар</Label>
              <Input value={productName} disabled className="bg-gray-50 mt-1" />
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
                className="mt-1"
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
                className="mt-1"
              />
            </div>
            <div>
              <Label htmlFor="message" className="text-sm">
                Повідомлення
              </Label>
              <Textarea
                id="message"
                name="message"
                placeholder="Додаткові питання або побажання..."
                className="mt-1"
                rows={3}
              />
            </div>
            <Button
              type="submit"
              className="w-full bg-black text-white hover:bg-gray-800"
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
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
