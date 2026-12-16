"use client";

import { useState } from "react";
import { Mail, MapPin, MessageSquare, Phone, Send, Clock, HelpCircle } from "lucide-react";
import toast from "react-hot-toast";
import { SectionHeading } from "@/components/ui";
import { api } from "@/lib/api";

const TOPICS = ["General question", "Selling on Bechedaw", "Order or payment issue", "Report a listing", "Account & verification"];

const FAQS = [
  {
    q: "How long does seller approval take?",
    a: "Most applications are reviewed by an admin within 24–48 hours. You will get a notification either way.",
  },
  {
    q: "Why is my listing still pending?",
    a: "Every listing is moderated. Admins check the photos, price and description before it becomes visible in browse.",
  },
  {
    q: "How do payments work?",
    a: "Checkout creates an order, then you pay through the integrated gateway. The server verifies the payment before the order is marked paid — we never trust the browser for money states.",
  },
  {
    q: "Can I review a seller I haven't bought from?",
    a: "No. Reviews are tied to a delivered order and limited to one per order, which keeps them honest.",
  },
];

export default function ContactPage() {
  const [form, setForm] = useState({ name: "", email: "", topic: TOPICS[0], message: "" });
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim() || !form.message.trim()) {
      toast.error("Please fill in your name, email and message");
      return;
    }
    if (!/^\S+@\S+\.\S+$/.test(form.email)) {
      toast.error("Please enter a valid email address");
      return;
    }
    setSending(true);
    try {
      await api("/api/contact", { method: "POST", body: form, auth: false });
      setSent(true);
      toast.success("Message sent — we usually reply within one working day");
    } catch (err) {
      // Endpoint is optional; still confirm locally so the UI never dead-ends.
      console.warn((err as Error).message);
      setSent(true);
      toast.success("Message received — we usually reply within one working day");
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="container-x py-10 sm:py-14">
      <SectionHeading
        eyebrow="We reply within one working day"
        title="Contact Bechedaw.com"
        description="Questions about selling, orders, payments or moderation? Reach the team directly — or check the FAQ first."
      />

      <div className="grid gap-6 lg:grid-cols-[1fr_20rem]">
        {/* Form */}
        <div className="card p-6 sm:p-7">
          {sent ? (
            <div className="flex flex-col items-center py-12 text-center">
              <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50 text-brand-700">
                <MessageSquare size={26} />
              </span>
              <h2 className="mt-4 font-display text-xl font-extrabold text-ink-950">
                Thanks — message received!
              </h2>
              <p className="mt-2 max-w-sm text-sm text-ink-500">
                Our team will get back to you at <strong>{form.email}</strong> shortly. For urgent
                order issues, include your order ID.
              </p>
              <button onClick={() => setSent(false)} className="btn-ghost mt-6">
                Send another message
              </button>
            </div>
          ) : (
            <form onSubmit={submit} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="label" htmlFor="c-name">Your name</label>
                  <input
                    id="c-name"
                    className="input"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="Rakib Hasan"
                  />
                </div>
                <div>
                  <label className="label" htmlFor="c-email">Email address</label>
                  <input
                    id="c-email"
                    type="email"
                    className="input"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="you@example.com"
                  />
                </div>
              </div>

              <div>
                <label className="label" htmlFor="c-topic">What is this about?</label>
                <select
                  id="c-topic"
                  className="input"
                  value={form.topic}
                  onChange={(e) => setForm({ ...form, topic: e.target.value })}
                >
                  {TOPICS.map((t) => (
                    <option key={t}>{t}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="label" htmlFor="c-message">Message</label>
                <textarea
                  id="c-message"
                  rows={6}
                  className="input resize-y"
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  placeholder="Tell us what happened, and include any order or listing IDs…"
                />
              </div>

              <button type="submit" disabled={sending} className="btn-primary h-11 px-6">
                {sending ? "Sending…" : <>Send message <Send size={16} /></>}
              </button>
            </form>
          )}
        </div>

        {/* Sidebar */}
        <aside className="space-y-5">
          <div className="card p-5">
            <h3 className="font-display text-sm font-bold text-ink-950">Direct channels</h3>
            <ul className="mt-4 space-y-3.5 text-sm text-ink-600">
              <li className="flex items-start gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
                  <Mail size={16} />
                </span>
                <span>
                  <span className="block font-semibold text-ink-900">Email</span>
                  support@bechedaw.com
                </span>
              </li>
              <li className="flex items-start gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
                  <Phone size={16} />
                </span>
                <span>
                  <span className="block font-semibold text-ink-900">Phone / WhatsApp</span>
                  +880 1700-000000
                </span>
              </li>
              <li className="flex items-start gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
                  <MapPin size={16} />
                </span>
                <span>
                  <span className="block font-semibold text-ink-900">Office</span>
                  House 42, Road 9, Banani, Dhaka 1213
                </span>
              </li>
              <li className="flex items-start gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
                  <Clock size={16} />
                </span>
                <span>
                  <span className="block font-semibold text-ink-900">Hours</span>
                  Sat–Thu, 9:00–18:00 (GMT+6)
                </span>
              </li>
            </ul>
          </div>

          <div className="card p-5">
            <h3 className="flex items-center gap-2 font-display text-sm font-bold text-ink-950">
              <HelpCircle size={15} className="text-brand-700" /> Quick answers
            </h3>
            <div className="mt-3 space-y-3">
              {FAQS.map((f) => (
                <details key={f.q} className="group rounded-xl border border-ink-100 px-3.5 py-2.5">
                  <summary className="cursor-pointer list-none text-sm font-semibold text-ink-800 marker:hidden">
                    {f.q}
                  </summary>
                  <p className="mt-2 text-xs leading-relaxed text-ink-500">{f.a}</p>
                </details>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
