"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import type { ActionResult } from "@/lib/validations";
import { z } from "zod";

// 严格解析：拒绝尾随垃圾字符（如 "12abc"、"5.5" 解析为整数时）
function parsePrice(str: string): number {
  const trimmed = (str ?? "").trim();
  if (!trimmed || !/^\d+(\.\d{1,2})?$/.test(trimmed)) return NaN;
  return Math.round(parseFloat(trimmed) * 100);
}

function parseIntStrict(str: string): number {
  const trimmed = (str ?? "").trim();
  if (!trimmed || !/^\d+$/.test(trimmed)) return NaN;
  return parseInt(trimmed, 10);
}

// 从 FormData 解析商品字段（价格元→分转换），create/update 共用
function parseProductForm(formData: FormData) {
  return {
    name: formData.get("name"),
    description: formData.get("description") || "",
    priceInCents: parsePrice(formData.get("price") as string),
    stock: parseIntStrict(formData.get("stock") as string),
    imageUrl: formData.get("imageUrl") || "",
    categoryId: parseIntStrict(formData.get("categoryId") as string),
    isOnSale: formData.get("isOnSale") === "true",
  };
}

const productSchema = z.object({
  name: z.string().min(1, "商品名称不能为空").max(100),
  description: z.string().max(2000).default(""),
  // 注：parsePrice / parseIntStrict 保证输出整数，NaN 由 .number() 拦截，.int() 冗余
  priceInCents: z
    .number({ invalid_type_error: "请输入有效价格" })
    .min(0, "价格不能为负"),
  stock: z
    .number({ invalid_type_error: "请输入有效库存数量" })
    .min(0, "库存不能为负"),
  imageUrl: z
    .string()
    .url("请输入有效的图片链接")
    .max(500)
    .or(z.literal(""))
    .default(""),
  categoryId: z
    .number({ invalid_type_error: "请选择分类" })
    .positive("请选择分类"),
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
