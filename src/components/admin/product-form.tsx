"use client";

import { useActionState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { createProduct, updateProduct } from "@/lib/actions/product";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { Product, Category } from "@prisma/client";

type Props = {
  product?: Product; // 编辑模式时传入已有商品
  categories: Category[];
};

export function ProductForm({ product, categories }: Props) {
  const router = useRouter();
  const isEdit = !!product;
  const action = isEdit
    ? (_prev: unknown, fd: FormData) => updateProduct(product!.id, fd)
    : (_prev: unknown, fd: FormData) => createProduct(fd);

  const [state, formAction, isPending] = useActionState(action, null);

  // 成功态直接从 action 结果派生，避免用 effect 同步 setState
  const saved = state?.success === true;

  // 定时跳转属于「与外部系统同步」的合法副作用，effect 内不调用 setState
  useEffect(() => {
    if (!saved) return;
    const timer = setTimeout(() => {
      router.push("/admin/products");
    }, 600);
    return () => clearTimeout(timer);
  }, [saved, router]);

  return (
    <form action={formAction} className="flex flex-col gap-4 max-w-lg">
      <Input
        id="name"
        name="name"
        label="商品名称"
        defaultValue={product?.name || ""}
        required
      />
      <div className="flex flex-col gap-1.5">
        <label htmlFor="description" className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
          商品描述
        </label>
        <textarea
          id="description"
          name="description"
          rows={3}
          defaultValue={product?.description || ""}
          className="rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-zinc-500 dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-100"
        />
      </div>
      <Input
        id="price"
        name="price"
        type="number"
        step="0.01"
        min="0"
        label="价格（元）"
        defaultValue={product ? (product.priceInCents / 100).toFixed(2) : ""}
        required
      />
      <Input
        id="stock"
        name="stock"
        type="number"
        min="0"
        label="库存"
        defaultValue={product?.stock?.toString() || "0"}
        required
      />
      <Input
        id="imageUrl"
        name="imageUrl"
        type="url"
        label="商品图片 URL"
        placeholder="https://..."
        defaultValue={product?.imageUrl || ""}
      />
      <div className="flex flex-col gap-1.5">
        <label htmlFor="categoryId" className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
          分类
        </label>
        <select
          id="categoryId"
          name="categoryId"
          defaultValue={product?.categoryId || ""}
          required
          className="h-10 rounded-lg border border-zinc-300 bg-white px-3 text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-zinc-500 dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-100"
        >
          <option value="" disabled>
            请选择分类
          </option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </div>
      <label className="flex items-center gap-2 text-sm text-zinc-700 dark:text-zinc-300">
        <input
          type="checkbox"
          name="isOnSale"
          value="true"
          defaultChecked={product?.isOnSale ?? true}
          className="h-4 w-4 rounded"
        />
        上架销售
      </label>
      {/* hidden input 确保 unchecked 时提交 false；必须放在 checkbox 之后，
          因为 FormData.get() 取第一个值，checkbox 在前则勾选时取 "true" */}
      <input type="hidden" name="isOnSale" value="false" />

      {state && !state.success && (
        <p className="text-sm text-red-500">{state.error}</p>
      )}
      {saved && (
        <p className="text-sm text-green-600 dark:text-green-400">
          {isEdit ? "修改成功，即将跳转…" : "新增成功，即将跳转…"}
        </p>
      )}

      <Button type="submit" disabled={isPending || saved}>
        {isPending ? "保存中..." : isEdit ? "保存修改" : "新增商品"}
      </Button>
    </form>
  );
}
