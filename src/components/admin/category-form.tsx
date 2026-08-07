"use client";

import { useActionState } from "react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { createCategory, updateCategory } from "@/lib/actions/category";
import { Button } from "@/components/ui/button";
import type { Category } from "@prisma/client";

export function CategoryForm({ category }: { category?: Category }) {
  const router = useRouter();
  const isEdit = !!category;
  const action = isEdit
    ? (_prev: unknown, fd: FormData) => updateCategory(category!.id, fd)
    : (_prev: unknown, fd: FormData) => createCategory(fd);

  const [state, formAction, isPending] = useActionState(action, null);

  useEffect(() => {
    if (state?.success) {
      router.refresh();
    }
  }, [state, router]);

  return (
    <form action={formAction} className="flex flex-wrap items-end gap-2">
      <div className="flex flex-col gap-1">
        <label className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
          名称
        </label>
        <input
          name="name"
          defaultValue={category?.name || ""}
          required
          className="h-9 w-28 rounded-lg border border-zinc-300 bg-white px-2 text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-zinc-500 dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-100"
        />
      </div>
      <div className="flex flex-col gap-1">
        <label className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
          Slug
        </label>
        <input
          name="slug"
          defaultValue={category?.slug || ""}
          required
          pattern="[a-z0-9-]+"
          className="h-9 w-28 rounded-lg border border-zinc-300 bg-white px-2 text-sm font-mono text-zinc-900 focus:outline-none focus:ring-2 focus:ring-zinc-500 dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-100"
        />
      </div>
      <div className="flex flex-col gap-1">
        <label className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
          排序
        </label>
        <input
          name="sort"
          type="number"
          defaultValue={category?.sort?.toString() || "0"}
          className="h-9 w-16 rounded-lg border border-zinc-300 bg-white px-2 text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-zinc-500 dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-100"
        />
      </div>
      <Button type="submit" disabled={isPending} size="sm">
        {isPending ? "保存中..." : isEdit ? "更新" : "新增"}
      </Button>
      {state && !state.success && (
        <span className="text-xs text-red-500">{state.error}</span>
      )}
    </form>
  );
}
