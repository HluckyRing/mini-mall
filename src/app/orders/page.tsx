import Link from "next/link";
import { getServerSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatPrice, orderStatusMap } from "@/lib/utils";
import { Button } from "@/components/ui/button";

export default async function OrdersPage() {
  const session = await getServerSession();

  if (!session?.user?.id) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">
          我的订单
        </h1>
        <p className="mt-4 text-zinc-500 dark:text-zinc-400">
          请先登录后查看订单
        </p>
        <div className="mt-6">
          <Link href="/auth/login">
            <Button>去登录</Button>
          </Link>
        </div>
      </div>
    );
  }

  const orders = await prisma.order.findMany({
    where: { userId: session.user.id },
    include: { items: true },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">
        我的订单
      </h1>

      {orders.length === 0 ? (
        <div className="mt-16 text-center">
          <p className="text-lg text-zinc-500 dark:text-zinc-400">
            暂无订单
          </p>
          <Link href="/" className="mt-4 inline-block">
            <Button>去逛逛</Button>
          </Link>
        </div>
      ) : (
        <div className="mt-6 flex flex-col gap-3">
          {orders.map((order) => {
            const s = orderStatusMap[order.status] || orderStatusMap.PENDING;
            return (
              <Link
                key={order.id}
                href={`/orders/${order.id}`}
                className="flex items-center justify-between rounded-xl border border-zinc-200 bg-white p-4 transition-shadow hover:shadow-md dark:border-zinc-700 dark:bg-zinc-900"
              >
                <div className="min-w-0">
                  <p className="text-xs text-zinc-400 dark:text-zinc-500 font-mono">
                    {order.orderNo}
                  </p>
                  <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
                    {order.items.length} 件商品
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-sm font-bold text-zinc-900 dark:text-zinc-50">
                    {formatPrice(order.totalAmountInCents)}
                  </span>
                  <span className={`rounded px-2 py-0.5 text-xs font-medium ${s.className}`}>
                    {s.label}
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
