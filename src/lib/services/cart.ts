import { z } from "zod";
import type { PrismaClient } from "@prisma/client";

/**
 * 购物车业务逻辑层。
 *
 * 与 src/lib/services/order.ts 同样约定：不依赖 Next.js 请求上下文
 * （不调用 requireUser / revalidatePath），只接收 db 与 userId，
 * 因此可以在测试里用临时数据库直接调用。
 *
 * 业务失败一律 throw Error(中文提示)，由 Server Action 统一转成 ActionResult。
 */

const addToCartSchema = z.object({
  productId: z.number().int().positive(),
  quantity: z.number().int().min(1), // 上限由库存检查接管
});

const updateQuantitySchema = z.object({
  cartItemId: z.number().int().positive(),
  quantity: z.number().int().min(0), // 上限由库存检查接管
});

/** 加入购物车：同一商品合并到已有记录；累计数量不得超过库存 */
export async function addToCartForUser(
  db: PrismaClient,
  userId: string,
  productId: number,
  quantity: number
): Promise<void> {
  const parsed = addToCartSchema.safeParse({ productId, quantity });
  if (!parsed.success) {
    throw new Error("参数错误");
  }

  // 快速失败（非事务读）：商品是否存在、在售、有库存
  const product = await db.product.findUnique({ where: { id: productId } });
  if (!product) {
    throw new Error("商品不存在");
  }
  if (!product.isOnSale) {
    throw new Error("商品已下架");
  }
  if (product.stock === 0) {
    throw new Error("商品暂时缺货"); // 事务内也会兜底
  }

  // 事务内完成库存检查 + 写入，防止并发超卖
  await db.$transaction(async (tx) => {
    // 事务内重新读取库存，确保检查时看到最新值
    const fresh = await tx.product.findUnique({
      where: { id: productId },
      select: { stock: true },
    });
    if (!fresh) throw new Error("商品不存在");

    const existing = await tx.cartItem.findUnique({
      where: { userId_productId: { userId, productId } },
    });
    const newTotal = (existing?.quantity || 0) + quantity;
    if (newTotal > fresh.stock) {
      throw new Error(
        `库存不足（剩余 ${fresh.stock} 件，购物车已有 ${existing?.quantity || 0} 件）`
      );
    }

    await tx.cartItem.upsert({
      where: { userId_productId: { userId, productId } },
      update: { quantity: { increment: quantity } },
      create: { userId, productId, quantity },
    });
  });
}

/** 更新数量：0 表示移除；非 0 时不得超过库存 */
export async function updateQuantityForUser(
  db: PrismaClient,
  userId: string,
  cartItemId: number,
  quantity: number
): Promise<void> {
  const parsed = updateQuantitySchema.safeParse({ cartItemId, quantity });
  if (!parsed.success) {
    throw new Error("数量不正确");
  }

  // 归属校验与存在性合并成一个提示，避免暴露他人数据是否存在
  const item = await db.cartItem.findUnique({
    where: { id: cartItemId },
    include: { product: { select: { stock: true } } },
  });
  if (!item || item.userId !== userId) {
    throw new Error("无权操作此商品");
  }

  if (parsed.data.quantity === 0) {
    await db.cartItem.delete({ where: { id: cartItemId } });
    return;
  }

  if (parsed.data.quantity > item.product.stock) {
    throw new Error(`库存不足（剩余 ${item.product.stock} 件）`);
  }

  await db.cartItem.update({
    where: { id: cartItemId },
    data: { quantity: parsed.data.quantity },
  });
}

/** 从购物车移除 */
export async function removeItemForUser(
  db: PrismaClient,
  userId: string,
  cartItemId: number
): Promise<void> {
  const item = await db.cartItem.findUnique({ where: { id: cartItemId } });
  if (!item || item.userId !== userId) {
    throw new Error("无权操作此商品");
  }

  await db.cartItem.delete({ where: { id: cartItemId } });
}
