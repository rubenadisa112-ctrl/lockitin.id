"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { X, Send, Bot } from "lucide-react";
import { cn } from "@/lib/utils";

export function AgentChatWidget({ slug }: { slug: string }) {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<{ role: "user" | "agent"; text: string }[]>([
    {
      role: "agent",
      text: "Halo! Saya AI Assistant untuk event ini. Ada pertanyaan tentang acara ini?",
    },
  ]);
  const [isTyping, setIsTyping] = useState(false);
  const [attendeeName, setAttendeeName] = useState("Tamu");
  const [showNameInput, setShowNameInput] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping, scrollToBottom]);

  const handleNameSubmit = () => {
    if (attendeeName.trim()) {
      setAttendeeName(attendeeName.trim());
    }
    setShowNameInput(false);
  };

  const handleSendMessage = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!input.trim()) return;

    const userMsg = input.trim();
    setMessages((prev) => [...prev, { role: "user", text: userMsg }]);
    setInput("");
    setIsTyping(true);

    try {
      const res = await fetch("/api/agent/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          eventSlug: slug,
          message: userMsg,
          attendeeName: attendeeName,
        }),
      });
      const data = await res.json();

      if (data.error) {
        setMessages((prev) => [
          ...prev,
          { role: "agent", text: "Maaf, saya tidak bisa menjawab itu sekarang. Silakan hubungi admin." },
        ]);
      } else {
        setMessages((prev) => [...prev, { role: "agent", text: data.reply }]);
        if (data.escalated) {
          setTimeout(() => {
            setMessages((prev) => [
              ...prev,
              {
                role: "agent",
                text: "Jika kamu ingin bicara dengan manusia, klik tombol di bawah ini untuk membuat laporan eskalasi.",
              },
            ]);
          }, 800);
        }
      }
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : "Koneksi gagal. Coba lagi nanti.";
      setMessages((prev) => [
        ...prev,
        { role: "agent", text: errorMsg },
      ]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleEscalate = async () => {
    try {
      const res = await fetch("/api/agent/escalate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          eventSlug: slug,
          attendeeName: attendeeName,
          attendeeEmail: "tamu@lockitin.id",
          topic: "general",
          reason: input.trim() || "Pertanyaan dari percakapan.",
        }),
      });
      const data = await res.json();
      if (data.message) {
        setMessages((prev) => [
          ...prev,
          { role: "agent", text: `Eskalasi berhasil! ${data.message}` },
        ]);
      }
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : "Gagal membuat eskalasi. Coba lagi.";
      setMessages((prev) => [
        ...prev,
        { role: "agent", text: errorMsg },
      ]);
    }
  };

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end gap-3">
      {!isOpen && (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className="flex h-14 w-14 items-center justify-center rounded-full bg-primary text-on-primary shadow-lg transition-transform hover:scale-105 active:scale-95"
          aria-label="Buka chat agen"
        >
          <Bot className="h-7 w-7" />
        </button>
      )}

      <div
        className={cn(
          "flex max-h-[70vh] w-full flex-col overflow-hidden rounded-[16px] border border-line bg-paper shadow-xl transition-all",
          isOpen ? "w-[360px] sm:w-[420px]" : "w-0 opacity-0",
        )}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-line bg-secondary px-4 py-3">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-on-secondary">
              <Bot className="h-4 w-4 text-secondary" />
            </div>
            <div>
              <p className="text-sm font-bold text-ink">AI Assistant</p>
              <p className="text-xs text-on-secondary/70">Dukungan otomatis</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setIsOpen(false)}
            className="rounded-full p-1.5 text-on-secondary/60 hover:bg-on-secondary/20"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
          {showNameInput && (
            <div className="rounded-2xl bg-primary/10 p-4 text-center">
              <p className="text-sm font-semibold text-accent mb-2">Halo! Nama kamu siapa?</p>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={attendeeName}
                  onChange={(e) => setAttendeeName(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleNameSubmit()}
                  placeholder="Nama"
                  className="flex-1 rounded-xl border border-field-border bg-field px-3 py-2 text-sm outline-none focus:border-primary"
                />
                <button
                  type="button"
                  onClick={handleNameSubmit}
                  className="rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-on-primary"
                >
                  Mulai
                </button>
              </div>
            </div>
          )}

          {messages.map((msg, idx) => (
            <div
              key={idx}
              className={cn(
                "flex gap-2.5",
                msg.role === "user" ? "justify-end" : "justify-start",
              )}
            >
              {msg.role === "agent" && (
                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-secondary">
                  <Bot className="h-4 w-4 text-accent" />
                </div>
              )}
              <div
                className={cn(
                  "max-w-[85%] rounded-2xl px-3.5 py-2 text-sm",
                  msg.role === "user"
                    ? "bg-primary text-on-primary"
                    : "bg-subtle text-ink",
                )}
              >
                {msg.text}
              </div>
            </div>
          ))}

          {isTyping && (
            <div className="flex gap-2.5 justify-start">
              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-secondary">
                <Bot className="h-4 w-4 text-accent" />
              </div>
              <div className="flex items-center gap-1">
                <div className="h-2 w-2 rounded-full bg-muted animate-bounce" style={{ animationDelay: "0ms" }} />
                <div className="h-2 w-2 rounded-full bg-muted animate-bounce" style={{ animationDelay: "150ms" }} />
                <div className="h-2 w-2 rounded-full bg-muted animate-bounce" style={{ animationDelay: "300ms" }} />
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Escalate Button */}
        <div className="border-t border-line bg-subtle/50 px-4 py-2">
          <button
            type="button"
            onClick={handleEscalate}
            className="w-full rounded-xl border border-line bg-white px-3 py-2 text-xs font-semibold text-ink transition-colors hover:bg-subtle"
          >
            Bicara dengan manusia (Eskalasi)
          </button>
        </div>

        {/* Input */}
        <form onSubmit={handleSendMessage} className="border-t border-line p-3">
          <div className="flex gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Tulis pesan..."
              className="flex-1 rounded-xl border border-field-border bg-field px-3 py-2 text-sm outline-none focus:border-primary"
              disabled={isTyping}
            />
            <button
              type="submit"
              disabled={!input.trim() || isTyping}
              className="flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-xl bg-primary text-on-primary disabled:cursor-not-allowed disabled:opacity-50 hover:bg-primary-hover transition-colors"
            >
              <Send className="h-5 w-5" />
            </button>
          </div>
          <p className="mt-2 text-xs text-muted">
            AI ini menjawab dari data acara. Refund, diskon, atau keluhan akan di-escalate.
          </p>
        </form>
      </div>
    </div>
  );
}
