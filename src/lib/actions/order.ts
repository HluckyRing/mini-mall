"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser, requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { cancelOrderForUser, payOrderForUser, placeOrder } from "@/lib/services/order";
import type { ActionResult } from "@/lib/validations";

// 说明：业务逻辑在 src/lib/services/order.ts，这里只负责鉴权 + 触发缓存刷新 + 错误包装

export async function createOrder(): Promise<ActionResult<{ orderId: number }>> {
  try {
    const userId = await requireUser();
    const { orderId } = await placeOrder(prisma, userId);

    revalidatePath("/orders");
    return { success: true, data: { orderId } };
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "下单失败，请稍后重试";
    return { success: false, error: message };
  }
}

// 模拟支付：PENDING → PAID
export async function payOrder(orderId: number): Promise<ActionResult> {
  try {
    const userId = await requireUser();
    await payOrderForUser(prisma, userId, orderId);

    revalidatePath("/orders");
    return { success: true };
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "支付失败";
    return { success: false, error: message };
  }
}

// 取消订单：PENDING 状态可取消，恢复库存
export async function cancelOrder(orderId: number): Promise<ActionResult> {
  try {
    const userId = await requireUser();
    await cancelOrderForUser(prisma, userId, orderId);

    revalidatePath("/orders");
    return { success: true };
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "取消失败";
    return { success: false, error: message };
  }
}

// 发货（管理员专用）
export async function shipOrder(orderId: number): Promise<ActionResult> {
  try {
    try {
      await requireAdmin();
    } catch {
      return { success: false, error: "仅管理员可操作" };
    }

    const order = await prisma.order.findUnique({ where: { id: orderId } });
    if (!order) return { success: false, error: "订单不存在" };
    if (order.status !== "PAID") {
      return { success: false, error: "仅已支付订单可发货" };
    }

    await prisma.order.update({
      where: { id: orderId },
      data: { status: "SHIPPED" },
    });

    revalidatePath("/orders");
    return { success: true };
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "发货失败";
    return { success: false, error: message };
  }
}

// 结算返回值类型：供 useActionState 推导初始状态，避免客户端重复声明
export type CheckoutResult = ActionResult<{ orderId: number }>;

// 结算入口（供 form action + useActionState 使用）：成功后服务端 redirect
export async function checkout(
  _prev: CheckoutResult | null,
  _formData: FormData
): Promise<CheckoutResult> {
  const result = await createOrder();
  if (result.success && result.data) {
    revalidatePath("/orders");
    redirect(`/orders/${result.data.orderId}`);
  }
  return result;
}
