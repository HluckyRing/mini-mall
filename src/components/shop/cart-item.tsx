"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { SafeImage } from "@/components/ui/safe-image";
import Link from "next/link";
import { updateQuantity, removeItem } from "@/lib/actions/cart";
import { formatPrice } from "@/lib/utils";
import type { CartItem, Product } from "@prisma/client";

type CartItemWithProduct = CartItem & { product: Product };

export function CartItemRow({ item }: { item: CartItemWithProduct }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState("");

  function handleQuantityChange(newQty: number) {
    if (newQty <= 0) {
      if (!window.confirm("确定要移除这件商品吗？")) return;
    }
    setError("");
    startTransition(async () => {
      const result = await updateQuantity(item.id, newQty);
      if (result.success) {
        router.refresh();
      } else {
        setError(result.error || "更新失败");
      }
    });
  }

  function handleRemove() {
    if (!window.confirm("确定要移除这件商品吗？")) return;
    setError("");
    startTransition(async () => {
      const result = await removeItem(item.id);
      if (result.success) {
        router.refresh();
      } else {
        setError(result.error || "删除失败");
      }
    });
  }

  return (
    <>
      <div className="flex items-center gap-4 py-4 border-b border-zinc-200 dark:border-zinc-700">
        {/* 缩略图 */}
        <Link href={`/products/${item.product.id}`} className="shrink-0">
          <div className="relative h-20 w-20 rounded-lg bg-zinc-100 overflow-hidden dark:bg-zinc-800">
            <SafeImage
              src={item.product.imageUrl}
              alt={item.product.name}
              fill
              className="object-cover"
              sizes="80px"
            />
          </div>
        </Link>

        {/* 商品信息 */}
        <div className="flex-1 min-w-0">
          <Link
            href={`/products/${item.product.id}`}
            className="text-sm font-medium text-zinc-900 hover:underline line-clamp-1 dark:text-zinc-50"
          >
            {item.product.name}
          </Link>
          <p className="mt-1 text-sm font-bold text-zinc-900 dark:text-zinc-50">
            {formatPrice(item.product.priceInCents)}
          </p>
        </div>

        {/* 数量调整 */}
        <div className="flex items-center gap-1">
          <button
            onClick={() => handleQuantityChange(item.quantity - 1)}
            disabled={isPending}
            className="h-8 w-8 rounded border border-zinc-300 text-sm hover:bg-zinc-50 disabled:opacity-50 dark:border-zinc-600 dark:hover:bg-zinc-800 cursor-pointer"
          >
            −
          </button>
          <span className="w-8 text-center text-sm">{item.quantity}</span>
          <button
            onClick={() => handleQuantityChange(item.quantity + 1)}
            disabled={isPending}
            className="h-8 w-8 rounded border border-zinc-300 text-sm hover:bg-zinc-50 disabled:opacity-50 dark:border-zinc-600 dark:hover:bg-zinc-800 cursor-pointer"
          >
            +
          </button>
        </div>

        {/* 小计 + 删除 */}
        <div className="flex flex-col items-end gap-1">
          <span className="text-sm font-bold text-zinc-900 dark:text-zinc-50">
            {formatPrice(item.product.priceInCents * item.quantity)}
          </span>
          <button
            onClick={handleRemove}
            disabled={isPending}
            className="text-xs text-red-500 hover:underline cursor-pointer disabled:opacity-50"
          >
            删除
          </button>
        </div>
      </div>
      {error && (
        <p className="rounded-lg bg-red-50 px-3 py-1.5 text-xs text-red-600 dark:bg-red-950 dark:text-red-400">
          {error}
        </p>
      )}
    </>
  );
}
