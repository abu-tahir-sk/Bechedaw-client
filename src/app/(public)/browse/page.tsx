"use client";

import { Suspense, useCallback, useEffect, useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { SlidersHorizontal, Search, X, LayoutGrid, PackageSearch } from "lucide-react";
import { ListingCard } from "@/components/listing-card";
import { EmptyState, ErrorState, GridSkeleton, Pagination, SectionHeading } from "@/components/ui";
import { api } from "@/lib/api";
import type { Category, Listing, ListingPage } from "@/lib/types";
import { cn, formatBDT } from "@/lib/utils";

const CONDITIONS = [
  { value: "new", label: "Brand New" },
  { value: "like-new", label: "Like New" },
  { value: "used", label: "Used" },
  { value: "refurbished", label: "Refurbished" },
];

const SORTS = [
  { value: "newest", label: "Newest first" },
  { value: "popular", label: "Most viewed" },
  { value: "price_asc", label: "Price: low to high" },
  { value: "price_desc", label: "Price: high to low" },
  { value: "oldest", label: "Oldest first" },
];

const LOCATIONS = ["Dhaka", "Chattogram", "Sylhet", "Narayanganj", "Gazipur", "Bogura"];

function BrowseContent() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [data, setData] = useState<ListingPage | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [minPrice, setMinPrice] = useState(searchParams.get("minPrice") ?? "");
  const [maxPrice, setMaxPrice] = useState(searchParams.get("maxPrice") ?? "");

  const params = useMemo(() => Object.fromEntries(searchParams.entries()), [searchParams]);
  const [qInput, setQInput] = useState(params.q ?? "");

  useEffect(() => {
    setQInput(params.q ?? "");
  }, [params.q]);

  const buildQuery = useCallback(
    (overrides: Record<string, string | undefined> = {}) => {
      const merged: Record<string, string | undefined> = { ...params, ...overrides };
      const sp = new URLSearchParams();
      Object.entries(merged).forEach(([k, v]) => {
        if (v !== undefined && v !== "" && v !== "all") sp.set(k, v);
      });
      return sp.toString();
    },
    [params]
  );

  const update = useCallback(
    (overrides: Record<string, string | undefined>, resetPage = true) => {
      const qs = buildQuery(resetPage ? { ...overrides, page: "1" } : overrides);
      router.push(`${pathname}${qs ? `?${qs}` : ""}`, { scroll: false });
    },
    [buildQuery, pathname, router]
  );

  useEffect(() => {
    const trimmed = qInput.trim();
    const current = (params.q ?? "").trim();
    if (trimmed === current) return;
    const t = setTimeout(() => {
      update({ q: trimmed || undefined });
    }, 250);
    return () => clearTimeout(t);
  }, [qInput, params.q, update]);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const qs = buildQuery({ limit: "12" });
      const res = await api<ListingPage>(`/api/listings?${qs}`, { auth: false });
      setData(res);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }, [buildQuery]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    api<Category[]>("/api/categories", { auth: false })
      .then(setCategories)
      .catch(() => setCategories([]));
  }, []);

  const activeFilters = [
    params.q && { key: "q", label: `“${params.q}”` },
    params.category && {
      key: "category",
      label: categories.find((c) => c._id === params.category)?.name ?? "Category",
    },
    params.condition && { key: "condition", label: params.condition.replace("-", " ") },
    params.location && { key: "location", label: params.location },
    params.minPrice && { key: "minPrice", label: `min ${formatBDT(Number(params.minPrice))}` },
    params.maxPrice && { key: "maxPrice", label: `max ${formatBDT(Number(params.maxPrice))}` },
    params.featured === "true" && { key: "featured", label: "Featured only" },
  ].filter(Boolean) as { key: string; label: string }[];

  return (
    <div className="container-x py-8 sm:py-10">
      <SectionHeading
        eyebrow="Marketplace"
        title="Browse listings"
        description="Search by keyword, narrow down by category, price, condition and location — every filter runs on the server."
        action={
          <button onClick={() => setFiltersOpen((v) => !v)} className="btn-ghost lg:hidden">
            <SlidersHorizontal size={16} /> Filters
          </button>
        }
      />

      <div className="grid gap-6 lg:grid-cols-[17rem_1fr]">
        {/* ------------------------------ Filters ------------------------------ */}
        <aside
          className={cn(
            "space-y-5 lg:sticky lg:top-24 lg:block",
            filtersOpen ? "block" : "hidden"
          )}
        >
          <div className="card p-5">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-display text-sm font-bold text-ink-950">Refine results</h3>
              {activeFilters.length > 0 && (
                <button
                  onClick={() => router.push(pathname)}
                  className="text-xs font-semibold text-ember-600 hover:underline"
                >
                  Clear all
                </button>
              )}
            </div>

            {/* Category */}
            <div className="mb-5">
              <label className="label" htmlFor="f-category">
                Category
              </label>
              <select
                id="f-category"
                className="input"
                value={params.category ?? ""}
                onChange={(e) => update({ category: e.target.value })}
              >
                <option value="">All categories</option>
                {categories.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.name} ({c.listingCount ?? 0})
                  </option>
                ))}
              </select>
            </div>

            {/* Price */}
            <div className="mb-5">
              <span className="label">Price range (৳)</span>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min={0}
                  placeholder="Min"
                  value={minPrice}
                  onChange={(e) => setMinPrice(e.target.value)}
                  className="input"
                  aria-label="Minimum price"
                />
                <span className="text-ink-300">–</span>
                <input
                  type="number"
                  min={0}
                  placeholder="Max"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(e.target.value)}
                  className="input"
                  aria-label="Maximum price"
                />
              </div>
              <button
                onClick={() =>
                  update({
                    minPrice: minPrice || undefined,
                    maxPrice: maxPrice || undefined,
                  })
                }
                className="btn-primary mt-2.5 h-9 w-full"
              >
                Apply price
              </button>
            </div>

            {/* Condition */}
            <div className="mb-5">
              <span className="label">Condition</span>
              <div className="space-y-1.5">
                {CONDITIONS.map((c) => (
                  <label
                    key={c.value}
                    className="flex cursor-pointer items-center gap-2 rounded-lg px-2 py-1.5 text-sm text-ink-700 transition hover:bg-ink-50"
                  >
                    <input
                      type="checkbox"
                      className="h-4 w-4 accent-brand-700"
                      checked={(params.condition ?? "").split(",").includes(c.value)}
                      onChange={(e) => {
                        const current = (params.condition ?? "").split(",").filter(Boolean);
                        const next = e.target.checked
                          ? [...current, c.value]
                          : current.filter((v) => v !== c.value);
                        update({ condition: next.join(",") });
                      }}
                    />
                    {c.label}
                  </label>
                ))}
              </div>
            </div>

            {/* Location */}
            <div className="mb-5">
              <label className="label" htmlFor="f-location">
                Location
              </label>
              <input
                id="f-location"
                list="location-options"
                placeholder="e.g. Dhaka"
                value={params.location ?? ""}
                onChange={(e) => update({ location: e.target.value })}
                className="input"
              />
              <datalist id="location-options">
                {LOCATIONS.map((l) => (
                  <option key={l} value={l} />
                ))}
              </datalist>
            </div>

            {/* Featured */}
            <label className="flex cursor-pointer items-center gap-2 rounded-lg px-2 py-1.5 text-sm text-ink-700 transition hover:bg-ink-50">
              <input
                type="checkbox"
                className="h-4 w-4 accent-brand-700"
                checked={params.featured === "true"}
                onChange={(e) => update({ featured: e.target.checked ? "true" : undefined })}
              />
              Featured listings only
            </label>
          </div>
        </aside>

        {/* ------------------------------- Results ----------------------------- */}
        <div>
          {/* Search + sort row */}
          <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                update({ q: qInput.trim() || undefined });
              }}
              className="relative flex-1"
            >
              <Search
                size={16}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-400"
              />
              <input
                name="q"
                value={qInput}
                onChange={(e) => setQInput(e.target.value)}
                placeholder="Search title or description…"
                className="input pl-9"
                aria-label="Search listings"
              />
            </form>

            <select
              className="input sm:w-56"
              value={params.sort ?? "newest"}
              onChange={(e) => update({ sort: e.target.value })}
              aria-label="Sort listings"
            >
              {SORTS.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>

          {/* Active filter chips */}
          {activeFilters.length > 0 && (
            <div className="mb-4 flex flex-wrap gap-2">
              {activeFilters.map((f) => (
                <button
                  key={f.key}
                  onClick={() =>
                    update({
                      [f.key]: undefined,
                      ...(f.key === "minPrice" || f.key === "maxPrice"
                        ? { minPrice: undefined, maxPrice: undefined }
                        : {}),
                    })
                  }
                  className="chip bg-brand-50 text-brand-800 hover:bg-brand-100"
                >
                  {f.label} <X size={11} />
                </button>
              ))}
            </div>
          )}

          <p className="mb-4 text-sm text-ink-500">
            {loading ? (
              "Loading listings…"
            ) : (
              <>
                <span className="font-bold text-ink-900">{data?.total ?? 0}</span> listing
                {(data?.total ?? 0) !== 1 && "s"} found
                {data && data.pages > 1 && (
                  <span className="text-ink-400">
                    {" "}
                    · page {data.page} of {data.pages}
                  </span>
                )}
              </>
            )}
          </p>

          {error && <ErrorState message={error} onRetry={load} />}

          {loading ? (
            <GridSkeleton count={9} />
          ) : (data?.items.length ?? 0) === 0 && !error ? (
            <EmptyState
              icon={<PackageSearch size={26} />}
              title="No listings match your search"
              description="Try removing a filter or searching for a different keyword."
              action={
                <button onClick={() => router.push(pathname)} className="btn-primary">
                  Reset filters
                </button>
              }
            />
          ) : (
            <>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {data!.items.map((l) => (
                  <ListingCard key={l._id} listing={l} />
                ))}
              </div>
              <Pagination
                page={data!.page}
                pages={data!.pages}
                onPage={(p) => update({ page: String(p) }, false)}
              />
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default function BrowsePage() {
  return (
    <Suspense
      fallback={
        <div className="container-x py-10">
          <GridSkeleton count={9} />
        </div>
      }
    >
      <BrowseContent />
    </Suspense>
  );
}
