"use client";

import { useState, useTransition } from "react";
import { deleteProduct } from "@/lib/actions/product";
import { Button } from "@/components/ui/button";

export function DeleteProductButton({ productId }: { productId: number }) {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState("");

  function handleDelete() {
    if (!window.confirm("确定要删除此商品吗？")) return;
    setError("");
    startTransition(async () => {
      const result = await deleteProduct(productId);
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
