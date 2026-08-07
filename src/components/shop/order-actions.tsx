"use client";

import { useTransition } from "react";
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

  function handlePay() {
    startTransition(async () => {
      await payOrder(orderId);
      router.refresh();
    });
  }

  function handleCancel() {
    if (!window.confirm("确定要取消此订单吗？")) return;
    startTransition(async () => {
      await cancelOrder(orderId);
      router.refresh();
    });
  }

  function handleShip() {
    startTransition(async () => {
      await shipOrder(orderId);
      router.refresh();
    });
  }

  return (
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
  );
}
