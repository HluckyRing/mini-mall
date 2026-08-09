"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import type { ActionResult } from "@/lib/validations";

const addToCartSchema = z.object({
  productId: z.number().int().positive(),
  quantity: z.number().int().min(1), // 上限由库存检查接管
});

const updateQuantitySchema = z.object({
  cartItemId: z.number().int().positive(),
  quantity: z.number().int().min(0), // 上限由库存检查接管
});

// 加入购物车（相同商品合并到已有记录，更新数量）
export async function addToCart(
  productId: number,
  quantity: number
): Promise<ActionResult> {
  try {
    const userId = await requireUser();
    const parsed = addToCartSchema.safeParse({ productId, quantity });
    if (!parsed.success) {
      return { success: false, error: "参数错误" };
    }

    // 检查商品是否存在、在售、有库存（快速失败，非事务读）
    const product = await prisma.product.findUnique({
      where: { id: productId },
    });
    if (!product) {
      return { success: false, error: "商品不存在" };
    }
    if (!product.isOnSale) {
      return { success: false, error: "商品已下架" };
    }
    if (product.stock === 0) {
      return { success: false, error: "商品暂时缺货" }; // 快速失败，事务内也会兜底
    }

    // 事务内完成库存检查 + 写入，防止并发超卖
    await prisma.$transaction(async (tx) => {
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

    revalidatePath("/cart");
    return { success: true };
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "加入购物车失败";
    return { success: false, error: message };
  }
}

// 更新购物车商品数量
export async function updateQuantity(
  cartItemId: number,
  quantity: number
): Promise<ActionResult> {
  try {
    const userId = await requireUser();

    // 校验输入
    const parsed = updateQuantitySchema.safeParse({ cartItemId, quantity });
    if (!parsed.success) {
      return { success: false, error: "数量不正确" };
    }

    // 校验归属
    const item = await prisma.cartItem.findUnique({
      where: { id: cartItemId },
      include: { product: { select: { stock: true } } },
    });
    if (!item || item.userId !== userId) {
      return { success: false, error: "无权操作此商品" };
    }

    if (parsed.data.quantity === 0) {
      await prisma.cartItem.delete({ where: { id: cartItemId } });
    } else {
      // 数量不超过库存上限
      if (parsed.data.quantity > item.product.stock) {
        return {
          success: false,
          error: `库存不足（剩余 ${item.product.stock} 件）`,
        };
      }
      await prisma.cartItem.update({
        where: { id: cartItemId },
        data: { quantity: parsed.data.quantity },
      });
    }

    revalidatePath("/cart");
    return { success: true };
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "更新数量失败";
    return { success: false, error: message };
  }
}

// 从购物车移除商品
export async function removeItem(cartItemId: number): Promise<ActionResult> {
  try {
    const userId = await requireUser();

    const item = await prisma.cartItem.findUnique({
      where: { id: cartItemId },
    });
    if (!item || item.userId !== userId) {
      return { success: false, error: "无权操作此商品" };
    }

    await prisma.cartItem.delete({ where: { id: cartItemId } });

    revalidatePath("/cart");
    return { success: true };
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "删除失败";
    return { success: false, error: message };
  }
}
