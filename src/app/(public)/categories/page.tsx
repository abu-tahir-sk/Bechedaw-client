import type { Metadata } from "next";
import { CategoryGrid } from "@/components/category-grid";

export const metadata: Metadata = {
  title: "Categories",
  description:
    "Every product category on Bechedaw.com — electronics, furniture, vehicles, books, fashion and more.",
};

/** /categories — all categories with their live listing counts. */
export default function CategoriesIndexPage() {
  return <CategoryGrid />;
}
