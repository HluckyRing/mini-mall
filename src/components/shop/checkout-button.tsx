"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { createOrder } from "@/lib/actions/order";
import { Button } from "@/components/ui/button";

export function CheckoutButton() {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState("");

  function handleCheckout() {
    setError("");
    startTransition(async () => {
      const result = await createOrder();
      if (result.success && result.data) {
        router.push(`/orders/${result.data.orderId}`);
      } else if (!result.success) {
        setError(result.error || "下单失败");
      }
    });
  }

  return (
    <div className="flex flex-col items-end gap-1">
      <Button onClick={handleCheckout} disabled={isPending}>
        {isPending ? "下单中..." : "去结算"}
      </Button>
      {error && <p className="text-sm text-red-500">{error}</p>}
    </div>
  );
}
