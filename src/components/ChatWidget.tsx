"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { MessageCircle, X, Send, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { motion, AnimatePresence } from "framer-motion";

interface Message {
  id: string;
  sender: string;
  text: string;
  createdAt: string;
}

function getOrCreateVisitorId(): string {
  if (typeof window === "undefined") return "";
  let id = localStorage.getItem("mirtech_visitor_id");
  if (!id) {
    id = "v_" + Date.now().toString(36) + Math.random().toString(36).substring(2, 10);
    localStorage.setItem("mirtech_visitor_id", id);
  }
  return id;
}

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const [nameInput, setNameInput] = useState("");
  const [nameSet, setNameSet] = useState(false);
  const [initialized, setInitialized] = useState(false);
  const [initLoading, setInitLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const sessionIdRef = useRef<string | null>(null);

  // Load saved name on mount (client only)
  useEffect(() => {
    const savedName = localStorage.getItem("mirtech_chat_name");
    if (savedName) {
      setNameInput(savedName);
      setNameSet(true);
    }
    setInitialized(true);
  }, []);

  // Keep ref in sync
  useEffect(() => {
    sessionIdRef.current = sessionId;
  }, [sessionId]);

  // Init session when chat opens
  useEffect(() => {
    if (open && initialized && !sessionId && !initLoading) {
      initSession();
    }
  }, [open, initialized, sessionId, initLoading]);

  // Poll messages when session is active
  useEffect(() => {
    if (open && sessionId) {
      pollMessages();
      pollRef.current = setInterval(pollMessages, 3000);
    }
    return () => {
      if (pollRef.current) {
        clearInterval(pollRef.current);
        pollRef.current = null;
      }
    };
  }, [open, sessionId]);

  // Auto-scroll on new messages
  useEffect(() => {
    setTimeout(() => {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, 100);
  }, [messages]);

  const initSession = useCallback(async () => {
    const visitorId = getOrCreateVisitorId();
    if (!visitorId) return;

    setInitLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/chat/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          visitorId,
          visitorName: nameInput || "Гість",
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setSessionId(data.id);
        sessionIdRef.current = data.id;
        setMessages(
          (data.messages || []).map((m: Message) => ({
            id: m.id,
            sender: m.sender,
            text: m.text,
            createdAt: m.createdAt,
          }))
        );
      } else {
        const errText = await res.text();
        console.error("Chat init error:", errText);
        setError("Не вдалося підключитися до чату");
      }
    } catch (err) {
      console.error("Chat init catch:", err);
      setError("Помилка з'єднання з сервером");
    } finally {
      setInitLoading(false);
    }
  }, [nameInput]);

  const pollMessages = useCallback(async () => {
    const sid = sessionIdRef.current;
    if (!sid) return;
    try {
      const res = await fetch(`/api/chat/messages?sessionId=${sid}`);
      if (res.ok) {
        const data = await res.json();
        setMessages(data);
      }
    } catch {
      // silent
    }
  }, []);

  async function sendMessage(e: React.FormEvent) {
    e.preventDefault();
    if (!text.trim() || !sessionId) return;

    if (!nameSet && nameInput.trim()) {
      localStorage.setItem("mirtech_chat_name", nameInput.trim());
      setNameSet(true);
    }

    const msgText = text.trim();
    setSending(true);
    try {
      const res = await fetch("/api/chat/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId,
          sender: "visitor",
          text: msgText,
        }),
      });
      if (res.ok) {
        const msg = await res.json();
        setMessages((prev) => [...prev, msg]);
        setText("");
      } else {
        console.error("Send message error:", await res.text());
      }
    } catch (err) {
      console.error("Send message catch:", err);
    } finally {
      setSending(false);
    }
  }

  function handleOpen() {
    setError(null);
    setOpen(true);
  }

  if (!initialized) return null;

  return (
    <>
      {/* Chat Button */}
      <AnimatePresence>
        {!open && (
          <motion.button
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            transition={{ type: "spring", stiffness: 260, damping: 20 }}
            onClick={handleOpen}
            className="fixed bottom-6 right-6 z-50 w-14 h-14 bg-black text-white rounded-full shadow-lg shadow-black/20 hover:shadow-xl hover:shadow-black/30 hover:bg-gray-800 transition-all duration-300 flex items-center justify-center group"
            aria-label="Онлайн чат"
          >
            {/* Subtle pulse */}
            <span className="absolute inset-0 rounded-full bg-black/20 animate-ping" style={{ animationDuration: "3s" }} />
            <MessageCircle className="w-5 h-5 relative z-10 group-hover:scale-110 transition-transform duration-200" />
          </motion.button>
        )}
      </AnimatePresence>

      {/* Chat Window */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ duration: 0.25, ease: [0.25, 0.46, 0.45, 0.94] }}
            className="fixed bottom-6 right-6 z-50 w-[370px] max-w-[calc(100vw-48px)] bg-white rounded-2xl shadow-2xl shadow-black/10 border border-gray-200/80 flex flex-col overflow-hidden"
            style={{ height: "520px" }}
          >
            {/* Header */}
            <div className="bg-black text-white px-5 py-3.5 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-white/10 flex items-center justify-center">
                  <MessageCircle className="w-[18px] h-[18px]" />
                </div>
                <div>
                  <p className="font-semibold text-sm">MirTech</p>
                  <p className="text-[10px] text-gray-400">Зазвичай відповідаємо протягом кількох хвилин</p>
                </div>
              </div>
              <button
                onClick={() => setOpen(false)}
                className="w-8 h-8 rounded-lg hover:bg-white/10 flex items-center justify-center transition-colors duration-200"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Initializing state */}
            {initLoading && !sessionId && (
              <div className="flex-1 flex items-center justify-center bg-gray-50/50">
                <div className="text-center">
                  <Loader2 className="w-8 h-8 animate-spin text-gray-300 mx-auto mb-3" />
                  <p className="text-sm text-gray-400">Підключення до чату...</p>
                </div>
              </div>
            )}

            {/* Error state */}
            {error && !sessionId && !initLoading && (
              <div className="flex-1 flex items-center justify-center bg-gray-50/50">
                <div className="text-center px-6">
                  <p className="text-sm text-red-500 mb-3">{error}</p>
                  <Button
                    size="sm"
                    className="bg-black text-white hover:bg-gray-800 rounded-xl"
                    onClick={() => {
                      setError(null);
                      initSession();
                    }}
                  >
                    Спробувати знову
                  </Button>
                </div>
              </div>
            )}

            {/* Messages */}
            {sessionId && !initLoading && (
              <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#fafafa]">
                {messages.length === 0 && (
                  <div className="text-center py-10">
                    <div className="w-14 h-14 rounded-2xl bg-white border border-gray-100 flex items-center justify-center mx-auto mb-4 shadow-sm">
                      <MessageCircle className="w-6 h-6 text-gray-300" />
                    </div>
                    <p className="text-sm font-medium text-gray-600">Привіт!</p>
                    <p className="text-sm text-gray-400 mt-1">Чим можемо допомогти?</p>
                    <p className="text-xs text-gray-300 mt-2">Напишіть своє повідомлення нижче</p>
                  </div>
                )}
                {messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex ${msg.sender === "visitor" ? "justify-end" : "justify-start"}`}
                  >
                    <div
                      className={`max-w-[80%] px-4 py-2.5 text-sm leading-relaxed ${
                        msg.sender === "visitor"
                          ? "bg-black text-white rounded-2xl rounded-br-md"
                          : "bg-white text-gray-700 rounded-2xl rounded-bl-md shadow-sm border border-gray-100/80"
                      }`}
                    >
                      {msg.text}
                      <p
                        className={`text-[10px] mt-1.5 ${
                          msg.sender === "visitor" ? "text-gray-400" : "text-gray-300"
                        }`}
                      >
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
            )}

            {/* Name Input (first time) */}
            {sessionId && !nameSet && (
              <div className="px-4 py-3 border-t border-gray-100 bg-white shrink-0">
                <p className="text-xs text-gray-500 mb-2">Як вас звати?</p>
                <div className="flex gap-2">
                  <Input
                    placeholder="Ваше ім'я"
                    value={nameInput}
                    onChange={(e) => setNameInput(e.target.value)}
                    className="h-9 text-sm rounded-xl bg-gray-50/50 border-gray-200"
                    autoFocus
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        if (nameInput.trim()) {
                          localStorage.setItem("mirtech_chat_name", nameInput.trim());
                          setNameSet(true);
                        }
                      }
                    }}
                  />
                  <Button
                    size="sm"
                    className="h-9 bg-black text-white hover:bg-gray-800 rounded-xl px-4 shrink-0"
                    onClick={() => {
                      if (nameInput.trim()) {
                        localStorage.setItem("mirtech_chat_name", nameInput.trim());
                        setNameSet(true);
                      }
                    }}
                    disabled={!nameInput.trim()}
                  >
                    Ок
                  </Button>
                </div>
              </div>
            )}

            {/* Input */}
            {sessionId && (
              <form
                onSubmit={sendMessage}
                className="px-4 py-3 border-t border-gray-100 bg-white flex items-center gap-2 shrink-0"
              >
                <Input
                  placeholder="Напишіть повідомлення..."
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  className="h-9 text-sm rounded-xl bg-gray-50/50 border-gray-200"
                  disabled={sending}
                  autoFocus={nameSet}
                />
                <Button
                  type="submit"
                  size="icon"
                  className="h-9 w-9 bg-black text-white hover:bg-gray-800 rounded-xl shrink-0 transition-all duration-200"
                  disabled={!text.trim() || sending}
                >
                  {sending ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Send className="w-4 h-4" />
                  )}
                </Button>
              </form>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
