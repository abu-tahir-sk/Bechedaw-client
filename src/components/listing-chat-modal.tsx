"use client";

import { useEffect, useRef, useState } from "react";
import { Send, X, MessageCircle } from "lucide-react";
import toast from "react-hot-toast";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/session";
import { cn, timeAgo } from "@/lib/utils";

type Msg = {
  _id: string;
  senderId: string;
  receiverId: string;
  content: string;
  createdAt: string;
};

export function ListingChatModal({
  listingId,
  listingTitle,
  sellerId,
  sellerName,
  onClose,
}: {
  listingId: string;
  listingTitle: string;
  sellerId: string;
  sellerName: string;
  onClose: () => void;
}) {
  const { user } = useAuth();
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const load = async () => {
    try {
      const data = await api<Msg[]>(`/api/messages/${listingId}/${sellerId}`);
      setMessages(data);
    } catch {
      /* ignore */
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    const t = setInterval(load, 5000);
    return () => clearInterval(t);
  }, [listingId, sellerId]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages]);

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    const content = input.trim();
    if (!content || sending) return;
    setSending(true);
    try {
      const msg = await api<Msg>("/api/messages", {
        method: "POST",
        body: { listingId, receiverId: sellerId, content },
      });
      setMessages((m) => [...m, msg]);
      setInput("");
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink-950/60 p-4 backdrop-blur-xs">
      <div className="flex h-[32rem] w-full max-w-md flex-col overflow-hidden rounded-3xl border border-ink-100 bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-ink-100 bg-brand-800 px-5 py-4 text-white">
          <div className="min-w-0">
            <p className="flex items-center gap-1.5 text-sm font-bold">
              <MessageCircle size={16} /> Chat with {sellerName}
            </p>
            <p className="mt-0.5 truncate text-xs text-brand-200">{listingTitle}</p>
          </div>
          <button
            onClick={onClose}
            aria-label="Close chat"
            className="rounded-lg p-1.5 text-brand-200 transition hover:bg-white/10 hover:text-white"
          >
            <X size={18} />
          </button>
        </div>

        <div ref={scrollRef} className="flex-1 space-y-2.5 overflow-y-auto bg-ink-50/60 p-4">
          {loading ? (
            <div className="space-y-2">
              <div className="skeleton h-10 w-3/4 rounded-2xl" />
              <div className="skeleton ml-auto h-10 w-2/3 rounded-2xl" />
            </div>
          ) : messages.length === 0 ? (
            <div className="rounded-2xl bg-white p-4 text-center text-xs text-ink-500 shadow-xs">
              Start a conversation with {sellerName} about condition, pickup, or delivery.
            </div>
          ) : (
            messages.map((m) => {
              const mine = m.senderId === user?.id;
              return (
                <div
                  key={m._id}
                  className={cn(
                    "max-w-[82%] rounded-2xl px-3.5 py-2.5 text-sm",
                    mine
                      ? "ml-auto rounded-br-sm bg-brand-700 text-white"
                      : "rounded-tl-sm bg-white text-ink-800 shadow-xs"
                  )}
                >
                  <p className="whitespace-pre-wrap leading-relaxed">{m.content}</p>
                  <p
                    className={cn(
                      "mt-1 text-[10px]",
                      mine ? "text-brand-200" : "text-ink-400"
                    )}
                  >
                    {timeAgo(m.createdAt)}
                  </p>
                </div>
              );
            })
          )}
        </div>

        <form onSubmit={send} className="flex items-center gap-2 border-t border-ink-100 bg-white p-3">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Write a message…"
            className="input h-10 flex-1"
            maxLength={1000}
          />
          <button
            type="submit"
            disabled={sending || !input.trim()}
            className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-700 text-white transition hover:bg-brand-800 disabled:opacity-50"
            aria-label="Send message"
          >
            <Send size={16} />
          </button>
        </form>
      </div>
    </div>
  );
}
