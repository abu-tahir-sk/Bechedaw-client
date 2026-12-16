"use client";

import { useState } from "react";
import { Save, Camera, ShieldCheck } from "lucide-react";
import toast from "react-hot-toast";
import { Panel } from "./parts";
import { api, uploadFile } from "@/lib/api";
import { useAuth } from "@/lib/session";
import { avatarUrl } from "@/lib/utils";

/**
 * Reusable profile settings form (used by the buyer and seller dashboards).
 * PATCH /api/users/me — the server strips business fields for non-sellers.
 */
export function ProfileForm({ showBusiness = false }: { showBusiness?: boolean }) {
  const { user, refresh } = useAuth();
  const [form, setForm] = useState({
    name: user?.name ?? "",
    phone: user?.phone ?? "",
    address: user?.address ?? "",
    image: user?.image ?? "",
    businessName: user?.businessName ?? "",
    businessDescription: user?.businessDescription ?? "",
  });
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const pickImage = async (file: File | null) => {
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) return toast.error("Image must be under 2 MB");
    setUploading(true);
    try {
      const url = await uploadFile(file);
      setForm((s) => ({ ...s, image: url }));
      toast.success("Photo uploaded");
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setUploading(false);
    }
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.name.trim().length < 2) return toast.error("Name must be at least 2 characters");
    setSaving(true);
    try {
      await api("/api/users/me", { method: "PATCH", body: form });
      await refresh();
      toast.success("Profile updated");
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-5">
      <Panel title="Profile photo" description="Shown on your listings, reviews and orders">
        <div className="flex items-center gap-4">
          <div className="relative">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={form.image || avatarUrl(form.name || user?.name, user?.email)}
              alt=""
              className="h-20 w-20 rounded-2xl border border-ink-100 object-cover"
            />
            <label
              htmlFor="profile-photo"
              className="absolute -bottom-2 -right-2 flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl border border-ink-100 bg-white text-ink-600 shadow-md transition hover:text-brand-700"
              title="Change photo"
            >
              <Camera size={14} />
              <input
                id="profile-photo"
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => pickImage(e.target.files?.[0] ?? null)}
              />
            </label>
          </div>
          <div className="text-sm text-ink-500">
            <p className="font-semibold text-ink-800">{form.name || user?.name}</p>
            <p>{user?.email}</p>
            <span className="chip mt-2 bg-brand-100 text-brand-800">
              {user?.role === "admin" ? "Administrator" : user?.role === "seller" ? "Seller" : "Buyer"}
            </span>
            {uploading && <p className="mt-1 text-xs text-ink-400">Uploading…</p>}
          </div>
        </div>
      </Panel>

      <Panel title="Account details">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="p-name">Full name</label>
            <input
              id="p-name"
              className="input"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
          </div>
          <div>
            <label className="label" htmlFor="p-email">Email (locked)</label>
            <input
              id="p-email"
              className="input cursor-not-allowed bg-ink-50 text-ink-500"
              value={user?.email ?? ""}
              disabled
            />
          </div>
          <div>
            <label className="label" htmlFor="p-phone">Phone</label>
            <input
              id="p-phone"
              className="input"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              placeholder="01XXXXXXXXX"
            />
          </div>
          <div>
            <label className="label" htmlFor="p-address">City / area</label>
            <input
              id="p-address"
              className="input"
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              placeholder="Dhaka"
            />
          </div>
        </div>

        {showBusiness && (
          <div className="mt-4 space-y-4 border-t border-ink-100 pt-4">
            <p className="label mb-0">Business profile (visible to buyers)</p>
            <div>
              <label className="label" htmlFor="p-business">Business name</label>
              <input
                id="p-business"
                className="input"
                value={form.businessName}
                onChange={(e) => setForm({ ...form, businessName: e.target.value })}
                placeholder="e.g. Rahman Electronics"
              />
            </div>
            <div>
              <label className="label" htmlFor="p-bdesc">Business description</label>
              <textarea
                id="p-bdesc"
                rows={3}
                className="input resize-y"
                value={form.businessDescription}
                onChange={(e) => setForm({ ...form, businessDescription: e.target.value })}
                placeholder="What do you sell and why should buyers trust you?"
              />
            </div>
          </div>
        )}

        <button type="submit" disabled={saving} className="btn-primary mt-5">
          <Save size={16} /> {saving ? "Saving…" : "Save changes"}
        </button>
      </Panel>

      <Panel title="Security">
        <div className="flex items-start gap-3 rounded-xl border border-ink-100 bg-ink-50 p-4">
          <ShieldCheck size={18} className="mt-0.5 shrink-0 text-brand-700" />
          <div className="text-sm text-ink-600">
            <p className="font-semibold text-ink-900">Password &amp; sessions</p>
            <p className="mt-0.5">
              Passwords are hashed by BetterAuth and every API call is authorised with a signed JWT.
              Use the logout button to end your session on this device.
            </p>
          </div>
        </div>
      </Panel>
    </form>
  );
}
