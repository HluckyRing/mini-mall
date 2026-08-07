import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { formatPrice, orderStatusMap } from "@/lib/utils";

export default async function AdminOrdersPage() {
  const orders = await prisma.order.findMany({
    include: { user: true, items: true },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div>
      <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">
        订单管理
      </h1>

      <div className="mt-6 overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="border-b border-zinc-200 text-zinc-500 dark:border-zinc-700 dark:text-zinc-400">
            <tr>
              <th className="pb-3 font-medium">订单号</th>
              <th className="pb-3 font-medium">用户</th>
              <th className="pb-3 font-medium">金额</th>
              <th className="pb-3 font-medium">状态</th>
              <th className="pb-3 font-medium">时间</th>
              <th className="pb-3 font-medium text-right">操作</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((order) => {
              const s =
                orderStatusMap[order.status] || orderStatusMap.PENDING;
              return (
                <tr
                  key={order.id}
                  className="border-b border-zinc-100 dark:border-zinc-800"
                >
                  <td className="py-3 font-mono text-xs text-zinc-500 dark:text-zinc-400">
                    {order.orderNo}
                  </td>
                  <td className="py-3 text-zinc-900 dark:text-zinc-50">
                    {order.user.name || order.user.email}
                  </td>
                  <td className="py-3 text-zinc-900 dark:text-zinc-50">
                    {formatPrice(order.totalAmountInCents)}
                  </td>
                  <td className="py-3">
                    <span
                      className={`rounded px-2 py-0.5 text-xs font-medium ${s.className}`}
                    >
                      {s.label}
                    </span>
                  </td>
                  <td className="py-3 text-xs text-zinc-400 dark:text-zinc-500">
                    {new Date(order.createdAt).toLocaleString("zh-CN")}
                  </td>
                  <td className="py-3">
                    <div className="flex items-center justify-end">
                      <Link href={`/admin/orders/${order.id}`}>
                        <span className="text-sm text-zinc-600 hover:underline dark:text-zinc-400">
                          详情
                        </span>
                      </Link>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
