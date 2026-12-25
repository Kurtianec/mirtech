"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import AdminSidebar from "@/components/AdminSidebar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { MessageCircle, Send, Loader2, User, Trash2, Clock, Zap } from "lucide-react";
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

interface ChatMessage {
  id: string;
  sender: string;
  text: string;
  read: boolean;
  createdAt: string;
}

interface ChatSession {
  id: string;
  visitorName: string;
  visitorId: string;
  status: string;
  createdAt: string;
  updatedAt: string;
  messages: ChatMessage[];
  _count: {
    messages: number;
  };
}

export default function AdminChatPage() {
  const router = useRouter();
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [selectedSession, setSelectedSession] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [showQuickReplies, setShowQuickReplies] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const pollRef = useRef<NodeJS.Timeout | null>(null);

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
    fetchSessions();
    pollRef.current = setInterval(fetchSessions, 5000);
    return () => {
      if (pollRef.current) clearInterval(pollRef.current);
    };
  }, []);

  useEffect(() => {
    if (selectedSession) {
      fetchMessages();
      const interval = setInterval(fetchMessages, 3000);
      return () => clearInterval(interval);
    }
  }, [selectedSession]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  async function fetchSessions() {
    try {
      const res = await fetch("/api/chat/session");
      if (res.ok) {
        const data = await res.json();
        setSessions(data);
      }
    } catch {
      // silent
    } finally {
      setLoading(false);
    }
  }

  async function fetchMessages() {
    if (!selectedSession) return;
    try {
      const res = await fetch(`/api/chat/messages?sessionId=${selectedSession}`);
      if (res.ok) {
        const data = await res.json();
        setMessages(data);
      }
    } catch {
      // silent
    }
  }

  const doSend = useCallback(async (messageText: string) => {
    if (!messageText.trim() || !selectedSession || sending) return;

    setSending(true);
    try {
      const res = await fetch("/api/chat/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId: selectedSession,
          sender: "admin",
          text: messageText.trim(),
        }),
      });
      if (res.ok) {
        const msg = await res.json();
        setMessages((prev) => [...prev, msg]);
        setText("");
        fetchSessions();
      } else {
        const errData = await res.json().catch(() => null);
        console.error("Send error:", res.status, errData);
        toast.error("Помилка відправки повідомлення");
      }
    } catch (err) {
      console.error("Send catch:", err);
      toast.error("Помилка з'єднання");
    } finally {
      setSending(false);
    }
  }, [selectedSession, sending]);

  async function sendMessage(e: React.FormEvent) {
    e.preventDefault();
    await doSend(text);
  }

  async function handleDeleteSession() {
    if (!deleteId) return;
    try {
      const res = await fetch(`/api/chat/session/${deleteId}`, { method: "DELETE" });
      if (res.ok) {
        toast.success("Чат видалено");
        if (selectedSession === deleteId) {
          setSelectedSession(null);
          setMessages([]);
        }
        fetchSessions();
      } else {
        toast.error("Помилка видалення");
      }
    } catch {
      toast.error("Помилка з'єднання");
    } finally {
      setDeleteId(null);
    }
  }

  const selectedSessionData = sessions.find((s) => s.id === selectedSession);
  const totalUnread = sessions.reduce(
    (sum, s) => sum + (s._count?.messages || 0),
    0
  );

  const quickReplies = [
    { label: "Привіт", text: "Привіт! Чим можу допомогти?" },
    { label: "В наявності", text: "Так, цей товар в наявності. Оформити замовлення?" },
    { label: "Доставка", text: "Доставка Новою Поштою зазвичай 1-2 дні." },
    { label: "Гарантія", text: "Гарантія повернення 14 днів з моменту отримання." },
    { label: "Вартість доставки", text: "Вартість доставки залежить від вашого міста, зазвичай 50-150 грн." },
    { label: "Перевірю", text: "Дякуємо за звернення! Зараз перевірю наявність." },
  ];

  return (
    <div className="h-screen flex bg-gray-50 overflow-hidden">
      <AdminSidebar />

      <div className="flex-1 flex flex-col min-w-0 md:pt-0 pt-14">
        {/* Page Header */}
        <div className="px-6 lg:px-8 py-4 border-b border-gray-100 bg-white shrink-0">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-black">Онлайн чат</h1>
              <p className="text-sm text-gray-500 mt-1">
                Спілкування з відвідувачами сайту
              </p>
            </div>
            {totalUnread > 0 && (
              <span className="text-sm font-medium text-emerald-600 bg-emerald-50 px-3 py-1 rounded-lg">
                {totalUnread} нових повідомлень
              </span>
            )}
          </div>
        </div>

        {/* Chat Body */}
        <div className="flex-1 flex min-h-0 overflow-hidden">
          {loading ? (
            <div className="flex-1 flex items-center justify-center">
              <Loader2 className="w-8 h-8 animate-spin text-gray-400" />
            </div>
          ) : sessions.length === 0 ? (
            <div className="flex-1 flex items-center justify-center">
              <div className="text-center">
                <MessageCircle className="w-16 h-16 text-gray-200 mx-auto mb-4" />
                <p className="text-gray-500 text-lg">Повідомлень ще немає</p>
                <p className="text-gray-400 text-sm mt-1">
                  Коли відвідувачі напишуть у чат, їхні повідомлення з&apos;являться тут
                </p>
              </div>
            </div>
          ) : (
            <>
              {/* Desktop Sessions List */}
              <div className="w-72 border-r border-gray-200 bg-white overflow-y-auto shrink-0 hidden md:flex md:flex-col">
                <div className="p-3 space-y-1">
                  {sessions.map((session) => {
                    const lastMsg = session.messages?.[0];
                    const isActive = selectedSession === session.id;
                    const unreadCount = session._count?.messages || 0;
                    return (
                      <button
                        key={session.id}
                        onClick={() => setSelectedSession(session.id)}
                        className={`w-full text-left p-3 rounded-lg transition-colors ${
                          isActive
                            ? "bg-black text-white"
                            : "hover:bg-gray-50"
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2 min-w-0">
                            <div
                              className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                                isActive ? "bg-white/20" : "bg-gray-100"
                              }`}
                            >
                              <User className={`w-4 h-4 ${isActive ? "text-white" : "text-gray-500"}`} />
                            </div>
                            <div className="min-w-0">
                              <p className={`text-sm font-medium truncate ${isActive ? "text-white" : "text-black"}`}>
                                {session.visitorName}
                              </p>
                              <p className={`text-xs truncate ${isActive ? "text-gray-300" : "text-gray-400"}`}>
                                {lastMsg
                                  ? lastMsg.text.substring(0, 40) + (lastMsg.text.length > 40 ? "..." : "")
                                  : "Нова сесія"}
                              </p>
                            </div>
                          </div>
                          <div className="flex flex-col items-end gap-1 shrink-0 ml-2">
                            <span className={`text-[10px] ${isActive ? "text-gray-300" : "text-gray-400"}`}>
                              {new Date(session.updatedAt).toLocaleTimeString("uk-UA", {
                                hour: "2-digit",
                                minute: "2-digit",
                              })}
                            </span>
                            {unreadCount > 0 && (
                              <span className="flex items-center justify-center min-w-[18px] h-[18px] text-[10px] font-bold bg-emerald-500 text-white rounded-full px-1">
                                {unreadCount}
                              </span>
                            )}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Mobile Sessions List */}
              <div className="md:hidden w-full overflow-y-auto">
                {selectedSession ? (
                  <div className="flex flex-col h-[calc(100vh-8rem)]">
                    {/* Mobile header */}
                    <div className="flex items-center gap-2 px-4 py-3 border-b border-gray-100 bg-white shrink-0">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-gray-500"
                        onClick={() => {
                          setSelectedSession(null);
                          setMessages([]);
                        }}
                      >
                        ← Назад
                      </Button>
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-full bg-gray-100 flex items-center justify-center">
                          <User className="w-3.5 h-3.5 text-gray-500" />
                        </div>
                        <span className="font-medium text-sm">
                          {selectedSessionData?.visitorName || "Гість"}
                        </span>
                      </div>
                    </div>

                    {/* Messages */}
                    <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-gray-50">
                      {messages.map((msg) => (
                        <div
                          key={msg.id}
                          className={`flex ${msg.sender === "admin" ? "justify-end" : "justify-start"}`}
                        >
                          <div
                            className={`max-w-[80%] px-3.5 py-2.5 text-sm leading-relaxed ${
                              msg.sender === "admin"
                                ? "bg-black text-white rounded-2xl rounded-br-md"
                                : "bg-white text-gray-800 rounded-2xl rounded-bl-md shadow-sm border border-gray-100"
                            }`}
                          >
                            {msg.text}
                            <p className="text-[10px] mt-1 text-gray-400">
                              {new Date(msg.createdAt).toLocaleTimeString("uk-UA", {
                                hour: "2-digit",
                                minute: "2-digit",
                              })}
                            </p>
                          </div>
                        </div>
                      ))}
                      <div ref={messagesEndRef} />
                    </div>

                    {/* Mobile Quick Replies */}
                    {showQuickReplies && (
                      <div className="px-3 py-2 border-t border-gray-100 bg-white shrink-0">
                        <div className="flex items-center gap-1.5 mb-1.5">
                          <Zap className="w-3 h-3 text-gray-400" />
                          <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider">Швидкі відповіді</span>
                          <button
                            onClick={() => setShowQuickReplies(false)}
                            className="text-[10px] text-gray-300 hover:text-gray-500 ml-auto"
                          >
                            Приховати
                          </button>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {quickReplies.map((reply) => (
                            <button
                              key={reply.label}
                              onClick={() => doSend(reply.text)}
                              disabled={sending}
                              className="px-2.5 py-1 text-[11px] font-medium rounded-full bg-gray-100 text-gray-600 hover:bg-black hover:text-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                              {reply.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {!showQuickReplies && (
                      <div className="px-3 py-1 border-t border-gray-50 bg-white shrink-0">
                        <button
                          onClick={() => setShowQuickReplies(true)}
                          className="text-[10px] text-gray-400 hover:text-gray-600 flex items-center gap-1"
                        >
                          <Zap className="w-3 h-3" /> Показати швидкі відповіді
                        </button>
                      </div>
                    )}

                    {/* Input */}
                    <form
                      onSubmit={sendMessage}
                      className="px-4 py-3 border-t border-gray-100 bg-white flex items-center gap-2 shrink-0"
                    >
                      <Input
                        placeholder="Відповісти..."
                        value={text}
                        onChange={(e) => setText(e.target.value)}
                        className="h-9 text-sm rounded-lg"
                        disabled={sending}
                      />
                      <Button
                        type="submit"
                        size="icon"
                        className="h-9 w-9 bg-black text-white hover:bg-gray-800 rounded-lg shrink-0"
                        disabled={!text.trim() || sending}
                      >
                        {sending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                      </Button>
                    </form>
                  </div>
                ) : (
                  <div className="p-3 space-y-1">
                    {sessions.map((session) => {
                      const lastMsg = session.messages?.[0];
                      const unreadCount = session._count?.messages || 0;
                      return (
                        <button
                          key={session.id}
                          onClick={() => setSelectedSession(session.id)}
                          className="w-full text-left p-3 rounded-lg hover:bg-gray-50 transition-colors"
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2 min-w-0">
                              <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center shrink-0">
                                <User className="w-4 h-4 text-gray-500" />
                              </div>
                              <div className="min-w-0">
                                <p className="text-sm font-medium text-black truncate">{session.visitorName}</p>
                                <p className="text-xs text-gray-400 truncate">
                                  {lastMsg ? lastMsg.text.substring(0, 30) + "..." : "Нова сесія"}
                                </p>
                              </div>
                            </div>
                            {unreadCount > 0 && (
                              <span className="flex items-center justify-center min-w-[18px] h-[18px] text-[10px] font-bold bg-emerald-500 text-white rounded-full px-1">
                                {unreadCount}
                              </span>
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Desktop Chat Area */}
              {selectedSession ? (
                <div className="hidden md:flex flex-col flex-1 min-w-0 h-full">
                  {/* Chat Header */}
                  <div className="flex items-center justify-between px-5 py-3 border-b border-gray-100 bg-white shrink-0">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-gray-100 flex items-center justify-center">
                        <User className="w-4 h-4 text-gray-500" />
                      </div>
                      <div>
                        <p className="font-semibold text-sm text-black">
                          {selectedSessionData?.visitorName || "Гість"}
                        </p>
                        <p className="text-[11px] text-gray-400 flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {new Date(selectedSessionData?.createdAt || "").toLocaleString("uk-UA", {
                            day: "2-digit",
                            month: "2-digit",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </p>
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-gray-400 hover:text-red-600"
                      onClick={() => setDeleteId(selectedSession)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>

                  {/* Messages Area */}
                  <div className="flex-1 overflow-y-auto p-5 space-y-3 bg-gray-50 min-h-0">
                    {messages.map((msg) => (
                      <div
                        key={msg.id}
                        className={`flex ${msg.sender === "admin" ? "justify-end" : "justify-start"}`}
                      >
                        <div
                          className={`max-w-[70%] px-4 py-2.5 text-sm leading-relaxed ${
                            msg.sender === "admin"
                              ? "bg-black text-white rounded-2xl rounded-br-md"
                              : "bg-white text-gray-800 rounded-2xl rounded-bl-md shadow-sm border border-gray-100"
                          }`}
                        >
                          {msg.text}
                          <p className="text-[10px] mt-1 text-gray-400">
                            {new Date(msg.createdAt).toLocaleTimeString("uk-UA", {
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </p>
                        </div>
                      </div>
                    ))}
                    <div ref={messagesEndRef} />
                  </div>

                  {/* Desktop Quick Replies */}
                  {showQuickReplies && (
                    <div className="px-4 py-2 border-t border-gray-100 bg-white shrink-0">
                      <div className="flex items-center gap-1.5 mb-1.5">
                        <Zap className="w-3 h-3 text-gray-400" />
                        <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider">Швидкі відповіді</span>
                        <button
                          onClick={() => setShowQuickReplies(false)}
                          className="text-[10px] text-gray-300 hover:text-gray-500 ml-auto"
                        >
                          Приховати
                        </button>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {quickReplies.map((reply) => (
                          <button
                            key={reply.label}
                            onClick={() => doSend(reply.text)}
                            disabled={sending}
                            className="px-3 py-1.5 text-xs font-medium rounded-full bg-gray-100 text-gray-600 hover:bg-black hover:text-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            {reply.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {!showQuickReplies && (
                    <div className="px-4 py-1 border-t border-gray-50 bg-white shrink-0">
                      <button
                        onClick={() => setShowQuickReplies(true)}
                        className="text-[10px] text-gray-400 hover:text-gray-600 flex items-center gap-1"
                      >
                        <Zap className="w-3 h-3" /> Показати швидкі відповіді
                      </button>
                    </div>
                  )}

                  {/* Input Area */}
                  <form
                    onSubmit={sendMessage}
                    className="px-5 py-3 border-t border-gray-100 bg-white flex items-center gap-2 shrink-0"
                  >
                    <Input
                      placeholder="Напишіть відповідь..."
                      value={text}
                      onChange={(e) => setText(e.target.value)}
                      className="h-10 text-sm rounded-lg"
                      disabled={sending}
                    />
                    <Button
                      type="submit"
                      className="h-10 bg-black text-white hover:bg-gray-800 rounded-lg px-5 shrink-0"
                      disabled={!text.trim() || sending}
                    >
                      {sending ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <>
                          <Send className="w-4 h-4 mr-1.5" />
                          Відправити
                        </>
                      )}
                    </Button>
                  </form>
                </div>
              ) : (
                <div className="hidden md:flex flex-1 items-center justify-center bg-gray-50">
                  <div className="text-center">
                    <MessageCircle className="w-16 h-16 text-gray-200 mx-auto mb-4" />
                    <p className="text-gray-500">Оберіть чат зліва</p>
                    <p className="text-gray-400 text-sm mt-1">
                      Або зачекайте, поки відвідувач напише
                    </p>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Delete Confirmation */}
      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Видалити чат?</AlertDialogTitle>
            <AlertDialogDescription>
              Всі повідомлення з цим відвідувачем будуть назавжди видалені.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Скасувати</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteSession}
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
