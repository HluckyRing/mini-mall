"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import type { ActionResult } from "@/lib/validations";
import { z } from "zod";

const categorySchema = z.object({
  name: z.string().min(1, "分类名称不能为空").max(50),
  slug: z.string().min(1, "Slug 不能为空").max(50).regex(/^[a-z0-9-]+$/, "Slug 只能包含小写字母、数字和连字符"),
  sort: z.number().int().min(0, "排序值不能为负").default(0),
});

export async function createCategory(
  formData: FormData
): Promise<ActionResult> {
  try {
    await requireAdmin();
    const parsed = categorySchema.safeParse({
      name: formData.get("name"),
      slug: formData.get("slug"),
      sort: parseInt(formData.get("sort") as string, 10) || 0,
    });
    if (!parsed.success) {
      return { success: false, error: parsed.error.errors[0].message };
    }

    await prisma.category.create({ data: parsed.data });
    revalidatePath("/admin/categories");
    return { success: true };
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "新增失败";
    // Prisma unique constraint
    if (message.includes("Unique constraint")) {
      return { success: false, error: "分类名称或 Slug 已存在" };
    }
    return { success: false, error: message };
  }
}

export async function updateCategory(
  id: number,
  formData: FormData
): Promise<ActionResult> {
  try {
    await requireAdmin();
    const parsed = categorySchema.safeParse({
      name: formData.get("name"),
      slug: formData.get("slug"),
      sort: parseInt(formData.get("sort") as string, 10) || 0,
    });
    if (!parsed.success) {
      return { success: false, error: parsed.error.errors[0].message };
    }

    await prisma.category.update({ where: { id }, data: parsed.data });
    revalidatePath("/admin/categories");
    return { success: true };
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "更新失败";
    if (message.includes("Unique constraint")) {
      return { success: false, error: "分类名称或 Slug 已存在" };
    }
    return { success: false, error: message };
  }
}

export async function deleteCategory(id: number): Promise<ActionResult> {
  try {
    await requireAdmin();
    await prisma.category.delete({ where: { id } });
    revalidatePath("/admin/categories");
    return { success: true };
  } catch {
    return { success: false, error: "删除失败（可能存在关联商品）" };
  }
}
