import { redirect } from "next/navigation";
import { getServerSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export default async function ProfilePage() {
  const session = await getServerSession();
  if (!session?.user?.id) redirect("/auth/login");

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: {
      name: true,
      email: true,
      username: true,
      createdAt: true,
    },
  });

  if (!user) redirect("/auth/login");

  return (
    <div className="mx-auto max-w-lg px-4 py-10">
      <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">
        个人信息
      </h1>

      <div className="mt-6 rounded-xl border border-zinc-200 bg-white p-6 dark:border-zinc-700 dark:bg-zinc-900">
        <dl className="flex flex-col gap-4">
          <div>
            <dt className="text-sm text-zinc-500 dark:text-zinc-400">姓名</dt>
            <dd className="mt-1 text-base text-zinc-900 dark:text-zinc-50">
              {user.name}
            </dd>
          </div>
          <div>
            <dt className="text-sm text-zinc-500 dark:text-zinc-400">邮箱</dt>
            <dd className="mt-1 text-base text-zinc-900 dark:text-zinc-50">
              {user.email}
            </dd>
          </div>
          <div>
            <dt className="text-sm text-zinc-500 dark:text-zinc-400">用户名</dt>
            <dd className="mt-1 text-base text-zinc-900 dark:text-zinc-50">
              {user.username}
            </dd>
          </div>
          <div>
            <dt className="text-sm text-zinc-500 dark:text-zinc-400">注册时间</dt>
            <dd className="mt-1 text-base text-zinc-900 dark:text-zinc-50">
              {new Date(user.createdAt).toLocaleDateString("zh-CN")}
            </dd>
          </div>
        </dl>
      </div>
    </div>
  );
}
