"use client";

import { Suspense, use } from "react";
import { CategoryGrid } from "@/components/category-grid";

export default function CategoryPage(props: PageProps<"/category/[slug]">) {
  return (
    <Suspense
      fallback={
        <div className="container-x py-8 sm:py-10">
          <div className="skeleton mb-7 h-40 rounded-3xl" />
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="skeleton h-72 rounded-2xl" />
            ))}
          </div>
        </div>
      }
    >
      <CategoryContent params={props.params} />
    </Suspense>
  );
}

function CategoryContent({ params }: { params: PageProps<"/category/[slug]">["params"] }) {
  const { slug } = use(params);
  return <CategoryGrid slug={slug} />;
}
