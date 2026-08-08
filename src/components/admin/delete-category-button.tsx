"use client";

import { useState, useTransition } from "react";
import { deleteCategory } from "@/lib/actions/category";
import { Button } from "@/components/ui/button";

export function DeleteCategoryButton({ categoryId }: { categoryId: number }) {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState("");

  function handleDelete() {
    if (!window.confirm("确定要删除此分类吗？")) return;
    setError("");
    startTransition(async () => {
      const result = await deleteCategory(categoryId);
      if (!result.success) {
        setError(result.error || "删除失败");
      }
    });
  }

  return (
    <div className="flex flex-col items-end gap-1">
      <Button
        onClick={handleDelete}
        disabled={isPending}
        variant="outline"
        size="sm"
      >
        {isPending ? "删除中..." : "删除"}
      </Button>
      {error && (
        <p className="text-xs text-red-500">{error}</p>
      )}
    </div>
  );
}
