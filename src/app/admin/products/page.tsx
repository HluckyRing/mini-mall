import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { formatPrice } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { DeleteProductButton } from "@/components/admin/delete-product-button";

export default async function AdminProductsPage() {
  const products = await prisma.product.findMany({
    include: { category: true },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">
          商品管理
        </h1>
        <Link href="/admin/products/new">
          <Button size="sm">新增商品</Button>
        </Link>
      </div>

      <div className="mt-6 overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="border-b border-zinc-200 text-zinc-500 dark:border-zinc-700 dark:text-zinc-400">
            <tr>
              <th className="pb-3 font-medium">商品名称</th>
              <th className="pb-3 font-medium">分类</th>
              <th className="pb-3 font-medium">价格</th>
              <th className="pb-3 font-medium">库存</th>
              <th className="pb-3 font-medium">状态</th>
              <th className="pb-3 font-medium text-right">操作</th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr
                key={p.id}
                className="border-b border-zinc-100 dark:border-zinc-800"
              >
                <td className="py-3 font-medium text-zinc-900 dark:text-zinc-50">
                  {p.name}
                </td>
                <td className="py-3 text-zinc-500 dark:text-zinc-400">
                  {p.category.name}
                </td>
                <td className="py-3 text-zinc-900 dark:text-zinc-50">
                  {formatPrice(p.priceInCents)}
                </td>
                <td className="py-3 text-zinc-500 dark:text-zinc-400">
                  {p.stock}
                </td>
                <td className="py-3">
                  <span
                    className={`rounded px-2 py-0.5 text-xs font-medium ${
                      p.isOnSale
                        ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400"
                        : "bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400"
                    }`}
                  >
                    {p.isOnSale ? "在售" : "下架"}
                  </span>
                </td>
                <td className="py-3">
                  <div className="flex items-center justify-end gap-2">
                    <Link href={`/admin/products/${p.id}/edit`}>
                      <Button variant="outline" size="sm">
                        编辑
                      </Button>
                    </Link>
                    <DeleteProductButton productId={p.id} />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
