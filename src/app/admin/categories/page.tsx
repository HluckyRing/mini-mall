import { prisma } from "@/lib/prisma";
import { CategoryForm } from "@/components/admin/category-form";
import { DeleteCategoryButton } from "@/components/admin/delete-category-button";

export default async function AdminCategoriesPage() {
  const categories = await prisma.category.findMany({
    orderBy: { sort: "asc" },
  });

  return (
    <div>
      <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">
        分类管理
      </h1>

      {/* 新增表单 */}
      <div className="mt-6 rounded-xl border border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-700 dark:bg-zinc-900">
        <h2 className="text-sm font-bold text-zinc-700 dark:text-zinc-300">
          新增分类
        </h2>
        <div className="mt-3">
          <CategoryForm />
        </div>
      </div>

      {/* 分类列表 */}
      <div className="mt-6">
        <table className="w-full text-sm text-left">
          <thead className="border-b border-zinc-200 text-zinc-500 dark:border-zinc-700 dark:text-zinc-400">
            <tr>
              <th className="pb-3 font-medium">名称</th>
              <th className="pb-3 font-medium">Slug</th>
              <th className="pb-3 font-medium">排序</th>
              <th className="pb-3 font-medium text-right">操作</th>
            </tr>
          </thead>
          <tbody>
            {categories.map((c) => (
              <tr
                key={c.id}
                className="border-b border-zinc-100 dark:border-zinc-800"
              >
                <td className="py-3 font-medium text-zinc-900 dark:text-zinc-50">
                  {c.name}
                </td>
                <td className="py-3 font-mono text-xs text-zinc-500 dark:text-zinc-400">
                  {c.slug}
                </td>
                <td className="py-3 text-zinc-500 dark:text-zinc-400">
                  {c.sort}
                </td>
                <td className="py-3">
                  <div className="flex items-center justify-end gap-2">
                    <CategoryForm category={c} />
                    <DeleteCategoryButton categoryId={c.id} />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
