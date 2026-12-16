"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ImagePlus, Save, Trash2, X } from "lucide-react";
import toast from "react-hot-toast";
import { api, uploadFile } from "@/lib/api";
import type { Category, Listing } from "@/lib/types";
import { Panel } from "./parts";

const CONDITIONS = [
  { value: "new", label: "Brand New" },
  { value: "like-new", label: "Like New" },
  { value: "used", label: "Used" },
  { value: "refurbished", label: "Refurbished" },
];

type FormState = {
  title: string;
  description: string;
  price: string;
  categoryId: string;
  condition: string;
  location: string;
  images: string[];
};

/**
 * Create / edit listing form used by both `/dashboard/seller/listings/new`
 * and `.../listings/[id]/edit`. New listings always start as `pending`.
 */
export function ListingForm({ listing }: { listing?: Listing | null }) {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<FormState>({
    title: listing?.title ?? "",
    description: listing?.description ?? "",
    price: listing ? String(listing.price) : "",
    categoryId:
      typeof listing?.categoryId === "object" ? (listing.categoryId as any)._id : listing?.categoryId ?? "",
    condition: listing?.condition ?? "used",
    location: listing?.location ?? "",
    images: listing?.images ?? [],
  });

  useEffect(() => {
    api<Category[]>("/api/categories")
      .then(setCategories)
      .catch(() => setCategories([]));
  }, []);

  const set = <K extends keyof FormState>(k: K, v: FormState[K]) =>
    setForm((f) => ({ ...f, [k]: v }));

  const addFiles = async (files: FileList | null) => {
    if (!files?.length) return;
    if (form.images.length + files.length > 6) return toast.error("Maximum 6 images per listing");
    setUploading(true);
    try {
      for (const file of Array.from(files)) {
        if (file.size > 3 * 1024 * 1024) {
          toast.error(`${file.name} is larger than 3 MB`);
          continue;
        }
        const url = await uploadFile(file);
        setForm((f) => ({ ...f, images: [...f.images, url] }));
      }
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const price = Number(form.price);
    if (form.title.trim().length < 5) return toast.error("Title must be at least 5 characters");
    if (form.description.trim().length < 20)
      return toast.error("Description must be at least 20 characters");
    if (!price || price <= 0) return toast.error("Enter a valid price");
    if (!form.categoryId) return toast.error("Choose a category");
    if (!form.location.trim()) return toast.error("Enter a location");
    if (form.images.length === 0) return toast.error("Upload at least one image");

    setSaving(true);
    try {
      const body = { ...form, price };
      if (listing) {
        await api(`/api/seller/listings/${listing._id}`, { method: "PATCH", body });
        toast.success("Listing updated — sent back for admin approval");
      } else {
        await api("/api/seller/listings", { method: "POST", body });
        toast.success("Listing submitted for admin approval 🎉", { duration: 4000 });
      }
      router.push("/dashboard/seller/listings");
      router.refresh();
    } catch (err) {
      toast.error((err as Error).message);
      setSaving(false);
    }
  };

  const chars = {
    title: `${form.title.length}/140`,
    description: `${form.description.trim().length}/5000 (min 20)`,
  };

  return (
    <form onSubmit={submit} className="space-y-5">
      <Panel
        title={listing ? "Edit listing" : "New listing"}
        description={
          listing
            ? "Editing an approved listing sends it back to admin review."
            : "Every new listing is checked by an admin before buyers can see it."
        }
      >
        <div className="space-y-4">
          <div>
            <div className="flex items-center justify-between">
              <label className="label" htmlFor="l-title">Title *</label>
              <span className="text-[11px] text-ink-400">{chars.title}</span>
            </div>
            <input
              id="l-title"
              className="input"
              maxLength={140}
              value={form.title}
              onChange={(e) => set("title", e.target.value)}
              placeholder="e.g. iPhone 13 Pro 256GB — pristine condition"
            />
          </div>

          <div>
            <div className="flex items-center justify-between">
              <label className="label" htmlFor="l-desc">Description *</label>
              <span className="text-[11px] text-ink-400">{chars.description}</span>
            </div>
            <textarea
              id="l-desc"
              rows={6}
              className="input resize-y"
              maxLength={5000}
              value={form.description}
              onChange={(e) => set("description", e.target.value)}
              placeholder="Condition, accessories included, reason for selling, any flaws…"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="l-price">Price (৳) *</label>
              <input
                id="l-price"
                type="number"
                min={1}
                className="input"
                value={form.price}
                onChange={(e) => set("price", e.target.value)}
                placeholder="25000"
              />
            </div>
            <div>
              <label className="label" htmlFor="l-cond">Condition *</label>
              <select
                id="l-cond"
                className="input"
                value={form.condition}
                onChange={(e) => set("condition", e.target.value)}
              >
                {CONDITIONS.map((c) => (
                  <option key={c.value} value={c.value}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="label" htmlFor="l-cat">Category *</label>
              <select
                id="l-cat"
                className="input"
                value={form.categoryId}
                onChange={(e) => set("categoryId", e.target.value)}
              >
                <option value="">Choose a category…</option>
                {categories.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="label" htmlFor="l-loc">Location *</label>
              <input
                id="l-loc"
                className="input"
                value={form.location}
                onChange={(e) => set("location", e.target.value)}
                placeholder="Dhaka"
              />
            </div>
          </div>
        </div>
      </Panel>

      <Panel
        title="Photos"
        description="Up to 6 images, 3 MB each. The first one is the cover."
        action={
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            disabled={uploading || form.images.length >= 6}
            className="btn-ghost h-9"
          >
            <ImagePlus size={15} /> {uploading ? "Uploading…" : "Add images"}
          </button>
        }
      >
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={(e) => addFiles(e.target.files)}
        />

        {form.images.length === 0 ? (
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="flex h-40 w-full flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-ink-200 bg-ink-50/50 text-sm font-semibold text-ink-500 transition hover:border-brand-400 hover:text-brand-700"
          >
            <ImagePlus size={26} />
            {uploading ? "Uploading…" : "Click to upload photos"}
            <span className="text-[11px] font-normal text-ink-400">JPG or PNG, max 3 MB each</span>
          </button>
        ) : (
          <div className="grid grid-cols-3 gap-3 sm:grid-cols-6">
            {form.images.map((src, i) => (
              <div key={`${src}-${i}`} className="group relative aspect-square overflow-hidden rounded-xl border border-ink-100 bg-ink-100">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={src} alt="" className="h-full w-full object-cover" />
                {i === 0 && (
                  <span className="absolute bottom-1 left-1 rounded-md bg-ink-950/80 px-1.5 py-0.5 text-[9px] font-bold uppercase text-white">
                    Cover
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => set("images", form.images.filter((_, idx) => idx !== i))}
                  aria-label="Remove image"
                  className="absolute right-1 top-1 flex h-6 w-6 items-center justify-center rounded-md bg-white/90 text-ink-600 opacity-0 shadow transition hover:text-rose-600 group-hover:opacity-100"
                >
                  <X size={13} />
                </button>
              </div>
            ))}
          </div>
        )}
      </Panel>

      <div className="flex flex-wrap gap-3">
        <button type="submit" disabled={saving} className="btn-primary h-11 px-6">
          <Save size={16} /> {saving ? "Saving…" : listing ? "Save changes" : "Submit for approval"}
        </button>
        <button
          type="button"
          onClick={() => router.back()}
          className="btn-ghost h-11 px-6"
        >
          <Trash2 size={15} className="opacity-60" /> Cancel
        </button>
      </div>
    </form>
  );
}
