"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { deleteCategory } from "@/lib/actions/category";
import { Button } from "@/components/ui/button";

export function DeleteCategoryButton({ categoryId }: { categoryId: number }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  function handleDelete() {
    if (!window.confirm("确定要删除此分类吗？")) return;
    startTransition(async () => {
      await deleteCategory(categoryId);
      router.refresh();
    });
  }

  return (
    <Button
      onClick={handleDelete}
      disabled={isPending}
      variant="outline"
      size="sm"
    >
      {isPending ? "删除中..." : "删除"}
    </Button>
  );
}
