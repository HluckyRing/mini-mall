"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { payOrder, cancelOrder, shipOrder } from "@/lib/actions/order";
import { Button } from "@/components/ui/button";

type Props = {
  orderId: number;
  status: string;
  isAdmin: boolean;
};

export function OrderActions({ orderId, status, isAdmin }: Props) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState("");

  function handlePay() {
    setError("");
    startTransition(async () => {
      const result = await payOrder(orderId);
      if (result.success) {
        router.refresh();
      } else {
        setError(result.error || "支付失败");
      }
    });
  }

  function handleCancel() {
    if (!window.confirm("确定要取消此订单吗？")) return;
    setError("");
    startTransition(async () => {
      const result = await cancelOrder(orderId);
      if (result.success) {
        router.refresh();
      } else {
        setError(result.error || "取消失败");
      }
    });
  }

  function handleShip() {
    setError("");
    startTransition(async () => {
      const result = await shipOrder(orderId);
      if (result.success) {
        router.refresh();
      } else {
        setError(result.error || "发货失败");
      }
    });
  }

  return (
    <div className="flex flex-col items-end gap-2">
      <div className="flex items-center gap-2">
        {status === "PENDING" && (
          <>
            <Button onClick={handlePay} disabled={isPending} size="sm">
              {isPending ? "处理中..." : "确认支付"}
            </Button>
            <Button
              onClick={handleCancel}
              disabled={isPending}
              variant="outline"
              size="sm"
            >
              取消订单
            </Button>
          </>
        )}
        {status === "PAID" && isAdmin && (
          <Button onClick={handleShip} disabled={isPending} size="sm">
            {isPending ? "处理中..." : "确认发货"}
          </Button>
        )}
      </div>
      {error && (
        <p className="rounded-lg bg-red-50 px-3 py-1.5 text-sm text-red-600 dark:bg-red-950 dark:text-red-400">
          {error}
        </p>
      )}
    </div>
  );
}
