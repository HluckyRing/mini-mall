"use client";

import { useState, useTransition, useEffect } from "react";
import { useRouter } from "next/navigation";
import { addToCart } from "@/lib/actions/cart";
import { Button } from "@/components/ui/button";

export function AddToCart({ productId }: { productId: number }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [quantity, setQuantity] = useState(1);
  const [message, setMessage] = useState("");
  const [added, setAdded] = useState(false); // 加购成功视觉反馈

  // 加购成功后 2 秒自动恢复按钮常态
  useEffect(() => {
    if (!added) return;
    const timer = setTimeout(() => setAdded(false), 2000);
    return () => clearTimeout(timer);
  }, [added]);

  function handleAdd() {
    setMessage("");
    startTransition(async () => {
      const result = await addToCart(productId, quantity);
      if (result.success) {
        setAdded(true);
        setMessage("");
        router.refresh();
      } else {
        setMessage(result.error);
      }
    });
  }

  return (
    <div className="flex flex-col gap-2">
      {/* 数量选择 */}
      <div className="flex items-center gap-2">
        <span className="text-sm text-zinc-600 dark:text-zinc-400">数量</span>
        <button
          onClick={() => setQuantity(Math.max(1, quantity - 1))}
          className="h-8 w-8 rounded border border-zinc-300 text-sm hover:bg-zinc-50 dark:border-zinc-600 dark:hover:bg-zinc-800 cursor-pointer"
        >
          −
        </button>
        <span className="w-8 text-center text-sm font-medium">{quantity}</span>
        <button
          onClick={() => setQuantity(Math.min(999, quantity + 1))}
          className="h-8 w-8 rounded border border-zinc-300 text-sm hover:bg-zinc-50 dark:border-zinc-600 dark:hover:bg-zinc-800 cursor-pointer"
        >
          +
        </button>
      </div>

      {/* 加购按钮：成功后短暂变绿显示 ✓ */}
      <Button
        onClick={handleAdd}
        disabled={isPending}
        className={`w-full mt-2 transition-colors ${
          added
            ? "!bg-green-600 hover:!bg-green-700 !text-white cursor-default"
            : ""
        }`}
      >
        {isPending ? "添加中..." : added ? "✓ 已加入购物车" : "加入购物车"}
      </Button>

      {message && (
        <p className="text-sm text-center text-red-500">{message}</p>
      )}
    </div>
  );
}
