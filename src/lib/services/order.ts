import type { PrismaClient } from "@prisma/client";
import { generateOrderNo } from "@/lib/utils";

/**
 * 订单业务逻辑层。
 *
 * 这层刻意不依赖 Next.js 请求上下文（不调用 requireUser / revalidatePath），
 * 只接收 db 实例与 userId，因此可以在测试里用临时数据库直接调用，
 * 不需要 mock next/headers、next/cache。
 *
 * 约定：业务失败一律 throw Error(中文提示)，由 Server Action 统一转成 ActionResult。
 */

// 下单：读购物车 → 校验库存 → 建单（商品快照）→ 扣库存 → 清空购物车
export async function placeOrder(
  db: PrismaClient,
  userId: string
): Promise<{ orderId: number }> {
  return db.$transaction(async (tx) => {
    const cartItems = await tx.cartItem.findMany({
      where: { userId },
      include: { product: true },
    });

    if (cartItems.length === 0) {
      throw new Error("购物车为空");
    }

    // 校验库存与上架状态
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

    // 建单：productName / priceInCents 存快照，商品后续改价不影响历史订单
    const order = await tx.order.create({
      data: {
        orderNo: generateOrderNo(),
        userId,
        totalAmountInCents: totalInCents,
        items: {
          create: cartItems.map((item) => ({
            productId: item.productId,
            productName: item.product.name,
            priceInCents: item.product.priceInCents,
            quantity: item.quantity,
          })),
        },
      },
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

    return { orderId: order.id };
  });
}

// 模拟支付：PENDING → PAID
export async function payOrderForUser(
  db: PrismaClient,
  userId: string,
  orderId: number
): Promise<void> {
  const order = await db.order.findUnique({ where: { id: orderId } });
  if (!order || order.userId !== userId) {
    throw new Error("订单不存在");
  }
  if (order.status !== "PENDING") {
    throw new Error("订单状态不允许支付");
  }

  await db.order.update({
    where: { id: orderId },
    data: { status: "PAID" },
  });
}

// 取消订单：仅 PENDING 可取消，事务内恢复库存并改状态
export async function cancelOrderForUser(
  db: PrismaClient,
  userId: string,
  orderId: number
): Promise<void> {
  const order = await db.order.findUnique({
    where: { id: orderId },
    include: { items: true },
  });
  if (!order || order.userId !== userId) {
    throw new Error("订单不存在");
  }
  if (order.status !== "PENDING") {
    throw new Error("只能取消待支付订单");
  }

  await db.$transaction(async (tx) => {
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
}
