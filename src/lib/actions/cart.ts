"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  addToCartForUser,
  removeItemForUser,
  updateQuantityForUser,
} from "@/lib/services/cart";
import type { ActionResult } from "@/lib/validations";

// 说明：业务逻辑在 src/lib/services/cart.ts，这里只负责鉴权 + 缓存刷新 + 错误包装

// 加入购物车（相同商品合并到已有记录，更新数量）
export async function addToCart(
  productId: number,
  quantity: number
): Promise<ActionResult> {
  try {
    const userId = await requireUser();
    await addToCartForUser(prisma, userId, productId, quantity);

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
    await updateQuantityForUser(prisma, userId, cartItemId, quantity);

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
    await removeItemForUser(prisma, userId, cartItemId);

    revalidatePath("/cart");
    return { success: true };
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "删除失败";
    return { success: false, error: message };
  }
}
