import Link from "next/link";
import { SafeImage } from "@/components/ui/safe-image";
import { formatPrice } from "@/lib/utils";
import type { Product, Category } from "@prisma/client";

type ProductWithCategory = Product & { category: Category };

export function ProductCard({ product }: { product: ProductWithCategory }) {
  return (
    <Link
      href={`/products/${product.id}`}
      className="group block rounded-xl border border-zinc-200 bg-white overflow-hidden transition-shadow hover:shadow-lg dark:border-zinc-700 dark:bg-zinc-900"
    >
      {/* 商品图片 */}
      <div className="relative aspect-square bg-zinc-100 dark:bg-zinc-800">
        <SafeImage
          src={product.imageUrl}
          alt={product.name}
          fill
          className="object-cover"
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
        />
        {!product.isOnSale && (
          <span className="absolute top-2 left-2 rounded bg-zinc-900/70 px-2 py-0.5 text-xs text-white">
            已下架
          </span>
        )}
      </div>

      {/* 商品信息 */}
      <div className="p-3">
        <span className="text-xs text-zinc-500 dark:text-zinc-400">
          {product.category.name}
        </span>
        <h3 className="mt-1 text-sm font-medium text-zinc-900 line-clamp-2 dark:text-zinc-100">
          {product.name}
        </h3>
        <p className="mt-1 text-lg font-bold text-zinc-900 dark:text-zinc-50">
          {formatPrice(product.priceInCents)}
        </p>
        {product.stock === 0 && (
          <p className="mt-0.5 text-xs text-red-500">暂时缺货</p>
        )}
      </div>
    </Link>
  );
}
