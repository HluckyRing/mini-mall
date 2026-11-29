"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser, requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { generateOrderNo } from "@/lib/utils";
import type { ActionResult } from "@/lib/validations";

// 创建订单：读购物车 → 校验库存 → 生成订单 → 清空购物车 → 扣库存
export async function createOrder(): Promise<ActionResult<{ orderId: number }>> {
  try {
    const userId = await requireUser();

    // 在事务中完成，保证数据一致性
    const result = await prisma.$transaction(async (tx) => {
      // 读取购物车
      const cartItems = await tx.cartItem.findMany({
        where: { userId },
        include: { product: true },
      });

      if (cartItems.length === 0) {
        throw new Error("购物车为空");
      }

      // 校验库存 + 计算总价
      for (const item of cartItems) {
        if (!item.product.isOnSale) {
          throw new Error(`"${item.product.name}"已下架，请先移除`);
        }
        if (item.product.stock < item.quantity) {
          throw new Error(
            `"${item.product.name}"库存不足（剩余 ${item.product.stock} 件）`
          );
        }
      }

      const totalInCents = cartItems.reduce(
        (sum, item) => sum + item.product.priceInCents * item.quantity,
        0
      );

      // 创建订单
      const order = await tx.order.create({
        data: {
          orderNo: generateOrderNo(),
          userId,
          totalAmountInCents: totalInCents,
          items: {
            create: cartItems.map((item) => ({
              productId: item.productId,
              productName: item.product.name, // 快照
              priceInCents: item.product.priceInCents, // 快照
              quantity: item.quantity,
            })),
          },
        },
        include: { items: true },
      });

      // 扣库存
      for (const item of cartItems) {
        await tx.product.update({
          where: { id: item.productId },
          data: { stock: { decrement: item.quantity } },
        });
      }

      // 清空购物车
      await tx.cartItem.deleteMany({ where: { userId } });

      return order;
    });

    revalidatePath("/orders");
    return { success: true, data: { orderId: result.id } };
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

    const order = await prisma.order.findUnique({ where: { id: orderId } });
    if (!order || order.userId !== userId) {
      return { success: false, error: "订单不存在" };
    }
    if (order.status !== "PENDING") {
      return { success: false, error: "订单状态不允许支付" };
    }

    await prisma.order.update({
      where: { id: orderId },
      data: { status: "PAID" },
    });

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

    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: { items: true },
    });
    if (!order || order.userId !== userId) {
      return { success: false, error: "订单不存在" };
    }
    if (order.status !== "PENDING") {
      return { success: false, error: "只能取消待支付订单" };
    }

    await prisma.$transaction(async (tx) => {
      // 恢复库存
      for (const item of order.items) {
        await tx.product.update({
          where: { id: item.productId },
          data: { stock: { increment: item.quantity } },
        });
      }
      // 更新订单状态
      await tx.order.update({
        where: { id: orderId },
        data: { status: "CANCELLED" },
      });
    });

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
