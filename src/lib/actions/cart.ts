"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getServerSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import type { ActionResult } from "@/lib/validations";

// 获取当前登录用户 ID，未登录抛错
async function requireUser(): Promise<string> {
  const session = await getServerSession();
  if (!session?.user?.id) throw new Error("请先登录");
  return session.user.id;
}

const addToCartSchema = z.object({
  productId: z.number().int().positive(),
  quantity: z.number().int().min(1).max(999),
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

    // 检查商品是否存在、在售、有库存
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
      return { success: false, error: "商品暂时缺货" };
    }

    // upsert + increment：原子操作，避免并发时重复创建
    await prisma.cartItem.upsert({
      where: { userId_productId: { userId, productId } },
      update: { quantity: { increment: quantity } },
      create: { userId, productId, quantity },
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

    // 校验归属
    const item = await prisma.cartItem.findUnique({
      where: { id: cartItemId },
    });
    if (!item || item.userId !== userId) {
      return { success: false, error: "无权操作此商品" };
    }

    if (quantity <= 0) {
      await prisma.cartItem.delete({ where: { id: cartItemId } });
    } else {
      await prisma.cartItem.update({
        where: { id: cartItemId },
        data: { quantity },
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
