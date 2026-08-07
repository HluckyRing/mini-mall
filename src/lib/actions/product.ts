"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import type { ActionResult } from "@/lib/validations";
import { z } from "zod";

// 从 FormData 解析商品字段（价格元→分转换），create/update 共用
function parseProductForm(formData: FormData) {
  return {
    name: formData.get("name"),
    description: formData.get("description") || "",
    priceInCents: Math.round(parseFloat(formData.get("price") as string) * 100),
    stock: parseInt(formData.get("stock") as string, 10) || 0,
    imageUrl: formData.get("imageUrl") || "",
    categoryId: parseInt(formData.get("categoryId") as string, 10),
    isOnSale: formData.get("isOnSale") === "true",
  };
}

const productSchema = z.object({
  name: z.string().min(1, "商品名称不能为空").max(100),
  description: z.string().max(2000).default(""),
  priceInCents: z.number().int().min(0, "价格不能为负"),
  stock: z.number().int().min(0, "库存不能为负"),
  imageUrl: z.string().max(500).default(""),
  categoryId: z.number().int().positive("请选择分类"),
  isOnSale: z.boolean().default(true),
});

// 新增商品
export async function createProduct(
  formData: FormData
): Promise<ActionResult> {
  try {
    await requireAdmin();
    const parsed = productSchema.safeParse(parseProductForm(formData));
    if (!parsed.success) {
      return { success: false, error: parsed.error.errors[0].message };
    }

    await prisma.product.create({ data: parsed.data });
    revalidatePath("/admin/products");
    revalidatePath("/");
    return { success: true };
  } catch (error) {
    const message = error instanceof Error ? error.message : "新增失败";
    return { success: false, error: message };
  }
}

// 更新商品
export async function updateProduct(
  id: number,
  formData: FormData
): Promise<ActionResult> {
  try {
    await requireAdmin();
    const parsed = productSchema.safeParse(parseProductForm(formData));
    if (!parsed.success) {
      return { success: false, error: parsed.error.errors[0].message };
    }

    await prisma.product.update({ where: { id }, data: parsed.data });
    revalidatePath("/admin/products");
    revalidatePath(`/products/${id}`);
    revalidatePath("/");
    return { success: true };
  } catch (error) {
    const message = error instanceof Error ? error.message : "更新失败";
    return { success: false, error: message };
  }
}

// 删除商品
export async function deleteProduct(id: number): Promise<ActionResult> {
  try {
    await requireAdmin();
    await prisma.product.delete({ where: { id } });
    revalidatePath("/admin/products");
    revalidatePath("/");
    return { success: true };
  } catch {
    return { success: false, error: "删除失败（可能存在关联订单）" };
  }
}
