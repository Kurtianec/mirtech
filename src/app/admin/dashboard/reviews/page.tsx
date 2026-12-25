"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import AdminSidebar from "@/components/AdminSidebar";
import { Button } from "@/components/ui/button";
import { Star, Trash2, Check, X, Loader2, MessageSquare, Clock, CheckCircle2, XCircle } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { toast } from "sonner";

interface Review {
  id: string;
  name: string;
  text: string;
  rating: number;
  approved: boolean;
  createdAt: string;
}

export default function AdminReviewsPage() {
  const router = useRouter();
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [filter, setFilter] = useState<"all" | "pending" | "approved">("all");

  useEffect(() => {
    async function checkAuth() {
      const res = await fetch("/api/admin/verify");
      const data = await res.json();
      if (!data.authenticated) {
        router.push("/admin");
      }
    }
    checkAuth();
  }, [router]);

  useEffect(() => {
    fetchReviews();
  }, []);

  async function fetchReviews() {
    try {
      const res = await fetch("/api/reviews?admin=all");
      if (res.ok) {
        const data = await res.json();
        setReviews(data);
      }
    } catch {
      // silent
    } finally {
      setLoading(false);
    }
  }

  async function toggleApprove(id: string, currentApproved: boolean) {
    try {
      const res = await fetch(`/api/reviews/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ approved: !currentApproved }),
      });
      if (res.ok) {
        toast.success(currentApproved ? "Відгук приховано" : "Відгук опубліковано");
        fetchReviews();
      } else {
        toast.error("Помилка оновлення");
      }
    } catch {
      toast.error("Помилка з'єднання");
    }
  }

  async function handleDelete() {
    if (!deleteId) return;
    try {
      const res = await fetch(`/api/reviews/${deleteId}`, { method: "DELETE" });
      if (res.ok) {
        toast.success("Відгук видалено");
        fetchReviews();
      } else {
        toast.error("Помилка видалення");
      }
    } catch {
      toast.error("Помилка з'єднання");
    } finally {
      setDeleteId(null);
    }
  }

  const filteredReviews = reviews.filter((r) => {
    if (filter === "pending") return !r.approved;
    if (filter === "approved") return r.approved;
    return true;
  });

  const pendingCount = reviews.filter((r) => !r.approved).length;
  const approvedCount = reviews.filter((r) => r.approved).length;

  return (
    <div className="min-h-screen flex bg-gray-50">
      <AdminSidebar />

      <div className="flex-1 p-6 lg:p-8 md:pt-6 pt-20">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-black">Відгуки</h1>
            <p className="text-sm text-gray-500 mt-1">
              Модерація відгуків клієнтів
            </p>
          </div>
          {pendingCount > 0 && (
            <span className="text-sm font-medium text-amber-600 bg-amber-50 px-3 py-1 rounded-lg">
              {pendingCount} на модерації
            </span>
          )}
        </div>

        {/* Filter tabs */}
        <div className="flex items-center gap-2 mb-6 bg-white rounded-lg p-1 border border-gray-200 w-fit">
          <button
            onClick={() => setFilter("all")}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
              filter === "all"
                ? "bg-black text-white"
                : "text-gray-600 hover:bg-gray-50"
            }`}
          >
            Всі ({reviews.length})
          </button>
          <button
            onClick={() => setFilter("pending")}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
              filter === "pending"
                ? "bg-amber-500 text-white"
                : "text-gray-600 hover:bg-gray-50"
            }`}
          >
            На модерації ({pendingCount})
          </button>
          <button
            onClick={() => setFilter("approved")}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
              filter === "approved"
                ? "bg-emerald-500 text-white"
                : "text-gray-600 hover:bg-gray-50"
            }`}
          >
            Опубліковані ({approvedCount})
          </button>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-gray-400" />
          </div>
        ) : filteredReviews.length === 0 ? (
          <div className="text-center py-20">
            <MessageSquare className="w-16 h-16 text-gray-200 mx-auto mb-4" />
            <p className="text-gray-500 text-lg">
              {filter === "pending" ? "Немає відгуків на модерації" : "Відгуків ще немає"}
            </p>
            <p className="text-gray-400 text-sm mt-1">
              Коли клієнти залишать відгуки, вони з&apos;являться тут
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredReviews.map((review) => (
              <div
                key={review.id}
                className={`bg-white rounded-xl border p-5 transition-colors ${
                  review.approved
                    ? "border-gray-100"
                    : "border-amber-200 bg-amber-50/30"
                }`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    {/* Header */}
                    <div className="flex items-center gap-3 mb-2">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                        review.approved ? "bg-emerald-100 text-emerald-600" : "bg-amber-100 text-amber-600"
                      }`}>
                        {review.approved ? <CheckCircle2 className="w-4 h-4" /> : <Clock className="w-4 h-4" />}
                      </div>
                      <div>
                        <p className="font-semibold text-sm text-black">{review.name}</p>
                        <p className="text-[11px] text-gray-400">
                          {new Date(review.createdAt).toLocaleDateString("uk-UA", {
                            day: "2-digit",
                            month: "2-digit",
                            year: "numeric",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </p>
                      </div>
                      <div className="flex gap-0.5 ml-2">
                        {Array.from({ length: review.rating }).map((_, j) => (
                          <Star key={j} className="w-3 h-3 fill-black text-black" />
                        ))}
                        {Array.from({ length: 5 - review.rating }).map((_, j) => (
                          <Star key={`e${j}`} className="w-3 h-3 fill-gray-200 text-gray-200" />
                        ))}
                      </div>
                    </div>

                    {/* Text */}
                    <p className="text-sm text-gray-600 leading-relaxed ml-11">
                      {review.text}
                    </p>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-1.5 shrink-0">
                    {!review.approved ? (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => toggleApprove(review.id, review.approved)}
                        className="text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50"
                        title="Опублікувати"
                      >
                        <Check className="w-4 h-4" />
                      </Button>
                    ) : (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => toggleApprove(review.id, review.approved)}
                        className="text-amber-600 hover:text-amber-700 hover:bg-amber-50"
                        title="Приховати"
                      >
                        <X className="w-4 h-4" />
                      </Button>
                    )}
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setDeleteId(review.id)}
                      className="text-gray-400 hover:text-red-600 hover:bg-red-50"
                      title="Видалити"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>

                {/* Status label */}
                {!review.approved && (
                  <div className="ml-11 mt-2">
                    <span className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-amber-600 bg-amber-100 px-2 py-0.5 rounded">
                      <Clock className="w-2.5 h-2.5" />
                      Очікує модерації
                    </span>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Delete Confirmation */}
      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Видалити відгук?</AlertDialogTitle>
            <AlertDialogDescription>
              Цей відгук буде назавжди видалений і не зможе бути відновлений.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Скасувати</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-red-600 text-white hover:bg-red-700"
            >
              Видалити
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
