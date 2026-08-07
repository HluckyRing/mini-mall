"use client";

import { useRouter, useSearchParams } from "next/navigation";
import type { Category } from "@prisma/client";

export function CategoryFilter({ categories }: { categories: Category[] }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const activeCategory = searchParams.get("category") || "";

  function handleClick(slug: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (slug) {
      params.set("category", slug);
    } else {
      params.delete("category");
    }
    params.delete("page"); // 切换分类时回到第一页
    router.push(`/?${params.toString()}`);
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <button
        onClick={() => handleClick("")}
        className={`rounded-full px-3 py-1.5 text-sm font-medium transition-colors cursor-pointer ${
          !activeCategory
            ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900"
            : "bg-zinc-100 text-zinc-600 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-400 dark:hover:bg-zinc-700"
        }`}
      >
        全部
      </button>
      {categories.map((c) => (
        <button
          key={c.id}
          onClick={() => handleClick(c.slug)}
          className={`rounded-full px-3 py-1.5 text-sm font-medium transition-colors cursor-pointer ${
            activeCategory === c.slug
              ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900"
              : "bg-zinc-100 text-zinc-600 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-400 dark:hover:bg-zinc-700"
          }`}
        >
          {c.name}
        </button>
      ))}
    </div>
  );
}
