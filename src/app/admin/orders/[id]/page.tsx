import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { prisma } from "@/lib/prisma";
import { formatPrice, orderStatusMap } from "@/lib/utils";
import { OrderActions } from "@/components/shop/order-actions";
import { Button } from "@/components/ui/button";

type Props = {
  params: Promise<{ id: string }>;
};

export default async function AdminOrderDetailPage({ params }: Props) {
  const { id } = await params;
  const orderId = parseInt(id, 10);
  if (isNaN(orderId)) notFound();

  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: { user: true, items: { include: { product: true } } },
  });

  if (!order) notFound();

  const s = orderStatusMap[order.status] || orderStatusMap.PENDING;

  return (
    <div>
      {/* 面包屑 */}
      <nav className="mb-6 text-sm text-zinc-500 dark:text-zinc-400">
        <Link
          href="/admin/orders"
          className="hover:text-zinc-900 dark:hover:text-zinc-50"
        >
          订单管理
        </Link>
        <span className="mx-2">/</span>
        <span className="text-zinc-900 dark:text-zinc-50">订单详情</span>
      </nav>

      {/* 订单头部 */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">
            {s.label}
          </h1>
          <p className="mt-1 text-xs text-zinc-400 dark:text-zinc-500 font-mono">
            {order.orderNo}
          </p>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            用户：{order.user.name || order.user.email} ({order.user.email})
          </p>
        </div>
        <OrderActions
          orderId={order.id}
          status={order.status}
          isAdmin={true}
        />
      </div>

      {/* 商品列表 */}
      <div className="mt-6">
        {order.items.map((item) => (
          <div
            key={item.id}
            className="flex items-center gap-4 py-4 border-b border-zinc-200 dark:border-zinc-700"
          >
            <div className="relative h-16 w-16 shrink-0 rounded-lg bg-zinc-100 overflow-hidden dark:bg-zinc-800">
              {item.product.imageUrl ? (
                <Image
                  src={item.product.imageUrl}
                  alt={item.productName}
                  fill
                  className="object-cover"
                  sizes="64px"
                />
              ) : (
                <span className="absolute inset-0 flex items-center justify-center text-xl text-zinc-300 dark:text-zinc-600 select-none">
                  🛍️
                </span>
              )}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-zinc-900 dark:text-zinc-50">
                {item.productName}
              </p>
              <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                {formatPrice(item.priceInCents)} × {item.quantity}
              </p>
            </div>
            <span className="text-sm font-bold text-zinc-900 dark:text-zinc-50">
              {formatPrice(item.priceInCents * item.quantity)}
            </span>
          </div>
        ))}
      </div>

      {/* 总价 */}
      <div className="mt-6 flex items-center justify-between rounded-xl border border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-700 dark:bg-zinc-900">
        <span className="text-sm text-zinc-500 dark:text-zinc-400">
          共 {order.items.reduce((s, i) => s + i.quantity, 0)} 件
        </span>
        <span className="text-xl font-bold text-zinc-900 dark:text-zinc-50">
          {formatPrice(order.totalAmountInCents)}
        </span>
      </div>

      <div className="mt-4 text-center">
        <Link href="/admin/orders">
          <Button variant="outline">返回订单列表</Button>
        </Link>
      </div>
    </div>
  );
}
