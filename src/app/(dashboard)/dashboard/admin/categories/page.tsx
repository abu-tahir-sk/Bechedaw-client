"use client";

import { useEffect, useRef, useState } from "react";
import { FolderTree, Pencil, Plus, Trash2, Upload } from "lucide-react";
import toast from "react-hot-toast";
import { Panel, DashboardSkeleton, TableEmpty, Td, Th, ErrorState } from "@/components/dashboard/parts";
import { EmptyState } from "@/components/ui";
import { api, uploadFile } from "@/lib/api";
import { confirmToast } from "@/components/confirm-toast";
import type { Category } from "@/lib/types";
import { formatDate } from "@/lib/utils";

const EMPTY = { name: "", description: "", image: "", icon: "Tag", order: 0, isActive: true };

export default function AdminCategoriesPage() {
  const [items, setItems] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [form, setForm] = useState<typeof EMPTY & { _id?: string }>(EMPTY);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const handleUpload = async (file: File | null) => {
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadFile(file);
      setForm((f) => ({ ...f, image: url }));
      toast.success("Category image uploaded");
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const load = () => {
    setLoading(true);
    setError("");
    api<Category[]>("/api/categories")
      .then(setItems)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.name.trim().length < 2) return toast.error("Category name is required");
    setBusy(true);
    try {
      const { _id, ...body } = form;
      if (_id) {
        await api(`/api/admin/categories/${_id}`, { method: "PATCH", body });
        toast.success("Category updated");
      } else {
        await api("/api/admin/categories", { method: "POST", body });
        toast.success("Category created");
      }
      setOpen(false);
      setForm(EMPTY);
      load();
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const remove = async (c: Category) => {
    // Deletion is blocked server-side when listings are attached — disable the
    // action up front instead of relying on the error toast.
    if ((c.listingCount ?? 0) > 0) {
      toast.error(`"${c.name}" has ${c.listingCount} listing(s) attached — move or delete them first`);
      return;
    }
    if (!(await confirmToast(`Delete category "${c.name}"?`, "Delete"))) return;
    try {
      await api(`/api/admin/categories/${c._id}`, { method: "DELETE" });
      toast.success("Category deleted");
      load();
    } catch (err) {
      toast.error((err as Error).message);
    }
  };

  if (loading) return <DashboardSkeleton />;

  return (
    <div className="space-y-5">
      <div className="flex justify-end">
        <button
          onClick={() => {
            setForm(EMPTY);
            setOpen(true);
          }}
          className="btn-primary h-10"
        >
          <Plus size={16} /> New category
        </button>
      </div>

      <Panel title="Categories" description={`${items.length} categor(ies) drive browse & search`}>
        {error && <ErrorState message={error} onRetry={load} />}
        {!error && items.length === 0 ? (
          <EmptyState
            icon={<FolderTree size={24} />}
            title="No categories"
            description="Create the first one to start publishing listings."
          />
        ) : (
          !error && (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-ink-100">
                    <Th>Category</Th>
                    <Th>Slug</Th>
                    <Th>Listings</Th>
                    <Th>Order</Th>
                    <Th>State</Th>
                    <Th>Created</Th>
                    <Th className="text-right">Actions</Th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((c) => (
                    <tr key={c._id} className="border-b border-ink-50 last:border-0 hover:bg-ink-50/60">
                      <Td>
                        <div className="flex items-center gap-3">
                          <div className="h-10 w-10 shrink-0 overflow-hidden rounded-lg bg-ink-100">
                            {c.image && (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img src={c.image} alt="" className="h-full w-full object-cover" />
                            )}
                          </div>
                          <span className="min-w-0">
                            <span className="block truncate font-semibold text-ink-900">{c.name}</span>
                            <span className="block max-w-64 truncate text-[11px] text-ink-400">
                              {c.description}
                            </span>
                          </span>
                        </div>
                      </Td>
                      <Td className="font-mono text-xs text-ink-500">{c.slug}</Td>
                      <Td className="text-ink-700">{c.listingCount ?? 0}</Td>
                      <Td className="text-ink-700">{c.order}</Td>
                      <Td>
                        <span
                          className={`chip ${c.isActive ? "bg-brand-100 text-brand-800" : "bg-ink-100 text-ink-600"}`}
                        >
                          {c.isActive ? "Active" : "Hidden"}
                        </span>
                      </Td>
                      <Td className="whitespace-nowrap text-xs text-ink-500">
                        {formatDate(c.createdAt as any)}
                      </Td>
                      <Td>
                        <div className="flex justify-end gap-1.5">
                          <button
                            title="Edit"
                            onClick={() => {
                              setForm({
                                _id: c._id,
                                name: c.name,
                                description: c.description ?? "",
                                image: c.image ?? "",
                                icon: c.icon ?? "Tag",
                                order: c.order ?? 0,
                                isActive: c.isActive,
                              });
                              setOpen(true);
                            }}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-ink-200 bg-white text-ink-600 transition hover:bg-ink-50"
                          >
                            <Pencil size={14} />
                          </button>
                          <button
                            title={
                              (c.listingCount ?? 0) > 0
                                ? `Cannot delete — ${c.listingCount} listing(s) attached`
                                : "Delete"
                            }
                            disabled={(c.listingCount ?? 0) > 0}
                            onClick={() => remove(c)}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-rose-200 bg-rose-50 text-rose-600 transition hover:bg-rose-100 disabled:cursor-not-allowed disabled:border-ink-200 disabled:bg-ink-50 disabled:text-ink-300"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </Td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        )}
      </Panel>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink-950/50 p-4 backdrop-blur-sm">
          <form onSubmit={save} className="w-full max-w-lg rounded-3xl border border-ink-100 bg-white p-6 shadow-2xl">
            <h3 className="font-display text-lg font-extrabold text-ink-950">
              {form._id ? "Edit category" : "New category"}
            </h3>

            <div className="mt-4 space-y-3.5">
              <div>
                <label className="label" htmlFor="c-name">Name</label>
                <input
                  id="c-name"
                  className="input"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g. Electronics"
                />
              </div>
              <div>
                <label className="label" htmlFor="c-desc">Description</label>
                <textarea
                  id="c-desc"
                  rows={3}
                  className="input resize-y"
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Short line shown on the category card"
                />
              </div>
              <div>
                <label className="label" htmlFor="c-img">Cover image</label>
                <div className="flex items-center gap-3">
                  {form.image && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={form.image}
                      alt="Category preview"
                      className="h-11 w-11 shrink-0 rounded-xl border border-ink-200 object-cover"
                    />
                  )}
                  <input
                    id="c-img"
                    className="input flex-1"
                    value={form.image}
                    onChange={(e) => setForm({ ...form, image: e.target.value })}
                    placeholder="Upload an image or paste URL"
                  />
                  <input
                    ref={fileRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => handleUpload(e.target.files?.[0] ?? null)}
                  />
                  <button
                    type="button"
                    disabled={uploading}
                    onClick={() => fileRef.current?.click()}
                    className="btn-ghost h-10 shrink-0 px-3"
                  >
                    <Upload size={15} /> {uploading ? "Uploading…" : "Upload"}
                  </button>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3.5">
                <div>
                  <label className="label" htmlFor="c-order">Sort order</label>
                  <input
                    id="c-order"
                    type="number"
                    className="input"
                    value={form.order}
                    onChange={(e) => setForm({ ...form, order: Number(e.target.value) })}
                  />
                </div>
                <label className="mt-6 flex cursor-pointer items-center gap-2 text-sm text-ink-700">
                  <input
                    type="checkbox"
                    className="h-4 w-4 accent-brand-700"
                    checked={form.isActive}
                    onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                  />
                  Visible to buyers
                </label>
              </div>
            </div>

            <div className="mt-5 flex justify-end gap-2.5">
              <button type="button" onClick={() => setOpen(false)} className="btn-ghost h-10">
                Cancel
              </button>
              <button type="submit" disabled={busy} className="btn-primary h-10">
                {busy ? "Saving…" : form._id ? "Save changes" : "Create category"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
