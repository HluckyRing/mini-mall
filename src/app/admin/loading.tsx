export default function AdminLoading() {
  return (
    <div className="flex flex-col gap-6 animate-pulse">
      {/* 标题骨架 */}
      <div className="h-8 w-32 rounded bg-zinc-200 dark:bg-zinc-700" />

      {/* 内容区域骨架 */}
      <div className="flex flex-col gap-3">
        {Array.from({ length: 5 }).map((_, i) => (
          <div
            key={i}
            className="h-12 w-full rounded-lg bg-zinc-100 dark:bg-zinc-800"
          />
        ))}
      </div>
    </div>
  );
}
