"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { MessageSquare, Send, ArrowUpRight } from "lucide-react";
import toast from "react-hot-toast";
import { Panel, DashboardSkeleton } from "@/components/dashboard/parts";
import { EmptyState } from "@/components/ui";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/session";
import { avatarUrl, cn, formatBDT, timeAgo } from "@/lib/utils";

type Thread = {
  listingId: string;
  otherUserId: string;
  lastMessage: string;
  lastAt: string;
  unreadCount: number;
  listing?: { _id: string; title: string; price: number; images?: string[] };
  otherUser?: { _id: string; name: string; businessName?: string; image?: string; profileImage?: string };
};

type Msg = {
  _id: string;
  senderId: string;
  receiverId: string;
  content: string;
  createdAt: string;
};

export function MessagesInbox() {
  const { user } = useAuth();
  const [threads, setThreads] = useState<Thread[]>([]);
  const [selected, setSelected] = useState<Thread | null>(null);
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const loadThreads = async () => {
    try {
      const data = await api<Thread[]>("/api/messages/threads");
      setThreads(data);
      if (!selected && data.length > 0) setSelected(data[0]);
    } catch {
      /* ignore */
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadThreads();
  }, []);

  const loadThreadMessages = async (t: Thread) => {
    try {
      const data = await api<Msg[]>(`/api/messages/${t.listingId}/${t.otherUserId}`);
      setMessages(data);
      setThreads((prev) =>
        prev.map((x) =>
          x.listingId === t.listingId && x.otherUserId === t.otherUserId
            ? { ...x, unreadCount: 0 }
            : x
        )
      );
    } catch {
      /* ignore */
    }
  };

  useEffect(() => {
    if (!selected) return;
    loadThreadMessages(selected);
    const timer = setInterval(() => loadThreadMessages(selected), 5000);
    return () => clearInterval(timer);
  }, [selected?.listingId, selected?.otherUserId]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages]);

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected || !input.trim() || sending) return;
    setSending(true);
    try {
      const msg = await api<Msg>("/api/messages", {
        method: "POST",
        body: {
          listingId: selected.listingId,
          receiverId: selected.otherUserId,
          content: input.trim(),
        },
      });
      setMessages((m) => [...m, msg]);
      setInput("");
      loadThreads();
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setSending(false);
    }
  };

  if (loading) return <DashboardSkeleton />;

  if (threads.length === 0) {
    return (
      <Panel title="Messages" description="Direct conversations with buyers and sellers on listings">
        <EmptyState
          icon={<MessageSquare size={26} />}
          title="No messages yet"
          description="Open any listing and click Message Seller to start a conversation."
          action={
            <Link href="/browse" className="btn-primary">
              Browse listings
            </Link>
          }
        />
      </Panel>
    );
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[20rem_1fr]">
      <Panel title="Conversations" description={`${threads.length} active thread${threads.length === 1 ? "" : "s"}`}>
        <div className="space-y-2">
          {threads.map((t) => {
            const active =
              selected?.listingId === t.listingId && selected?.otherUserId === t.otherUserId;
            const otherName = t.otherUser?.businessName || t.otherUser?.name || "Marketplace user";
            const img =
              t.otherUser?.image ||
              t.otherUser?.profileImage ||
              avatarUrl(otherName);
            return (
              <button
                key={`${t.listingId}-${t.otherUserId}`}
                onClick={() => setSelected(t)}
                className={cn(
                  "flex w-full items-start gap-3 rounded-xl border p-3 text-left transition",
                  active
                    ? "border-brand-300 bg-brand-50/70"
                    : "border-ink-100 bg-white hover:bg-ink-50"
                )}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={img} alt={otherName} className="h-10 w-10 shrink-0 rounded-xl object-cover" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate text-sm font-bold text-ink-950">{otherName}</p>
                    {t.unreadCount > 0 && (
                      <span className="rounded-full bg-ember-500 px-1.5 py-0.5 text-[10px] font-bold text-white">
                        {t.unreadCount}
                      </span>
                    )}
                  </div>
                  <p className="truncate text-[11px] font-semibold text-brand-700">
                    {t.listing?.title ?? "Listing"}
                  </p>
                  <p className="mt-0.5 truncate text-xs text-ink-500">{t.lastMessage}</p>
                </div>
              </button>
            );
          })}
        </div>
      </Panel>

      <div className="card flex h-[34rem] flex-col overflow-hidden">
        {selected && (
          <>
            <div className="flex items-center justify-between border-b border-ink-100 px-5 py-4">
              <div className="min-w-0">
                <p className="font-display text-sm font-bold text-ink-950">
                  {selected.otherUser?.businessName || selected.otherUser?.name || "User"}
                </p>
                <p className="truncate text-xs text-ink-500">
                  {selected.listing?.title}
                  {selected.listing?.price ? ` · ${formatBDT(selected.listing.price)}` : ""}
                </p>
              </div>
              {selected.listing?._id && (
                <Link
                  href={`/listings/${selected.listing._id}`}
                  className="btn-ghost h-9 text-xs"
                >
                  View listing <ArrowUpRight size={14} />
                </Link>
              )}
            </div>

            <div ref={scrollRef} className="flex-1 space-y-2.5 overflow-y-auto bg-ink-50/50 p-5">
              {messages.map((m) => {
                const mine = m.senderId === user?.id;
                return (
                  <div
                    key={m._id}
                    className={cn(
                      "max-w-[78%] rounded-2xl px-4 py-2.5 text-sm",
                      mine
                        ? "ml-auto rounded-br-sm bg-brand-700 text-white"
                        : "rounded-tl-sm bg-white text-ink-800 shadow-xs"
                    )}
                  >
                    <p className="whitespace-pre-wrap leading-relaxed">{m.content}</p>
                    <p className={cn("mt-1 text-[10px]", mine ? "text-brand-200" : "text-ink-400")}>
                      {timeAgo(m.createdAt)}
                    </p>
                  </div>
                );
              })}
            </div>

            <form onSubmit={send} className="flex items-center gap-2 border-t border-ink-100 bg-white p-3">
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Type your reply…"
                className="input h-10 flex-1"
                maxLength={1000}
              />
              <button
                type="submit"
                disabled={sending || !input.trim()}
                className="btn-primary h-10 px-4"
              >
                <Send size={15} /> Send
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
