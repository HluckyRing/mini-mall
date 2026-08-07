"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { deleteProduct } from "@/lib/actions/product";
import { Button } from "@/components/ui/button";

export function DeleteProductButton({ productId }: { productId: number }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  function handleDelete() {
    if (!window.confirm("确定要删除此商品吗？")) return;
    startTransition(async () => {
      await deleteProduct(productId);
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
