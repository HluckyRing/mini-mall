"use client";

import { useActionState } from "react";
import { checkout } from "@/lib/actions/order";
import { SubmitButton } from "./submit-button";
import type { ActionResult } from "@/lib/validations";

export function CheckoutButton() {
  const [state, formAction, isPending] = useActionState(
    checkout,
    null as ActionResult | null
  );

  return (
    <form action={formAction} className="flex flex-col items-end gap-2">
      <SubmitButton pending={isPending}>去结算</SubmitButton>
      {!isPending && state && !state.success && (
        <p className="rounded-lg bg-red-50 px-3 py-1.5 text-sm text-red-600 dark:bg-red-950 dark:text-red-400">
          {state.error || "下单失败"}
        </p>
      )}
    </form>
  );
}
