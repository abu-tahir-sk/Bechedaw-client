"use client";

import Link from "next/link";
import { Suspense, useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { PackageSearch } from "lucide-react";
import { ListingCard } from "@/components/listing-card";
import { EmptyState, ErrorState, GridSkeleton, Pagination } from "@/components/ui";
import { api } from "@/lib/api";
import type { Category, Listing, ListingPage } from "@/lib/types";

/**
 * Shared category landing grid: category header + server-side sorted,
 * paginated listing results. Used by `/categories` and `/category/[slug]`.
 *
 * The inner grid reads `useSearchParams`, so it sits behind a Suspense
 * boundary to keep the route prerenderable (Next 16 cache components).
 */
export function CategoryGrid(props: { slug?: string }) {
  return (
    <Suspense fallback={<CategoryGridFallback />}>
      <CategoryGridInner {...props} />
    </Suspense>
  );
}

function CategoryGridFallback() {
  return (
    <div className="container-x py-8 sm:py-10">
      <div className="skeleton mb-7 h-40 rounded-3xl" />
      <GridSkeleton count={9} />
    </div>
  );
}

function CategoryGridInner({ slug }: { slug?: string }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [categories, setCategories] = useState<Category[]>([]);
  const [category, setCategory] = useState<Category | null>(null);
  const [data, setData] = useState<ListingPage | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const page = Number(searchParams.get("page") ?? "1");
  const sort = searchParams.get("sort") ?? "newest";

  useEffect(() => {
    api<Category[]>("/api/categories", { auth: false })
      .then((list) => {
        setCategories(list);
        if (slug) setCategory(list.find((c) => c.slug === slug) ?? null);
      })
      .catch(() => setCategories([]));
  }, [slug]);

  const query = useMemo(() => {
    const sp = new URLSearchParams({ page: String(page), sort, limit: "12" });
    if (category?._id) sp.set("category", category._id);
    else if (slug) sp.set("categorySlug", slug);
    return sp.toString();
  }, [category, slug, page, sort]);

  useEffect(() => {
    if (slug && !category && categories.length > 0) return; // unknown slug → stop
    setLoading(true);
    setError("");
    api<ListingPage>(`/api/listings?${query}`, { auth: false })
      .then(setData)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [query, slug, category, categories.length]);

  const update = (key: string, value: string) => {
    const sp = new URLSearchParams(searchParams.toString());
    sp.set(key, value);
    if (key !== "page") sp.set("page", "1");
    router.push(`?${sp.toString()}`, { scroll: false });
  };

  const goPage = (p: number) => {
    const sp = new URLSearchParams(searchParams.toString());
    sp.set("page", String(p));
    router.push(`?${sp.toString()}`, { scroll: false });
  };

  return (
    <div className="container-x py-8 sm:py-10">
      {/* Header */}
      <div className="mb-7 rounded-3xl border border-ink-100 bg-white p-6 shadow-card sm:p-8">
        <nav className="mb-3 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-ink-400">
          <Link href="/" className="hover:text-brand-700">Home</Link>
          <span>/</span>
          <Link href="/categories" className="hover:text-brand-700">Categories</Link>
          {category && (
            <>
              <span>/</span>
              <span className="text-ink-700">{category.name}</span>
            </>
          )}
        </nav>

        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl font-extrabold tracking-tight text-ink-950 sm:text-3xl">
              {slug ? (category?.name ?? "Category") : "All categories"}
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-500">
              {slug
                ? category?.description ??
                  "Browse every approved listing in this category — sorted and paginated by the server."
                : "Pick a category to see what the community is selling right now."}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <label htmlFor="cat-sort" className="sr-only">Sort</label>
            <select
              id="cat-sort"
              className="input w-48"
              value={sort}
              onChange={(e) => update("sort", e.target.value)}
            >
              <option value="newest">Newest first</option>
              <option value="popular">Most viewed</option>
              <option value="price_asc">Price: low to high</option>
              <option value="price_desc">Price: high to low</option>
            </select>
            <Link href="/browse" className="btn-ghost hidden sm:inline-flex">
              Advanced filters
            </Link>
          </div>
        </div>

        {/* Category pills */}
        {!slug && (
          <div className="mt-5 flex flex-wrap gap-2">
            {categories.map((c) => (
              <Link
                key={c._id}
                href={`/category/${c.slug}`}
                className="rounded-full border border-ink-200 bg-ink-50 px-3.5 py-1.5 text-xs font-semibold text-ink-700 transition hover:border-brand-500 hover:bg-brand-50 hover:text-brand-800"
              >
                {c.name} <span className="text-ink-400">({c.listingCount ?? 0})</span>
              </Link>
            ))}
          </div>
        )}
      </div>

      {error && <ErrorState message={error} />}

      {loading ? (
        <GridSkeleton count={9} />
      ) : (data?.items.length ?? 0) === 0 && !error ? (
        <EmptyState
          icon={<PackageSearch size={26} />}
          title="Nothing listed here yet"
          description="No approved listings match this category right now. Check back soon or browse everything."
          action={
            <Link href="/browse" className="btn-primary">
              Browse all listings
            </Link>
          }
        />
      ) : (
        <>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {data!.items.map((l: Listing) => (
              <ListingCard key={l._id} listing={l} />
            ))}
          </div>
          <Pagination page={data!.page} pages={data!.pages} onPage={goPage} />
        </>
      )}
    </div>
  );
}
