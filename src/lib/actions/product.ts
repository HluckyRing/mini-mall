"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import type { ActionResult } from "@/lib/validations";
import { z } from "zod";

// 从 FormData 解析商品字段（价格元→分转换），create/update 共用
function parseProductForm(formData: FormData) {
  const price = parseFloat(formData.get("price") as string);
  const stock = parseInt(formData.get("stock") as string, 10);
  const categoryId = parseInt(formData.get("categoryId") as string, 10);

  return {
    name: formData.get("name"),
    description: formData.get("description") || "",
    priceInCents: isNaN(price) ? NaN : Math.round(price * 100),
    stock: isNaN(stock) ? NaN : stock,
    imageUrl: formData.get("imageUrl") || "",
    categoryId: isNaN(categoryId) ? NaN : categoryId,
    isOnSale: formData.get("isOnSale") === "true",
  };
}

const productSchema = z.object({
  name: z.string().min(1, "商品名称不能为空").max(100),
  description: z.string().max(2000).default(""),
  priceInCents: z
    .number({ invalid_type_error: "请输入有效价格" })
    .int("价格必须为整数分")
    .min(0, "价格不能为负"),
  stock: z
    .number({ invalid_type_error: "请输入有效库存数量" })
    .int("库存必须为整数")
    .min(0, "库存不能为负"),
  imageUrl: z
    .string()
    .url("请输入有效的图片链接")
    .max(500)
    .or(z.literal(""))
    .default(""),
  categoryId: z
    .number({ invalid_type_error: "请选择分类" })
    .int()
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
