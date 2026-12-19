"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Bot, Send, Sparkles, X, MessageSquare, Trash2, LogIn } from "lucide-react";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/session";
import { cn, formatBDT } from "@/lib/utils";

type Msg = { role: "user" | "assistant"; content: string };
type Suggestion = {
  id: string;
  title: string;
  price: number;
  condition: string;
  location: string;
  image?: string;
  url: string;
};

const PROMPTS = [
  "I need a used iPhone under 30,000 BDT in Dhaka",
  "Show me furniture for a small apartment",
  "How do I become a seller on Bechedaw?",
  "What payment methods do you support?",
];

export function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<Msg[]>([]);
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [error, setError] = useState("");
  const [needsAuth, setNeedsAuth] = useState(false);
  const { user } = useAuth();
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, loading, needsAuth]);

  const send = async (text?: string) => {
    const content = (text ?? input).trim();
    if (!content || loading) return;
    if (!user) {
      setNeedsAuth(true);
      return;
    }

    const next: Msg[] = [...messages, { role: "user", content }];
    setMessages(next);
    setInput("");
    setError("");
    setLoading(true);

    try {
      const res = await api<{ reply: string; listings: Suggestion[]; degraded: boolean }>(
        "/api/ai/chat",
        {
          method: "POST",
          body: { messages: next.slice(-12) },
        }
      );
      setMessages((m) => [...m, { role: "assistant", content: res.reply }]);
      if (res.listings?.length) setSuggestions(res.listings);
      if (res.degraded) setError("");
    } catch (err) {
      setError((err as Error).message || "The assistant is unavailable right now.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* Floating action button */}
      <button
        onClick={() => setOpen((v) => !v)}
        aria-label="Open Bechedaw Assistant"
        className={cn(
          "fixed bottom-5 right-5 z-50 flex h-14 w-14 items-center justify-center rounded-2xl text-white shadow-[0_20px_40px_-16px_rgba(14,113,89,.9)] transition hover:scale-105",
          open ? "bg-ink-950" : "bg-brand-700"
        )}
      >
        {open ? <X size={22} /> : <Sparkles size={22} />}
      </button>

      {open && (
        <div className="fixed bottom-24 right-4 z-50 flex h-[min(34rem,calc(100dvh-8rem))] w-[min(23rem,calc(100vw-2rem))] flex-col overflow-hidden rounded-3xl border border-ink-100 bg-white shadow-2xl">
          {/* Header */}
          <div className="flex items-center gap-3 bg-brand-800 px-4 py-3.5 text-white">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/15">
              <Bot size={18} />
            </span>
            <div className="flex-1">
              <p className="text-sm font-bold leading-tight">Bechedaw Assistant</p>
              <p className="text-[11px] text-brand-200">AI shopping helper · live platform data</p>
            </div>
            <button
              onClick={() => {
                setMessages([]);
                setSuggestions([]);
                setError("");
                setNeedsAuth(false);
              }}
              aria-label="Clear conversation"
              className="rounded-lg p-1.5 text-brand-200 transition hover:bg-white/10 hover:text-white"
            >
              <Trash2 size={15} />
            </button>
          </div>

          {/* Messages */}
          <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto bg-ink-50/60 px-3.5 py-4">
            {messages.length === 0 && (
              <div className="space-y-3">
                <div className="rounded-2xl rounded-tl-sm bg-white p-3.5 text-sm leading-relaxed text-ink-700 shadow-sm">
                  Hi {user?.name?.split(" ")[0] ?? "there"}! 👋 Tell me what you&apos;re looking for — for
                  example <span className="font-semibold text-brand-800">&quot;used iPhone under 30,000 in
                  Dhaka&quot;</span> — and I&apos;ll find real listings from the marketplace.
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {PROMPTS.map((p) => (
                    <button
                      key={p}
                      onClick={() => send(p)}
                      className="rounded-full border border-brand-200 bg-brand-50 px-3 py-1.5 text-left text-[11px] font-semibold text-brand-800 transition hover:bg-brand-100"
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {messages.map((m, i) => (
              <div
                key={i}
                className={cn(
                  "max-w-[85%] whitespace-pre-wrap rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed",
                  m.role === "user"
                    ? "ml-auto rounded-br-sm bg-brand-700 text-white"
                    : "rounded-tl-sm bg-white text-ink-800 shadow-sm"
                )}
              >
                {m.content}
              </div>
            ))}

            {loading && (
              <div className="flex items-center gap-2 rounded-2xl rounded-tl-sm bg-white px-3.5 py-3 text-sm text-ink-500 shadow-sm">
                <span className="flex gap-1">
                  {[0, 1, 2].map((i) => (
                    <span
                      key={i}
                      className="h-1.5 w-1.5 animate-bounce rounded-full bg-brand-600"
                      style={{ animationDelay: `${i * 0.15}s` }}
                    />
                  ))}
                </span>
                Searching the marketplace…
              </div>
            )}

            {error && (
              <div className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800">
                {error}
              </div>
            )}

            {needsAuth && !user && (
              <div className="rounded-2xl border border-brand-200 bg-white p-3.5 text-xs text-ink-700 shadow-sm">
                <p className="font-semibold text-ink-900">Sign in to use Bechedaw Assistant</p>
                <p className="mt-1 text-ink-500">
                  Log in to ask questions and get live product recommendations from our catalog.
                </p>
                <Link
                  href="/login"
                  onClick={() => setOpen(false)}
                  className="btn-primary mt-3 h-8 w-full text-xs"
                >
                  <LogIn size={13} /> Sign in to continue
                </Link>
              </div>
            )}

            {/* Product cards returned by the assistant */}
            {suggestions.length > 0 && messages.length > 0 && (
              <div className="grid grid-cols-2 gap-2 pt-1">
                {suggestions.slice(0, 4).map((s) => (
                  <Link
                    key={s.id}
                    href={s.url}
                    onClick={() => setOpen(false)}
                    className="overflow-hidden rounded-xl border border-ink-100 bg-white transition hover:border-brand-300 hover:shadow-md"
                  >
                    <div className="aspect-[4/3] bg-ink-100">
                      {s.image ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={s.image} alt={s.title} className="h-full w-full object-cover" />
                      ) : null}
                    </div>
                    <div className="p-2">
                      <p className="line-clamp-2 text-[11px] font-semibold leading-tight text-ink-800">
                        {s.title}
                      </p>
                      <p className="mt-1 text-xs font-bold text-ember-600">{formatBDT(s.price)}</p>
                      <p className="truncate text-[10px] text-ink-400">{s.location}</p>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Composer */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              send();
            }}
            className="flex items-center gap-2 border-t border-ink-100 bg-white p-2.5"
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={user ? "Ask about products…" : "Sign in to chat"}
              aria-label="Message the assistant"
              className="h-10 flex-1 rounded-xl border border-ink-200 px-3.5 text-sm focus:border-brand-500 focus:outline-none"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-700 text-white transition hover:bg-brand-800 disabled:opacity-50"
              aria-label="Send message"
            >
              <Send size={16} />
            </button>
          </form>
          <p className="bg-white pb-2 text-center text-[10px] text-ink-400">
            <MessageSquare size={9} className="mr-1 inline" />
            Answers are generated from live Bechedaw listings only.
          </p>
        </div>
      )}
    </>
  );
}
