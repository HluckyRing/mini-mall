export default function ShopLoading() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-8 animate-pulse">
      {/* 搜索结果区骨架 */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="h-10 w-full rounded-lg bg-zinc-200 sm:w-64 dark:bg-zinc-700" />
      </div>

      {/* 分类筛选骨架 */}
      <div className="mt-4 flex gap-2">
        {Array.from({ length: 5 }).map((_, i) => (
          <div
            key={i}
            className="h-8 w-16 rounded-full bg-zinc-200 dark:bg-zinc-700"
          />
        ))}
      </div>

      {/* 商品网格骨架 */}
      <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div
            key={i}
            className="overflow-hidden rounded-xl border border-zinc-200 dark:border-zinc-700"
          >
            <div className="aspect-square bg-zinc-200 dark:bg-zinc-700" />
            <div className="space-y-2 p-3">
              <div className="h-3 w-16 rounded bg-zinc-200 dark:bg-zinc-700" />
              <div className="h-4 w-full rounded bg-zinc-200 dark:bg-zinc-700" />
              <div className="h-5 w-20 rounded bg-zinc-200 dark:bg-zinc-700" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
