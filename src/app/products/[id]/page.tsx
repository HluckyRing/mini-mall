import { prisma } from "@/lib/prisma";
import { formatPrice } from "@/lib/utils";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

type Props = {
  params: Promise<{ id: string }>;
};

export default async function ProductDetailPage({ params }: Props) {
  const { id } = await params;
  const productId = parseInt(id, 10);

  if (isNaN(productId)) notFound();

  const product = await prisma.product.findUnique({
    where: { id: productId },
    include: { category: true },
  });

  if (!product) notFound();

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      {/* 面包屑 */}
      <nav className="mb-6 text-sm text-zinc-500 dark:text-zinc-400">
        <Link href="/" className="hover:text-zinc-900 dark:hover:text-zinc-50">
          首页
        </Link>
        <span className="mx-2">/</span>
        <Link
          href={`/?category=${product.category.slug}`}
          className="hover:text-zinc-900 dark:hover:text-zinc-50"
        >
          {product.category.name}
        </Link>
        <span className="mx-2">/</span>
        <span className="text-zinc-900 dark:text-zinc-50">{product.name}</span>
      </nav>

      {/* 商品详情 */}
      <div className="grid gap-8 md:grid-cols-2">
        {/* 左侧大图 */}
        <div className="relative aspect-square overflow-hidden rounded-xl bg-zinc-100 dark:bg-zinc-800">
          {product.imageUrl ? (
            <Image
              src={product.imageUrl}
              alt={product.name}
              fill
              className="object-cover"
              sizes="(max-width: 768px) 100vw, 50vw"
              priority
            />
          ) : (
            <span className="absolute inset-0 flex items-center justify-center text-6xl text-zinc-300 dark:text-zinc-600 select-none">
              🛍️
            </span>
          )}
        </div>

        {/* 右侧信息 */}
        <div className="flex flex-col gap-4">
          <span className="text-sm text-zinc-500 dark:text-zinc-400">
            {product.category.name}
          </span>
          <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">
            {product.name}
          </h1>
          <p className="text-3xl font-bold text-zinc-900 dark:text-zinc-50">
            {formatPrice(product.priceInCents)}
          </p>

          <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
            {product.description}
          </p>

          {/* 库存状态 */}
          <div className="flex items-center gap-2 text-sm">
            {product.stock > 0 ? (
              <span className="text-green-600 dark:text-green-400">
                有货（库存 {product.stock} 件）
              </span>
            ) : (
              <span className="text-red-500">暂时缺货</span>
            )}
            {!product.isOnSale && (
              <span className="rounded bg-zinc-200 px-2 py-0.5 text-xs text-zinc-600 dark:bg-zinc-700 dark:text-zinc-400">
                已下架
              </span>
            )}
          </div>

          {/* 加购按钮（占位，第 5 步实现） */}
          <button
            disabled
            className="mt-4 h-12 w-full rounded-lg bg-zinc-900 text-sm font-medium text-white hover:bg-zinc-700 disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300 cursor-pointer"
          >
            加入购物车（即将上线）
          </button>
        </div>
      </div>
    </div>
  );
}
